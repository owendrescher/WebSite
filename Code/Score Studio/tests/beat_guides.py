from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page()
    page.goto('http://127.0.0.1:8765/')
    page.locator('#demo').click()
    page.evaluate('selected=measure().notes[0].id;render()')
    page.locator('.note.selected').focus()
    page.keyboard.down('Shift')
    assert page.locator('.beat-guides').count()==1
    assert page.locator('.beat-guides .beat-major').count()==4
    assert page.locator('.beat-subdivision').count()==3
    page.evaluate('current().start=2.5;measure().notes[1].tuplet={actual:3,normal:2};render()')
    assert page.locator('.beat-subdivision').count()==5
    assert page.evaluate('[...document.querySelectorAll(".beat-subdivision")].every(n=>n.dataset.beat==="3")')
    assert page.evaluate('''()=>{const pos=pageLayout.positions.get(0);return [...document.querySelectorAll('.beat-subdivision')].every(n=>Math.abs(Number(n.getAttribute('x1'))-pos.startX-(2+Number(n.dataset.fraction))*pos.beatWidth)<1e-6);}''')
    page.evaluate('drawBeatGuides(0,1.5)')
    assert page.evaluate('[...document.querySelectorAll(".beat-subdivision")].every(n=>n.dataset.beat==="2")')
    assert page.evaluate('''()=>{const pos=pageLayout.positions.get(measureIndex);return [...document.querySelectorAll('.beat-guides .beat-major')].every((line,i)=>Math.abs(Number(line.getAttribute('x1'))-pos.startX-i*pos.beatWidth)<1e-6);}''')
    page.evaluate('measureIndex=1;selected=measure().notes[0].id;measure().beats=6;measure().beatType=8;render()')
    assert page.locator('.beat-guides').count()==1
    assert page.locator('.beat-guides').get_attribute('data-measure')=='1'
    assert page.locator('.beat-guides .beat-major').count()==6
    page.keyboard.up('Shift')
    assert page.locator('.beat-guides').count()==0
    page.keyboard.down('Shift')
    page.evaluate('window.dispatchEvent(new Event("blur"))')
    assert page.locator('.beat-guides').count()==0
    page.keyboard.up('Shift')
    print('PASS: Shift guides only in selected measure, exact beat positions, meter-aware count, rerender, release and blur cleanup')
    browser.close()
