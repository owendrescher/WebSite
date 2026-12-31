"""Integration check against the supplied three-page Le Cygne scan."""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / '.runtime/test-tools'))
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', headless=True)
    page = browser.new_page()
    page.goto('http://127.0.0.1:8765/')
    print(page.evaluate('''async()=>{
      const read=async id=>Music.parseXML((await(await fetch('/api/jobs/'+id+'/result')).json()).scores[0].xml);
      const old=await read('4ba7ebed0f8419e70113dd68ec9f00286053bd3280a3e1fe9153e5a3a8a39eec');
      const s=await read('5f953900d93dcb350414998f2de759382c5969df59635a594ccc1c60f70fe562');
      const check=(v,msg)=>{if(!v)throw Error(msg);};
      check(s.parts.length===2&&s.parts.every(p=>p.measures.length===28),'Both parts and all 28 measures retained');
      check(s.parts.every(p=>p.measures[0].beats===6&&p.measures[0].beatType===4),'Printed 6/4 meter retained');
      for(const number of [7,11,13]){
        const cello=s.parts[0].measures[number-1],piano=s.parts[1].measures[number-1];
        check(cello.notes.length>0,'Cello measure '+number+' recovered');
        check(piano.notes.length===36,'All 36 piano notes in measure '+number);
        check(Math.abs(Music.extent(piano)-6)<1e-6,'Piano measure '+number+' fills six beats');
        for(const staff of ['1','2']){
          const notes=piano.notes.filter(n=>n.staff===staff).sort((a,b)=>a.start-b.start),duration=staff==='1'?.25:.5;
          check(notes.every((n,i)=>Math.abs(n.duration-duration)<1e-6&&Math.abs(n.start-i*duration)<1e-6),'Continuous accompaniment in measure '+number+' staff '+staff);
        }
      }
      const count=s=>s.parts.flatMap(p=>p.measures.flatMap(m=>m.notes)).length;
      check(count(s)>count(old),'Missing notes recovered');
      check(count(Music.parseXML(Music.exportXML(s)))===count(s),'Export retains recognized notes');
      check(Music.timeline(s).events.every(e=>Number.isFinite(e.time)&&Number.isFinite(e.seconds)),'Playback timing is finite');
      const review=s.parts.map(p=>({part:p.name,measures:p.measures.flatMap((m,i)=>!m.notes.length||(!Music.isShort(m)&&Math.abs(Music.extent(m)-Music.capacity(m))>.001)?[i+1]:[])}));
      replaceScore(s,'Le Cygne - recovered recognition');
      return {oldNotes:count(old),newNotes:count(s),review};
    }'''))
    browser.close()
