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
    page.evaluate('''()=>{const s=Music.demo();s.parts[0].measures[2].beats=3;s.parts.push(structuredClone(s.parts[0]));replaceScore(s,'Meter test');window.notesBefore=JSON.stringify(score.parts.map(p=>p.measures.map(m=>m.notes)));window.original=JSON.stringify(score);}''')
    page.locator('.time-signature').first.click()
    page.locator('#meter-top').fill('1')
    page.locator('#meter-bottom').fill('3')
    page.get_by_role('button',name='Apply time signature',exact=True).click()
    assert page.locator('#meter-error').inner_text()
    page.locator('#meter-bottom').fill('2')
    page.get_by_role('button',name='Apply time signature',exact=True).click()
    assert page.evaluate('score.parts.every(p=>p.measures[0].beats===1&&p.measures[0].beatType===2&&p.measures[1].beats===1&&p.measures[2].beats===3)')
    assert page.evaluate('JSON.stringify(score.parts.map(p=>p.measures.map(m=>m.notes)))===notesBefore')
    assert page.evaluate('Music.capacity(score.parts[0].measures[0])===2')
    assert page.evaluate('Music.parseXML(Music.exportXML(score)).parts[0].measures[0].beatType===2')
    page.locator('#undo').click()
    assert page.evaluate('JSON.stringify(score)===original')
    page.locator('.time-signature').first.focus()
    page.keyboard.press('Enter')
    assert page.locator('#meter-dialog').is_visible()
    page.keyboard.press('Escape')
    assert not errors,errors
    print('PASS: click/keyboard meter editor, custom 1/2, validation, section scope, all parts, note preservation, XML and Undo')
    browser.close()
