from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page()
    page.goto('http://127.0.0.1:8765/')
    print(page.evaluate('''()=>{
      const check=(v,msg)=>{if(!v)throw Error(msg);};
      const attrs='<attributes><divisions>12</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>';
      const bass='<attributes><clef><sign>F</sign><line>4</line></clef></attributes>';
      const n=(step,oct,d,extra='')=>`<note><pitch><step>${step}</step><octave>${oct}</octave></pitch><duration>${d}</duration>${extra}</note>`;
      const triplet=i=>n('E',3,4,`<type>eighth</type><time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification><notations>${i===0?'<tuplet type="start" placement="below"/>':i===2?'<tuplet type="stop"/>':''}</notations>`);
      const xml=`<score-partwise><part-list>${[1,2,3].map(i=>`<score-part id="P${i}"><part-name>Voice</part-name></score-part>`).join('')}</part-list><part id="P1"><measure>${attrs}${n('C',5,24)}${bass}${n('C',3,12,'<notations><technical><fingering>3</fingering></technical></notations>')}${n('D',3,12)}</measure><measure>${n('E',3,48)}</measure><measure>${[0,1,2].map(triplet).join('')}<note><rest/><duration>36</duration></note></measure></part><part id="P2"><measure>${attrs}${n('C',4,60)}</measure></part><part id="P3"><measure>${attrs}${n('C',4,12)}${bass}${n('C',3,24)}</measure></part></score-partwise>`;
      const score=Music.parseXML(xml),m=score.parts[0].measures[0];
      check(m.clef==='treble'&&Music.staffClef(m,'1',1)==='treble'&&Music.staffClef(m,'1',2)==='bass','Opening and mid-bar clefs stay distinct');
      check(score.parts[0].measures[1].clef==='bass','Next bar inherits ending clef');
      check(m.notes.map(n=>n.start).join(',')==='0,2,3','Clef consumes no rhythmic time');
      check(m.notes[1].fingerings[0].text==='3'&&!Music.tuplet(m.notes[1]),'Fingering three is not a triplet');
      const round=Music.parseXML(Music.exportXML(score)),mr=round.parts[0].measures[0];
      check(mr.clefChanges[0].start===2&&mr.clef==='treble'&&mr.notes.map(n=>n.start).join(',')==='0,2,3','Timed clef survives export without timing shifts');
      check(mr.notes[1].fingerings[0].text==='3','Fingering preserved on export');
      check(round.parts[0].measures[2].notes[0].tupletPlacement==='below','Triplet placement retained');
      const grandXml=`<score-partwise><part id="P1"><measure>${attrs}${n('C',5,24)}${bass}${n('C',3,24)}<backup><duration>48</duration></backup><attributes><clef number="2"><sign>F</sign><line>4</line></clef></attributes>${n('E',2,48,'<staff>2</staff>')}</measure></part></score-partwise>`;
      const grand=Music.parseXML(grandXml),grandRound=Music.parseXML(Music.exportXML(grand));
      check(grand.parts[0].measures[0].staffClefs['1']==='treble','Second-staff attributes do not overwrite the first staff opening clef');
      check(Music.staffClef(grandRound.parts[0].measures[0],'1',2)==='bass'&&grandRound.parts[0].measures[0].notes.length===3,'Independent staff changes round trip');
      const gapXml=`<score-partwise><part id="P1"><measure>${attrs}${n('C',5,24)}<forward><duration>3</duration></forward>${bass}${n('C',3,24)}</measure></part></score-partwise>`;
      const gap=Music.parseXML(gapXml).parts[0].measures[0];check(gap.notes[1].start===2&&gap.clefChanges[0].start===2,'Proven gap repair keeps the clef attached to its notes');
      replaceScore(score,'Clef and voice review test');
      check([...document.querySelector('#part').options].map(o=>o.textContent).join(',')==='Voice 1,Voice 2,Voice 3','Three voices numbered distinctly');
      check(document.querySelectorAll('.clef-change').length===1,'Mid-measure clef drawn');
      check(document.querySelector('.clef-change').textContent.includes(String.fromCodePoint(0x1D122)),'Actual bass clef glyph rendered');
      check(document.querySelector('.fingering').getAttribute('font-size')==='9','Fingering rendered smaller');
      check(document.querySelector('.tuplet-number').textContent==='3','Triplet has group marker');
      check([...document.querySelectorAll('.review-voice')].map(e=>e.textContent).join(',')==='Voice 2,Voice 3','Foreign-voice mismatches displayed on current score');
      document.querySelector('.measure-review[data-part="2"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));
      check(document.querySelector('#beat-review-title').textContent.includes('Voice 3'),'Review opens correct voice');
      check(document.querySelector('#beat-review').textContent.includes('mid-measure clef'),'Targeted clef review advice');
      document.querySelector('#beat-review .beat-note').click();
      check(document.querySelector('#part').value==='2','Review note selects its own voice');
      check([...document.querySelectorAll('.review-voice')].every(e=>e.textContent!=='Voice 3'),'Current voice gets no redundant label');
      partIndex=0;render();
      return 'PASS: timed clefs, zero-time clef changes, fingerings/triplets, cross-voice warnings and navigation';
    }'''))
    page.locator('.score-page').first.screenshot(path=str(Path(__file__).resolve().parents[1]/'.runtime/clef-review-preview.png'))
    page.goto((Path(__file__).resolve().parent/'browser.html').as_uri())
    print(page.locator('#results').inner_text())
    assert page.locator('#results').inner_text().startswith('PASS:')
    browser.close()
