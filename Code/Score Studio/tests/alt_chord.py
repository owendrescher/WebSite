from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page()
    page.goto('http://127.0.0.1:8765/')
    nid=page.evaluate('''()=>{const s=Music.demo(),m=s.parts[0].measures[0];m.notes=[Music.note('C',3,1,0),{...Music.note('E',3,1,0),voice:'2'},{...Music.note('G',3,1,0),staff:'2'},Music.note('D',3,1,1)];s.parts[0].measures=[m];replaceScore(s,'Alt selection test');window.beforeAlt=JSON.stringify(score);return m.notes[1].id;}''')
    page.locator(f'[data-id="{nid}"]').click(modifiers=['Alt'])
    assert page.locator('.range-selected').count()==2
    assert page.evaluate('rangeIds.every(id=>measure().notes.find(n=>n.id===id).staff==="1")')
    assert page.evaluate('JSON.stringify(score)===beforeAlt')
    assert page.locator('#quick-apply').inner_text()=='Apply to selection'
    page.locator('#quick-length').select_option('0.5')
    page.locator('#quick-apply').click()
    assert page.evaluate('measure().notes.every((n,i)=>n.duration===(i<2?.5:1))')
    assert page.evaluate('measure().notes.map(n=>n.start).join()')=='0,0,0,1'
    page.locator('#undo').click()
    assert page.evaluate('JSON.stringify(score)===beforeAlt')
    page.locator('#duration').select_option('0.25')
    page.locator('#apply').click()
    assert page.evaluate('measure().notes.every((n,i)=>n.duration===(i<2?.25:1))')
    assert page.evaluate('measure().notes.map(n=>n.start).join()')=='0,0,0,1'
    page.locator('#undo').click()
    assert page.evaluate('JSON.stringify(score)===beforeAlt')
    last=page.evaluate('measure().notes[3].id')
    page.locator(f'[data-id="{last}"]').click(modifiers=['Alt','Shift'])
    assert page.locator('.range-selected').count()==3
    assert page.evaluate('JSON.stringify(score)===beforeAlt')
    page.locator('#count').click()
    page.locator(f'[data-id="{last}"]').click(modifiers=['Alt'])
    page.locator(f'[data-id="{nid}"]').click(modifiers=['Alt','Shift'])
    assert page.locator('.range-selected').count()==3
    page.evaluate('''()=>{const m=structuredClone(measure());m.notes.forEach(n=>n.id=Music.uid());part().measures.push(m);clearRange();render();}''')
    other=page.evaluate('part().measures[1].notes[3].id')
    page.locator(f'[data-id="{nid}"]').click(modifiers=['Alt'])
    page.locator(f'[data-id="{other}"]').click(modifiers=['Alt','Shift'])
    assert page.locator('.range-selected').count()==6
    page.locator('#count').click()
    assert page.locator('.range-selected').count()==0
    print('PASS: Alt chords; Alt+Shift forward/reverse ranges across measures; other staff excluded; score unchanged; click-away clears')
    browser.close()
