from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page()
    page.goto('http://127.0.0.1:8765/')
    page.locator('#demo').click()
    page.evaluate('window.oldMeasures=JSON.stringify(part().measures);window.oldCount=part().measures.length')
    page.locator('.score-page').first.scroll_into_view_if_needed()
    point=page.evaluate('''()=>{const p=pageLayout.positions.get(2),v=new DOMPoint(p.left+p.width*.9,p.top+35).matrixTransform(p.svg.getScreenCTM());return {x:v.x,y:v.y};}''')
    page.mouse.click(point['x'],point['y'])
    assert page.evaluate('measureIndex')==2
    assert page.locator('.measure-cursor').get_attribute('data-measure')=='2'
    page.locator('#insert-measure').click()
    assert page.evaluate('part().measures.length===oldCount+1&&measureIndex===2&&measure().notes.length===0')
    assert page.evaluate('JSON.stringify(part().measures.filter((m,i)=>i!==2))===oldMeasures')
    page.locator('#undo').click()
    assert page.evaluate('JSON.stringify(part().measures)===oldMeasures')
    print('PASS: blank score click sets insertion cursor; inserted at clicked measure; later measures preserved and shifted; Undo')
    browser.close()
