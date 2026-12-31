"""Integration fixtures for the three imports that hit StemBuilder's sort crash."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page()
    page.goto('http://127.0.0.1:8765/')
    print(page.evaluate('''async()=>{
      const ids=['41f94856f165431aef70bea5af3dcc8d32e0ac3ddcca37b0449c16725e2e9ce1','45ca4814676691cf08bb57ffccb6ba661e5fa19a90626b3f353850be44fd3a34','3e3483dc726eb9cef6e6028f01899f958ae3587e1ba97bf7fb66fca7e2249c62'];
      const report=[];
      for(const id of ids){
        const response=await fetch('/api/jobs/'+id+'/result');if(!response.ok)throw Error('Import not available: '+id);
        const result=await response.json();
        for(const entry of result.scores){
          const score=Music.parseXML(entry.xml),timeline=Music.timeline(score);
          if(!timeline.events.length||!timeline.events.every(n=>Number.isFinite(n.time)&&Number.isFinite(n.seconds)&&n.seconds>0))throw Error('Invalid playback timing: '+id);
          const count=s=>s.parts.reduce((sum,p)=>sum+p.measures.reduce((sum,m)=>sum+m.notes.length,0),0);
          if(count(Music.parseXML(Music.exportXML(score)))!==count(score))throw Error('Export lost notes: '+id);
          report.push({id,parts:score.parts.length,measures:score.parts[0].measures.length,notes:count(score)});
        }
      }
      return report;
    }'''))
    browser.close()
