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
    page.evaluate('''() => {const s=Music.demo();s.parts[0].staves=2;for(const m of s.parts[0].measures)m.staffClefs={'1':'treble','2':'bass'};replaceScore(s,'Test');window.previews=[];const original=Synth.note;Synth.note=(a,b,c)=>{previews.push(c);return original(a,b,c);};}''')
    page.locator('.measure-number[data-measure="2"]').click()
    page.wait_for_timeout(150)
    assert page.evaluate('playing && Math.abs(started-(audio.currentTime-schedule.marks.find(m=>m.measure===2).time))<.5')
    assert page.evaluate('schedule.events.every(n=>n.time>=schedule.marks.find(m=>m.measure===2).time)')
    page.locator('#stop').click()
    page.locator('.note').first.press('Enter')
    page.locator('#pitch').select_option('D')
    page.locator('#apply').click()
    page.wait_for_timeout(80)
    assert page.evaluate('Math.abs(previews.at(-1).freq-440*2**((Music.midi(current())-69)/12))<1e-6')
    count=page.evaluate('part().measures[0].notes.length')
    def place(rest,staff,beat):
        page.locator('#place-rest' if rest else '#place-note').click()
        assert page.locator('#placement-menu button').count()==6
        page.locator('#placement-menu button[data-duration="0.5"]').click()
        point=page.evaluate('''({staff,beat})=>{const p=pageLayout.positions.get(0),v=new DOMPoint(p.startX+beat*p.beatWidth,p.top+(staff-1)*135+40).matrixTransform(p.svg.getScreenCTM());return {x:v.x,y:v.y};}''',{'staff':staff,'beat':beat})
        page.mouse.click(point['x'],point['y'])
    place(False,2,0)
    assert page.evaluate("current().staff==='2'&&current().step==='G'&&current().octave===2&&current().duration===.5")
    assert page.evaluate('placement!==null')
    # A second click uses the same placer without reopening the menu.
    page.evaluate('window.beforeRepeat=part().measures[0].notes.length')
    point=page.evaluate("()=>{const p=pageLayout.positions.get(0),v=new DOMPoint(p.startX+p.beatWidth,p.top+175).matrixTransform(p.svg.getScreenCTM());return {x:v.x,y:v.y};}")
    page.mouse.click(point['x'],point['y'])
    assert page.evaluate('part().measures[0].notes.length===beforeRepeat+1')
    place(True,1,2)
    assert page.evaluate("current().step==='Rest'&&current().staff==='1'&&current().start===2")
    assert page.evaluate('part().measures[0].notes.length')==count+3
    page.locator('#undo').click()
    assert page.evaluate('placement===null')
    assert page.evaluate('part().measures[0].notes.length')==count+2
    page.locator('#place-note').click()
    page.locator('#placement-menu button[data-duration="4"]').click()
    page.keyboard.press('Escape')
    assert page.evaluate('placement===null')
    assert not errors,errors
    print('PASS: measure seek, pitch audition, duration menus, repeated placement, bass staff pitch, rests, outside-click exit, Escape and Undo.')
    browser.close()
