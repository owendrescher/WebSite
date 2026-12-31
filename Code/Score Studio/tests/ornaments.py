"""Grace notes and trills must not add metrical time; both render and survive export."""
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
      const xml=`<score-partwise><part id="P1"><measure><attributes><divisions>4</divisions><key><fifths>1</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time></attributes>
      <note><grace slash="yes"/><pitch><step>D</step><octave>4</octave></pitch><voice>1</voice><type>16th</type></note>
      <note><grace/><pitch><step>E</step><octave>4</octave></pitch><voice>1</voice><type>16th</type></note>
      <note><pitch><step>E</step><octave>4</octave></pitch><duration>8</duration><voice>1</voice><type>half</type><notations><ornaments><trill-mark/></ornaments></notations></note>
      <note><pitch><step>C</step><octave>4</octave></pitch><duration>8</duration><voice>1</voice><type>half</type></note>
      </measure></part></score-partwise>`;
      const s=Music.parseXML(xml);s.tempo=60;const m=s.parts[0].measures[0],t=Music.timeline(s);
      check(m.notes.length===4&&m.notes.filter(n=>n.grace).length===2,'Grace notes retained');
      check(Music.extent(m)===4&&t.duration===4,'Grace notes do not add measure beats');
      check(m.notes[2].start===0&&m.notes[3].start===2,'Grace does not advance cursor');
      const grace=t.events.filter(n=>n.grace),trill=t.events.filter(n=>n.trill);
      check(grace.length===2&&grace[0].time===0&&grace[1].time>0,'Grace sequence audible in order');
      check(trill.length>2&&trill.some(n=>n.step==='F'&&n.alter===1),'Trill uses diatonic upper note in key');
      check(trill[0].time>=grace[1].time+grace[1].seconds-1e-6,'Grace leads into following note');
      check(Math.abs(trill.at(-1).time+trill.at(-1).seconds-2)<1e-6,'Trill ends at original note endpoint');
      check(t.events.every(n=>n.time>=0&&n.time+n.seconds<=4+1e-6),'No event outside measure');
      const out=Music.exportXML(s),round=Music.parseXML(out),doc=new DOMParser().parseFromString(out,'application/xml');
      check(doc.querySelectorAll('grace').length===2&&!doc.querySelector('note:has(grace) > duration'),'Grace exported without duration');
      check(round.parts[0].measures[0].notes[2].trill&&Music.timeline(round).duration===4,'Ornaments round trip');
      m.notes[2].trillAlter=0;check(Music.timeline(s).events.some(n=>n.trill&&n.step==='F'&&n.alter===0),'Manual trill accidental');
      const host=document.createElement('div');document.body.append(host);Notation.render(host,s,0,null,{select(){},drag(){}});
      check(host.querySelectorAll('.grace-note').length===2&&host.querySelectorAll('.trill-mark').length===1,'Small grace notation and trill marking');host.remove();
      const wav=await AudioExport.renderWav(s);check(wav.length===44+4*44100*2,'Audio export unchanged duration');
      const saved=await (await fetch('/api/jobs/c8f3f36f55f71c9c548d2c7353056725f49b1d2d7b7e3e62ea997bb93d322c3e/result')).json();
      const real=Music.parseXML(saved.scores[0].xml);check(real.parts.flatMap(p=>p.measures.flatMap(m=>m.notes)).filter(n=>n.grace).length===8,'All eight Gnossienne grace notes recovered');
      check(Music.timeline(real).events.filter(n=>n.grace).length>=8,'Recognized grace notes sound in actual Gnossienne');
      replaceScore(s,'Ornament test');return 'PASS: grace import, meter, sequence, trill pitch/duration, MusicXML, engraving, actual Gnossienne and WAV export';
    }'''))
    page.locator('.note:not(.grace-note)').last.press('Enter')
    before=page.evaluate('Music.extent(measure())')
    page.locator('#grace-note').check()
    page.locator('#apply').click()
    assert page.evaluate('current().grace&&Music.metricDuration(current())===0')
    assert page.evaluate('Music.extent(measure())')==before-2
    page.locator('#undo').click()
    assert page.evaluate('Music.extent(measure())')==before
    assert not errors,errors
    print('PASS: manual grace correction and Undo')
    browser.close()
