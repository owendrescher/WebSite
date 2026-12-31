from pathlib import Path
import sys,json
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page()
    page.goto('http://127.0.0.1:8765/')
    print(page.evaluate('''async()=>{
      const data=await(await fetch('/api/jobs/df8710924f1516b6e9363b1741da6f0e4a3c1378a08878d2e291d3c296b6c97d-d450/result')).json();
      const s=Music.parseXML(data.scores[0].xml),ms=s.parts[0].measures;
      const check=(v,msg)=>{if(!v)throw Error(msg);};
      check(ms.every(m=>m.beats===1&&m.beatType===2),'Verified 1/2 throughout');
      check(s.tempo===160,'Verified printed quarter=160');
      check(ms.length===129,'All recognized measures loaded');
      const timeline=Music.timeline(s);check(timeline.duration>0&&timeline.events.every(n=>Number.isFinite(n.time)&&Number.isFinite(n.seconds)),'Finite playback');
      const round=Music.parseXML(Music.exportXML(s));check(round.parts[0].measures.every(m=>m.beats===1&&m.beatType===2),'Meter exports correctly');
      replaceScore(s,'Can-Can review');check(document.querySelector('.time-signature').getAttribute('aria-label').includes('1/2'),'Clickable 1/2 rendered');
      const unresolved=ms.flatMap((m,i)=>!Music.isShort(m)&&Math.abs(Music.extent(m)-2)>.001?[{measure:i+1,beats:Music.extent(m)}]:[]);
      return {measures:ms.length,notes:ms.reduce((sum,m)=>sum+m.notes.length,0),tempo:s.tempo,meter:'1/2',seconds:timeline.duration,unresolved,warnings:s.warnings};
    }'''))
    browser.close()
