from pathlib import Path
import sys
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page(viewport={'width':1500,'height':1100})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/')
    page.evaluate('''()=>{const m=Music.measure();m.beats=3;m.beatType=8;m.staffClefs={'1':'treble','2':'bass'};m.notes=[Music.note('C',4,1,0),Music.note('D',4,1.5,1),{...Music.note('Rest',3,.5,0),staff:'2',voice:'2'}];replaceScore({version:1,title:'Review test',tempo:100,parts:[{name:'Piano',staves:2,measures:[m]}],warnings:[]},'Test');}''')
    page.locator('.measure-review').click()
    assert page.locator('#beat-review').is_visible()
    assert page.locator('.beat-table tbody tr').count()==5
    assert page.locator('.beat-overflow').count()==2
    assert page.locator('.beat-table thead th').count()==3
    assert 'expected 1.5 quarter-note beats; written span 2.5 (1 extra)' in page.locator('#beat-review').inner_text()
    assert 'continues' in page.locator('.beat-table').inner_text()
    page.locator('.beat-note.over').first.click()
    page.locator('#beat-review').wait_for(state='detached')
    assert page.evaluate("current().step==='D'")
    page.locator('#beats').fill('0.5')
    page.locator('#apply').click()
    assert page.locator('.measure-review').count()==0
    page.locator('#undo').click()
    page.locator('.measure-review').press('Enter')
    assert page.locator('#beat-review').is_visible()
    page.keyboard.press('Escape')
    page.locator('#beat-review').wait_for(state='detached')
    assert not errors,errors
    print('PASS: 3/8 overflow breakdown, independent piano lanes, crossing notes, note selection, correction, Undo, keyboard opening and dismissal.')
    browser.close()
