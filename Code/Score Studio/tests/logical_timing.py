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
      const m=Music.measure();m.beats=2;m.notes=[0,1,2,3].map(i=>Music.note(i===1?'Rest':'C',4,.5,1+i*.5));
      m.notes.push({...Music.note('E',4,.5,2),voice:'2'});
      check(Music.repairVoiceTiming(m)===1,'Complete overfull voice corrected');
      check(m.notes.slice(0,4).map(n=>n.start).join(',')==='0,0.5,1,1.5','Logical eighth beats');
      check(m.notes[1].step==='Rest'&&m.notes[1].duration===.5,'Real rest preserved');
      check(m.notes[4].start===2,'Partial voice offset preserved');
      check(Music.repairVoiceTiming(m)===0,'Idempotent');
      const overlap=Music.measure();overlap.beats=2;overlap.notes=[Music.note('C',4,1,1),Music.note('E',4,1,1.5)];
      check(Music.repairVoiceTiming(overlap)===0,'Overlapping polyphony not repacked');
      check(Music.repairVoiceTiming(overlap,true)===0&&overlap.notes[1].start===1.5,'Explicit repair preserves overlapping onsets');
      const short=Music.measure();short.beats=2;short.notes=[Music.note('C',4,.5,.25),Music.note('Rest',4,.5,1)];
      check(Music.repairVoiceTiming(short,true)===0&&Music.extent(short)===1.5,'Partial voices retain their entry and spacing');
      check(short.notes[1].step==='Rest'&&short.notes[1].start===1,'Written rest retained');
      const chord=Music.measure();chord.beats=2;chord.notes=[0,1,2,3].flatMap(i=>['C','E'].map(p=>Music.note(p,4,.5,.25+i*.75)));
      chord.notes.push({...Music.note('D',4,.25,.25),grace:true});
      check(Music.repairVoiceTiming(chord,true)===1&&Music.extent(chord)===2,'Four eighth chords packed into 2/4');
      check(chord.notes.at(-1).start===0,'Grace follows its anchor');
      check(Music.repairVoiceTiming(chord,true)===0,'Explicit repair idempotent');
      const data=await (await fetch('/api/jobs/561530ab5006875275230c23c7f3a8776c12b4f2c20ba86ac44d6b374f199761/result')).json(),xml=data.scores[0].xml;
      const s=Music.parseXML(xml),ms=s.parts[0].measures;
      const original17=JSON.stringify(ms[16]);
      check(ms[16].notes.filter(n=>n.staff==='1'&&n.voice==='2')[0].start===1,'Actual measure 17 second voice enters on beat two');
      check(Music.repairVoiceTiming(ms[16],true)===0&&JSON.stringify(ms[16])===original17,'Actual measure 17 remains intact instead of collapsing voices');
      check(Music.extent(ms[16])===2.25,'Overfull recognized values remain flagged rather than forced into a bar');
      check(Music.extent(ms[3])===2&&Music.extent(ms[5])===2,'Both reported measures now have two beats');
      check(ms[5].notes.filter(n=>n.grace).length===2,'Measure 6 grace recognition corrected');
      check(ms[3].notes.filter(n=>n.grace).length===4,'Measure 4 missing grace groups restored');
      check(ms[3].notes.filter(n=>n.staff==='2'&&!n.grace).map(n=>n.start).join(',')==='0,0.5,0.5,1,1.5,1.5','Accompaniment aligned with chords intact');
      const signature=s=>JSON.stringify(s.parts.map(p=>p.measures.map(m=>m.notes.map(n=>[Music.midi(n),n.start,n.duration,!!n.grace]))));
      const shifted=xml.replace(/default-x="[^"]*"/g,'default-x="9999"');
      check(signature(Music.parseXML(shifted))===signature(s),'Physical x positions do not determine timing');
      check(Math.abs(Music.timeline(s).duration-Music.timeline(Music.parseXML(Music.exportXML(s))).duration)<1e-6,'Corrected timing survives MusicXML');
      const manual=Music.demo();manual.parts[0].measures[0].notes.forEach(n=>n.start+=1);replaceScore(manual,'Manual repair test');
      return 'PASS: complete-voice normalization, rests, partial voices, overlap safety, actual Schubert 4/6, x-position independence and export';
    }'''))
    before=page.evaluate('measure().notes[0].start')
    page.locator('#repair-timing').click()
    assert page.evaluate('measure().notes[0].start')==0
    page.locator('#undo').click()
    assert page.evaluate('measure().notes[0].start')==before
    print('PASS: repair existing project and Undo')
    page.evaluate('''()=>{
      const s=Music.demo(),m=Music.measure();m.beats=2;
      m.notes=[Music.note('C',4,.5,.25),Music.note('D',4,.5,1),
        ...[0,.5,1,1.5].map(t=>({...Music.note('C',3,.5,t),staff:'2',voice:'2'}))];
      m.notes[0].beams={1:'begin'};m.notes[0].stem='up';
      s.parts[0].measures=[m,structuredClone(m)];
      s.parts[0].measures[1].pickup=true;
      s.parts[0].measures[1].notes=s.parts[0].measures[1].notes.slice(0,2).map(n=>({...n,id:Music.uid()}));
      replaceScore(s,'Delayed hand with correct total span');
      window.originalTiming=JSON.stringify(score);
      window.noteContent=()=>JSON.stringify(score.parts.flatMap(p=>p.measures.flatMap(m=>m.notes.map(({start,...n})=>n))));
      window.originalNotes=noteContent();
    }''')
    page.locator('#repair-timing').click()
    assert page.evaluate('JSON.stringify(score)===originalTiming')
    assert page.evaluate('noteContent()===originalNotes')
    print('PASS: partial voices and pickups untouched; actual Schubert measure 17 regression; full-voice repairs and Undo')
    browser.close()
