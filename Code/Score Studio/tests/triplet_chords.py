from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page()
    page.goto('http://127.0.0.1:8765/')
    page.evaluate('''()=>{const s=Music.demo(),m=Music.measure();m.notes=Array.from({length:6},(_,i)=>['C','E','G'].map(step=>Music.note(step,3,.5,i*.5))).flat();m.notes.push({...Music.note('D',4,.25,1),grace:true});s.parts[0].measures=[m,structuredClone(m)];s.parts[0].measures[1].notes.forEach(n=>n.id=Music.uid());replaceScore(s,'Chord triplets');selected=measure().notes[0].id;rangeIds=part().measures.flatMap(m=>m.notes.filter(n=>!n.grace).map(n=>n.id));render();window.beforeTriplets=JSON.stringify(score);}''')
    page.locator('#triplet-range').click()
    assert page.evaluate('part().measures.every(m=>m.notes.slice(0,18).every((n,i)=>Math.abs(n.start-Math.floor(i/3)/3)<1e-6&&Math.abs(n.duration-1/3)<1e-6))')
    assert page.evaluate('part().measures.every(m=>m.notes[18].grace&&m.notes[18].start===1&&m.notes[18].duration===.25)')
    assert page.evaluate('part().measures.every(m=>Music.tupletGroups(m).length===2)')
    assert page.evaluate('Music.parseXML(Music.exportXML(score)).parts[0].measures.every(m=>m.notes.length===19)')
    page.locator('#triplet-range').click()
    assert page.evaluate('part().measures.every(m=>m.notes.slice(0,18).every((n,i)=>Math.abs(n.start-Math.floor(i/3)*.5)<1e-6&&n.duration===.5))')
    page.locator('#undo').click()
    page.locator('#undo').click()
    assert page.evaluate('JSON.stringify(score)===beforeTriplets')
    page.evaluate('rangeIds=measure().notes.slice(0,3).map(n=>n.id);render()')
    page.locator('#triplet-range').click()
    assert page.evaluate('measure().notes.slice(0,3).every(n=>n.start===0&&Math.abs(n.duration-1/3)<1e-6)')
    print('PASS: single chord, six-chord swaths across measures, new onset spacing, grace preservation, grouping, inverse, XML and Undo')
    browser.close()
