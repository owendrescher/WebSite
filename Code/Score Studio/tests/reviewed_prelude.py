"""End-to-end checks for the manually reviewed edition of the supplied scan."""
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
    print(page.evaluate('''async()=>{
      const check=(v,msg)=>{if(!v)throw Error(msg);};
      const data=await (await fetch('/api/library')).json();
      check(data.scores.length===7,'All seven movements retained');
      const s=Music.parseXML(data.scores[0].xml),ms=s.parts[0].measures;
      check(ms.length===42,'All 42 printed measures');
      check(ms.every(m=>Math.abs(Music.extent(m)-4)<1e-6),'Every bar has exactly four beats');
      check(ms[17].notes[1].step==='F'&&ms[17].notes[1].alter===1,'Skipped measure 18 restored');
      check(ms[18].notes.at(-1).step==='D'&&ms[18].notes.at(-1).octave===2,'Descending passage ends on printed D2');
      check(ms[28].notes.length===15&&ms[28].notes[0].duration===.5&&ms[28].notes[1].step==='C','Measure 29 eighth/sixteenth figure corrected');
      check(ms.slice(32,41).every(m=>m.notes.length===16),'Late sixteenth-note patterns complete');
      check(ms[41].notes.map(n=>Music.midi(n)).join(',')==='43,59,67','Final G2/B3/G4 chord restored');
      check(ms[41].notes.every(n=>n.start===0&&n.duration===4),'Final chord simultaneous and sustained');
      // 42 bars at quarter=96 is 105 s; the edition's fermatas (bars 22, 42) and rall. (bar 41) add 5.41 s by design.
      const t=Music.timeline(s);check(Math.abs(t.duration-110.411)<.01,'42 bars at quarter=96 plus fermatas and rall.');
      check(t.events.filter(n=>n.measure===41).length===3,'All final chord tones scheduled');
      const signature=s=>JSON.stringify(s.parts[0].measures.map(m=>m.notes.map(n=>[Music.midi(n),n.start,n.duration,n.tie])));
      const round=Music.parseXML(Music.exportXML(s));check(signature(round)===signature(s),'Every pitch, onset, duration and tie round-trips');
      const wav=await AudioExport.renderWav(s,{wave:'triangle'});check(wav.length===44+Math.ceil(t.duration*44100)*2,'Full-length audio renders');
      loadRecognized(data.scores,'Reviewed Prelude');
      check(document.querySelectorAll('.measure-number').length===42,'All bars render');
      check(!document.querySelector('.measure-review'),'No rhythmic overflow or missing beats');
      return {measures:ms.length,notes:ms.reduce((n,m)=>n+m.notes.length,0),seconds:t.duration,roundTrip:'exact',audio:'rendered'};
    }'''))
    page.locator('.measure-number[data-measure="40"]').press('Enter')
    page.wait_for_timeout(150)
    assert page.evaluate('playing&&schedule.events.some(n=>n.measure===41)')
    assert not errors,errors
    browser.close()
