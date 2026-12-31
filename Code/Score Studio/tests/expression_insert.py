from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page()
    page.goto('http://127.0.0.1:8765/')
    page.locator('#demo').click()
    page.locator('.note').first.click()
    assert page.evaluate('!!current()')
    before_duration=page.evaluate('Music.timeline(score).duration')
    page.locator('#mark-fermata').click()
    assert page.evaluate('current().fermata')
    assert page.locator('.fermata-mark').count()==1
    assert page.evaluate('Music.timeline(score).duration')>before_duration
    count=page.evaluate('part().measures.length')
    page.locator('#insert-measure').click()
    assert page.evaluate('part().measures.length')==count+1
    print(page.evaluate('''()=>{
      const check=(v,msg)=>{if(!v)throw Error(msg);},s=Music.demo();s.tempo=60;
      const m=Music.measure();m.notes=[Music.note('C',4,1,0),Music.note('D',4,1,1),Music.note('E',4,1,2),Music.note('F',4,1,3)];s.parts[0].measures=[m];
      check(Music.timeline(s).duration===4,'Baseline');m.notes[1].fermata=true;
      check(Music.timeline(s).duration===5,'Fermata adds a synchronized held beat');
      check(Music.timeline(s).events[2].time===3,'Following note delayed');
      delete m.notes[1].fermata;m.words=[{text:'ritardando',start:0,staff:'1'},{text:'mysterious expression',start:1,staff:'1'}];
      const slow=Music.timeline(s);check(slow.duration>4,'Ritardando slows');check(Math.abs(slow.beatAt(slow.duration)-4)<1e-6,'Playhead inverse');
      m.words[0].text='accelerando';check(Music.timeline(s).duration<4,'Accelerando speeds up');
      m.words.push({text:'a tempo',start:2,staff:'1'});const reset=Music.timeline(s);check(Math.abs(reset.events[3].time-reset.events[2].time-1)<1e-6,'A tempo resets');
      m.notes[0].fermata=true;m.notes.push({...Music.note('G',4,.25,1),grace:true});
      const round=Music.parseXML(Music.exportXML(s));check(round.parts[0].measures[0].notes[0].fermata,'Fermata roundtrip');check(round.parts[0].measures[0].words.some(w=>w.text==='mysterious expression'),'Unknown words roundtrip');check(round.parts[0].measures[0].notes.some(n=>n.grace),'Grace retained');
      s.parts.push(structuredClone(s.parts[0]));replaceScore(s,'Expression test');window.beforeInsert=JSON.stringify(score);return 'PASS: fermata, rit/accel, a tempo, inverse playback map, unknown text/grace/XML';
    }'''))
    assert page.locator('.fermata-mark').count()>0
    assert page.locator('.score-direction').count()>0
    page.locator('#insert-measure').click()
    assert page.evaluate('score.parts.every(p=>p.measures.length===2&&p.measures[0].notes.length===0&&p.measures[1].notes.length===5)')
    page.locator('#undo').click()
    assert page.evaluate('JSON.stringify(score)===beforeInsert')
    page.evaluate('selected=measure().notes[0].id;render()')
    page.locator('#mark-fermata').click()
    assert page.evaluate('!current().fermata')
    page.locator('#mark-text').click()
    page.locator('#expression-text').fill('rit.')
    page.locator('#expression-dialog button[type="submit"]').click()
    assert page.evaluate('measure().words.at(-1).text')=='rit.'
    print('PASS: all-part insertion/Undo, displayed words/fermatas, manual expression controls')
    browser.close()
