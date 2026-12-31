"""Triplets retain written value, exact timing, staff, engraving and editing."""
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
    page.evaluate('''() => {
      const check=(v,msg)=>{if(!v)throw Error(msg);};
      for(const [type,duration,base] of [['eighth',4,.5],['16th',2,.25],['32nd',1,.125]]){
        const notes=Array.from({length:3},(_,i)=>`<note><pitch><step>C</step><octave>4</octave></pitch><duration>${duration}</duration><voice>1</voice><type>${type}</type><time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification><staff>1</staff><notations>${i===0?'<tuplet type="start"/>':i===2?'<tuplet type="stop"/>':''}</notations></note>`).join('');
        const xml=`<score-partwise><part id="P1"><measure implicit="yes"><attributes><divisions>12</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes>${notes}</measure></part></score-partwise>`;
        const s=Music.parseXML(xml);s.tempo=60;
        const m=s.parts[0].measures[0];
        check(Math.abs(Music.timeline(s).duration-base*2)<1e-6,'Three notes take time of two');
        check(Music.notation(m.notes[0]).base===base,'Written type preserved');
        check(Music.tupletGroups(m).length===1,'Single group');
        const out=Music.exportXML(s),round=Music.parseXML(out);
        check(out.includes('<actual-notes>3</actual-notes>')&&out.includes('<tuplet type="start"'),'Export preserves ratio and brackets');
        check(round.parts[0].measures[0].notes.every(n=>n.tuplet.actual===3),'Round trip retains triplet metadata');
        check(Math.abs(Music.timeline(round).duration-base*2)<1e-6,'Round trip preserves playback');
        const host=document.createElement('div');document.body.append(host);
        Notation.render(host,s,0,null,{select(){},drag(){}});
        check(host.querySelectorAll('.tuplet-number').length===1&&host.querySelector('.tuplet-number').textContent==='3','Triplet bracket displayed');
        host.remove();
        if(type==='eighth'){localStorage.setItem('score-studio-v1',JSON.stringify(s));}
      }
      check(Music.tuplet(Music.note('C',4,1/3))?.actual===3,'Older unmarked third-beat notes recover triplet notation');
    }''')
    page.reload()
    page.locator('.note').first.press('Enter')
    assert page.locator('#triplet').is_checked()
    assert page.locator('#duration').input_value()=='0.5'
    page.locator('#duration').select_option('0.25')
    assert abs(float(page.locator('#beats').input_value())-1/6)<1e-6
    page.locator('#apply').click()
    assert page.evaluate("current().type==='16th'&&current().tuplet.actual===3&&Math.abs(current().duration-1/6)<1e-6")
    page.locator('#undo').click()
    assert abs(page.evaluate('current().duration')-1/3)<1e-6
    assert not errors,errors
    print('PASS: eighth, sixteenth and 32nd triplet timing, notation, MusicXML round trip, legacy inference, editing and Undo.')
    browser.close()
