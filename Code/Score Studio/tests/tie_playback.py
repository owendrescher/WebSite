from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / '.runtime/test-tools'))
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page()
    page.goto('http://127.0.0.1:8765/')
    print(page.evaluate('''async()=>{
      const check=(ok,msg)=>{if(!ok)throw Error(msg);};
      const note=(duration,voice,mark,pitch='C')=>`<note><pitch><step>${pitch}</step><octave>4</octave></pitch><duration>${duration}</duration><voice>${voice}</voice><type>${duration===4?'whole':'half'}</type><notations>${mark}<articulations><staccato/></articulations></notations></note>`;
      const wrap=body=>`<score-partwise><part-list><score-part id="P1"><part-name>Test</part-name></score-part></part-list><part id="P1">${body}</part></score-partwise>`;
      const attrs='<attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes>';
      const xml=wrap(`<measure>${attrs}${note(4,1,'<tied type="start"/>')}</measure><measure>${note(4,2,'<tied type="continue"/>')}</measure><measure>${note(2,3,'<tied type="stop"/>')}<note><rest/><duration>2</duration><voice>3</voice></note></measure>`);
      const s=Music.parseXML(xml);s.tempo=120;const t=Music.timeline(s);
      check(t.events.length===1&&t.events[0].ids.length===3,'Three cross-voice tied notes become one sound');
      check(t.events[0].seconds===5,'Entire ten-beat tie sustains');
      const round=Music.parseXML(Music.exportXML(s));check(Music.timeline(round).events.length===1,'Tie chain survives export');
      const endOnly=Music.parseXML(wrap(`<measure>${attrs}${note(2,1,'')}${note(2,1,'<tied type="stop"/>')}</measure>`));
      check(Music.timeline(endOnly).events.length===1,'Unambiguous receiving-only tie recovered');
      const separated=Music.parseXML(wrap(`<measure>${attrs}${note(2,1,'')}${note(2,1,'')}</measure>`));
      check(Music.timeline(separated).events.length===2,'Untied repeated pitches stay separate');
      const different=Music.parseXML(wrap(`<measure>${attrs}${note(2,1,'<tied type="start"/>')}${note(2,1,'<tied type="stop"/>','D')}</measure>`));
      check(Music.timeline(different).events.length===2,'Different pitches are never merged');
      const calls=[],original=Synth.note;Synth.note=(context,dest,args)=>{calls.push(args);return original(context,dest,args);};
      try{await AudioExport.renderWav(s,{wave:'triangle'});}finally{Synth.note=original;}
      check(calls.length===1&&calls[0].duration===5,'One uninterrupted oscillator; staccato cannot truncate a tie chain');
      replaceScore(s,'Tied whole notes');check(document.querySelectorAll('.note-tie.continuation').length===2,'Cross-bar tie continuations displayed');
      return 'PASS: tie endpoints, continuation, cross-voice chains, whole-note sustain, export, audio and engraving';
    }'''))
    page.goto((Path(__file__).resolve().parent / 'browser.html').as_uri())
    print(page.locator('#results').inner_text())
    assert page.locator('#results').inner_text().startswith('PASS:')
    browser.close()
