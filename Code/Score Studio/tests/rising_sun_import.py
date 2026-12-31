"""Real import regression: final triplet must survive recognition and editing."""
import json
import sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright

job='77239714efb6945f368960d1911f1cbd99953e0e769961a301e805a874fd221f'
entry=json.loads((root/'.runtime/jobs'/job/'result.json').read_text(encoding='utf-8'))['scores'][0]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page()
    page.goto('http://127.0.0.1:8765/')
    print(page.evaluate('''xml=>{
      const check=(v,msg)=>{if(!v)throw Error(msg);};
      const s=Music.parseXML(xml),m=s.parts[0].measures[0];
      const treble=m.notes.filter(n=>n.staff==='1'&&n.step!=='Rest');
      check(treble.length===12,'All twelve treble pitches in opening measure');
      check(treble.slice(-3).map(n=>n.step+n.octave).join(',')==='F4,C4,A3','Missing final triplet recovered');
      check(treble.slice(-3).every(n=>Music.tuplet(n)?.actual===3),'Final notes retain triplet timing');
      check(Math.abs(Music.extent(m)-4)<1e-5,'Opening measure fits four beats');
      check(s.parts[0].measures[58].notes.length>0,'Incomplete tuplet timing does not erase measure 59');
      const count=s=>s.parts.reduce((a,p)=>a+p.measures.reduce((a,m)=>a+m.notes.length,0),0);
      check(count(s)===new DOMParser().parseFromString(xml,'application/xml').querySelectorAll('note').length,'Parser preserves all recognized notes');
      check(count(Music.parseXML(Music.exportXML(s)))===count(s),'Export preserves every note');
      check(Music.timeline(s).events.every(n=>Number.isFinite(n.time)&&n.seconds>0),'Playback timings valid');
      return {notes:count(s),measures:s.parts[0].measures.length,openingMeasureBeats:Music.extent(m),reviewMeasures:s.parts[0].measures.filter(m=>Math.abs(Music.extent(m)-Music.capacity(m))>1e-5).length};
    }''',entry['xml']))
    browser.close()
