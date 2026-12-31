from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page()
    page.goto('http://127.0.0.1:8765/')
    print(page.evaluate('''async()=>{
      const read=async id=>Music.parseXML((await(await fetch('/api/jobs/'+id+'/result')).json()).scores[0].xml);
      const old=await read('3afd73798fe2539824936ef6f5ff8d63d27cf6ce8314662ea299e2b07c9cbb33'),s=await read('b27f33d2230c17a8b0724340499d1799b6142ffa8f78af71e785d63546f6f930');
      const check=(v,msg)=>{if(!v)throw Error(msg);},ms=s.parts[0].measures;
      check(ms[0].beats===2&&ms[0].beatType===2,'Cut time unchanged');
      const first=ms[0].notes.filter(n=>n.staff==='1');check(first.length===12,'All twelve opening accompaniment notes restored');
      check(first.every((n,i)=>Music.midi(n)===[56,61,64][i%3]&&Math.abs(n.duration-1/3)<1e-6&&Math.abs(n.start-i/3)<1e-6),'Opening pitches and triplet positions match the PDF');
      check(ms.slice(0,8).every(m=>Math.abs(Music.extent(m)-4)<1e-6),'First eight measures fit cut time');
      const count=s=>s.parts.flatMap(p=>p.measures.flatMap(m=>m.notes)).length;
      check(count(s)>count(old),'More recognized notes retained');
      const round=Music.parseXML(Music.exportXML(s));check(count(round)===count(s),'No notes lost on editor export');
      const timeline=Music.timeline(s);check(timeline.events.every(n=>Number.isFinite(n.time)&&Number.isFinite(n.seconds)),'Finite playback');
      const mismatches=ms.flatMap((m,i)=>!Music.isShort(m)&&Math.abs(Music.extent(m)-Music.capacity(m))>.001?[i+1]:[]);
      replaceScore(s,'Moonlight with implicit triplets');return {measures:ms.length,oldNotes:count(old),newNotes:count(s),tripletNotes:ms.flatMap(m=>m.notes).filter(n=>Music.tuplet(n)).length,mismatches};
    }'''))
    browser.close()
