from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page()
    page.goto('http://127.0.0.1:8765/')
    page.evaluate('''()=>{replaceScore(Music.demo(),'Delete test');selected=part().measures[0].notes[0].id;rangeIds=[selected,part().measures[1].notes[1].id];rangeAnchor={id:selected,measure:0,part:0};render();window.beforeDelete=JSON.stringify(score);window.kept=JSON.stringify(part().measures.flatMap(m=>m.notes).filter(n=>!rangeIds.includes(n.id)));}''')
    page.locator('.note.selected').focus()
    page.keyboard.press('Delete')
    assert page.evaluate('JSON.stringify(part().measures.flatMap(m=>m.notes))===kept')
    assert page.locator('.selection-outline').count()==0
    page.locator('#undo').click()
    assert page.evaluate('JSON.stringify(score)===beforeDelete')
    assert page.locator('.range-selected').count()==2
    page.locator('#title').focus()
    page.keyboard.press('Delete')
    assert page.evaluate('JSON.stringify(score)===beforeDelete')
    print('PASS: multi-measure deletion, unchanged remaining notes, exact Undo with selection, text-field protection')
    browser.close()
