from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page()
    page.goto('http://127.0.0.1:8765/')
    print(page.evaluate('''async()=>{
      const check=(v,msg)=>{if(!v)throw Error(msg);};
      const data=await(await fetch('/api/jobs/7608664a33db66cfcb43b9a9aeeaf3f5cdc8ba14d2f6dcd967ee9bc5aa166c0a/result')).json();
      const xml=data.scores[0].xml,s=Music.parseXML(xml),m=s.parts[0].measures;
      // The engine left bar 105 untimed (divisions 0); recognition now times it from the printed note shapes.
      check(s.warnings.some(w=>w.includes('could not time 1 bar')),'Untimed bar is disclosed');
      check(m[104].notes.length&&m[104].notes.every(n=>n.duration>0),'Untimed bar keeps its notes');
      check(s.warnings.some(w=>w.includes('Empty bars')&&w.includes('106, 107, 108')),'Missing section is disclosed');
      check(m.slice(105,108).every(m=>!m.notes.length),'No notes invented');
      check(m[0].beats===1&&m[0].beatType===2,'Printed 1/2 time signature');
      check(m[108].notes[0].duration===.25,'Next valid divisions restored');
      check(m.flatMap(m=>m.notes).filter(n=>n.grace).length>=32,'Recognized grace notes retained');
      check(Music.timeline(s).events.every(n=>Number.isFinite(n.time)&&Number.isFinite(n.seconds)),'Finite playback');
      const round=Music.parseXML(Music.exportXML(s));check(round.parts[0].measures.length===m.length,'Complete export');
      const prefix='<score-partwise><part id="P1"><measure number="1"><attributes><divisions>0</divisions></attributes>',suffix='</measure></part></score-partwise>';
      let rejected=false;try{Music.parseXML(prefix+'<note><pitch><step>C</step><octave>4</octave></pitch><duration>1</duration><type>quarter</type></note>'+suffix);}catch(e){rejected=e.message.includes('cannot safely be guessed');}check(rejected,'Nonempty zero-division region must not be guessed');
      replaceScore(s,'Recovered import');check(document.querySelectorAll('.measure-number').length===m.length,'Entire score renders');
      return {result:'PASS',measures:m.length,notes:m.reduce((sum,m)=>sum+m.notes.length,0),emptyMeasures:'106–108'};
    }'''))
    browser.close()
