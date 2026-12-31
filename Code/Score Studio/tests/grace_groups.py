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
      const check=(v,msg)=>{if(!v)throw Error(msg);};
      const data=await (await fetch('/api/jobs/f7b84085905c3eb84da3217153081ec1ba9140add228e91ba3ba78c202f79136/result')).json();
      const s=Music.parseXML(data.scores[0].xml);
      const recovered=s.parts[0].measures.map((m,i)=>({measure:i+1,notes:m.notes.filter(n=>n.grace).length,extent:Music.extent(m)})).filter(m=>m.notes);
      check(s.parts[0].measures.flatMap(m=>m.notes).filter(n=>n.grace).length===76,'37 original plus 39 recovered grace notes');
      const m=s.parts[0].measures[129],group=m.notes.filter(n=>n.grace&&n.staff==='2');
      check(group.length===3&&group.every(n=>n.start===0),'All three bass notes form one zero-beat group');
      check(Music.extent(m)===2&&m.notes.filter(n=>!n.grace&&n.staff==='1').every(n=>n.start===0),'False delays removed from both piano hands');
      const before=Music.timeline(s),round=Music.parseXML(Music.exportXML(s));
      check(Math.abs(before.duration-Music.timeline(round).duration)<1e-6,'Playback duration survives export');
      const graceIds=new Set(before.events.filter(n=>n.grace).map(n=>n.id));check(group.every(n=>graceIds.has(n.id)),'Entire recovered group sounds');
      const xml=data.scores[0].xml.replace(/ default-x="[^"]*"/g,'');
      check(Music.parseXML(xml).parts[0].measures.flatMap(m=>m.notes).filter(n=>n.grace).length===37,'Do not guess from overfull duration alone');
      replaceScore(s,'Test');check(document.querySelectorAll('.grace-beam').length>0,'Grace groups rendered with small connecting beams');
      const bar=Music.measure();bar.beats=2;bar.notes=[0,.25,.5].map((t,i)=>({...Music.note('CDE'[i],4,.25,t),voice:'1',staff:'1',beams:{1:i===0?'begin':i===2?'end':'continue',2:i===0?'begin':i===2?'end':'continue'}}));
      bar.notes.push(Music.note('G',4,2,.75),{...Music.note('C',3,2,.75),voice:'2',staff:'2'});
      replaceScore({version:1,title:'Manual grace group',tempo:60,parts:[{name:'Piano',staves:2,measures:[bar]}],warnings:[]},'Manual test');
      return 'PASS: 13 recovered groups, synchronized piano timing, grace playback, XML round trip, conservative detection and small beams';
    }'''))
    page.locator('.note').first.press('Enter')
    page.locator('#grace-group').click()
    assert page.evaluate('measure().notes.filter(n=>n.grace).length===3&&Music.extent(measure())===2')
    assert page.evaluate('measure().notes.filter(n=>!n.grace).every(n=>n.start===0)')
    page.locator('#undo').click()
    assert page.evaluate('Music.extent(measure())===2.75&&!measure().notes.some(n=>n.grace)')
    print('PASS: manual three-sixteenth grace conversion, both hands aligned, Undo')
    browser.close()
