"""Check the actual ornament-focused Rondo recognition result in the editor."""
from pathlib import Path
import sys
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page()
    page.goto('http://127.0.0.1:8765/')
    print(page.evaluate('''async()=>{
      const data=await (await fetch('/api/jobs/f7b84085905c3eb84da3217153081ec1ba9140add228e91ba3ba78c202f79136/result')).json();
      const s=Music.parseXML(data.scores[0].xml),graces=s.parts.flatMap(p=>p.measures.flatMap(m=>m.notes)).filter(n=>n.grace);
      if(graces.length!==76)throw Error('Grace-note loss during import');
      replaceScore(s,'Reexamined Rondo');
      if(document.querySelectorAll('.grace-note').length!==76)throw Error('Grace-note loss during rendering');
      const timeline=Music.timeline(s),played=new Set(timeline.events.filter(n=>n.grace).map(n=>n.id));
      if(played.size!==76)throw Error('Not all recovered grace notes sound');
      return {recognizedGraceNotes:graces.length,rendered:76,played:played.size,measures:s.parts[0].measures.length};
    }'''))
    browser.close()
