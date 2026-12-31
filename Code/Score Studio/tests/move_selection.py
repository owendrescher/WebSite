from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page()
    page.goto('http://127.0.0.1:8765/')
    ids=page.evaluate('''()=>{const s=Music.demo(),m=s.parts[0].measures[0];m.notes=[Music.note('C',3,.5,0),Music.note('E',3,.5,1),Music.note('G',3,.5,3)];s.parts[0].measures=[m];replaceScore(s,'Group move');return m.notes.map(n=>n.id);}''')
    page.locator(f'[data-id="{ids[0]}"]').click(modifiers=['Alt'])
    page.locator(f'[data-id="{ids[1]}"]').click(modifiers=['Alt','Shift'])
    assert page.locator('.selection-outline').count()==1
    page.evaluate('window.beforeMove=JSON.stringify(score);window.pitches=measure().notes.map(Music.midi)')
    page.locator(f'[data-id="{ids[1]}"]').focus()
    page.keyboard.press('ArrowRight')
    assert page.evaluate('measure().notes[0].start===.125&&measure().notes[1].start===1.125&&measure().notes[2].start===3')
    page.keyboard.press('ArrowLeft')
    assert page.evaluate('measure().notes[0].start===0&&measure().notes[1].start===1')
    page.keyboard.press('ArrowLeft')
    assert page.evaluate('measure().notes[0].start===0&&measure().notes[1].start===1')
    page.locator('#undo').click()
    assert page.evaluate('measure().notes[0].start===.125')
    page.locator('#undo').click()
    assert page.evaluate('JSON.stringify(score)===beforeMove')
    page.locator(f'[data-id="{ids[1]}"]').focus()
    page.keyboard.press('ArrowUp')
    assert page.evaluate('measure().notes.every((n,i)=>Music.midi(n)===pitches[i]+(i<2?1:0))')
    page.locator('#undo').click()
    assert page.evaluate('JSON.stringify(score)===beforeMove')
    def drag(dx,dy,shift=False):
        page.locator(f'[data-id="{ids[1]}"]').scroll_into_view_if_needed()
        box=page.locator(f'[data-id="{ids[1]}"]').bounding_box()
        x,y=box['x']+box['width']/2,box['y']+box['height']/2
        if shift:page.keyboard.down('Shift')
        page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+dx,y+dy,steps=6);page.mouse.up()
        if shift:page.keyboard.up('Shift')
    drag(0,-12)
    assert page.evaluate('Music.midi(measure().notes[0])>pitches[0]&&Music.midi(measure().notes[1])>pitches[1]&&Music.midi(measure().notes[2])===pitches[2]')
    page.locator('#undo').click()
    drag(40,0,True)
    assert page.evaluate('measure().notes[0].start>0&&Math.abs(measure().notes[1].start-measure().notes[0].start-1)<1e-8&&measure().notes[2].start===3')
    assert page.locator('.range-selected').count()==2
    assert page.locator('.selection-outline').count()==1
    page.locator('#undo').click()
    assert page.evaluate('JSON.stringify(score)===beforeMove')
    print('PASS: selection rectangle, group keyboard/pitch/timing drag, unchanged unselected note, preserved spacing and exact Undo')
    browser.close()
