from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/')
    ids=page.evaluate('''()=>{const s=Music.demo(),m=s.parts[0].measures[0];m.notes=[Music.note('C',3,.5,0),Music.note('G',3,.5,0),Music.note('E',3,.5,0),Music.note('D',3,.5,1)];s.parts[0].measures=[m,Music.measure()];replaceScore(s,'Navigation');selected=m.notes[2].id;rangeIds=[selected];render();return m.notes.map(n=>n.id);}''')
    page.locator(f'[data-id="{ids[2]}"]').focus()
    page.keyboard.press('Tab')
    assert page.evaluate('selected')==ids[0]
    page.keyboard.press('Tab')
    assert page.evaluate('selected')==ids[3]
    page.keyboard.press('Shift+Tab')
    assert page.evaluate('selected')==ids[0]
    page.locator('.measure-number[data-measure="0"]').click(modifiers=['Shift'])
    assert page.locator('.range-selected').count()==4
    assert not page.evaluate('playing')
    page.keyboard.press('Control+c')
    assert page.evaluate('noteClipboard.length')==4
    page.locator('.measure-number[data-measure="1"]').click(modifiers=['Shift'])
    page.evaluate('window.beforePaste=JSON.stringify(score)')
    page.keyboard.press('Control+v')
    assert page.evaluate('part().measures[1].notes.length')==4
    assert page.evaluate('part().measures[1].notes.map(n=>n.start).join()')=='0,0,0,1'
    assert page.evaluate('new Set(part().measures.flatMap(m=>m.notes.map(n=>n.id))).size')==8
    assert page.locator('.range-selected').count()==4
    page.locator('#undo').click()
    assert page.evaluate('JSON.stringify(score)===beforePaste')
    page.locator('#title').focus()
    page.keyboard.press('Control+v')
    assert page.evaluate('part().measures[1].notes.length')==0
    target=page.evaluate('''()=>{const m=part().measures[1];m.notes=[Music.note('C',3,1,0),Music.note('G',3,1,0),Music.note('D',3,1,1)];measureIndex=1;selected=m.notes[1].id;clearRange();render();window.beforeReplace=JSON.stringify(score);return selected;}''')
    page.locator(f'[data-id="{target}"]').focus()
    page.keyboard.press('Control+v')
    assert page.evaluate('part().measures[1].notes.length')==4
    assert page.evaluate('part().measures[1].notes.every(n=>n.duration===.5)')
    page.locator('#undo').click()
    assert page.evaluate('JSON.stringify(score)===beforeReplace')
    page.locator(f'[data-id="{target}"]').focus()
    page.keyboard.press('Control+Shift+v')
    assert page.evaluate('part().measures[1].notes.length')==7
    page.locator('#undo').click()
    assert page.evaluate('JSON.stringify(score)===beforeReplace')
    lower=page.evaluate('selected=part().measures[1].notes[0].id;render();selected')
    page.locator(f'[data-id="{lower}"]').focus()
    page.keyboard.press('Control+v')
    assert page.evaluate('part().measures[1].notes.length')==7
    assert not errors,errors
    print('PASS: chord navigation forward/backward; Shift measure selection without playback; copy/paste offsets and fresh IDs; Undo; text fields unaffected')
    browser.close()
