from pathlib import Path
import sys
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page(viewport={'width':1440,'height':1000})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/')
    page.locator('#demo').click()
    assert page.locator('#quick-apply').is_disabled()
    page.evaluate('''()=>{const n=measure().notes[0];n.type='eighth';n.dots=1;n.duration=.75;selected=n.id;render();window.beforeToolbar=JSON.stringify(score);window.otherNotes=JSON.stringify(measure().notes.slice(1));}''')
    assert page.locator('#quick-dots').input_value()=='1'
    page.locator('#quick-alter').select_option('-1')
    page.locator('#quick-dots').select_option('0')
    page.locator('#quick-apply').click()
    assert page.evaluate('current().alter===-1&&current().duration===.5&&current().dots===0')
    assert page.evaluate('JSON.stringify(measure().notes.slice(1))===otherNotes')
    page.locator('#undo').click()
    assert page.evaluate('JSON.stringify(score)===beforeToolbar')
    page.locator('#quick-length').select_option('0.125')
    page.locator('#quick-dots').select_option('0')
    page.locator('#quick-apply').click()
    assert page.evaluate('current().duration===.125&&current().type==="32nd"')
    page.evaluate('''()=>{const n=current();n.duration=1/3;n.type='eighth';n.dots=0;n.tuplet={actual:3,normal:2};render();}''')
    page.locator('#quick-alter').select_option('1')
    page.locator('#quick-apply').click()
    assert page.evaluate('current().duration===1/3&&current().tuplet.actual===3')
    page.locator('#quick-length').select_option('0.25')
    page.locator('#quick-apply').click()
    assert page.evaluate('Math.abs(current().duration-1/6)<1e-9')
    page.evaluate('current().step="Rest";render()')
    assert page.locator('#quick-alter').is_disabled()
    assert page.locator('#quick-length').is_enabled()
    page.set_viewport_size({'width':700,'height':1000})
    # narrowing the window closes the side drawers; the edit panel opens on request
    if page.evaluate("document.body.classList.contains('inspector-closed')"): page.locator('#toggle-inspector').click()
    assert page.locator('#quick-apply').bounding_box()['width']>=145
    assert not errors,errors
    print('PASS: accidental, dot removal, duration, unchanged neighbors, Undo, tuplets, rests and narrow toolbar')
    browser.close()
