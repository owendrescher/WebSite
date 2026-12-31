"""Grand-staff import, engraving, editing and MusicXML round-trip regressions."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / '.runtime/test-tools'))
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', headless=True)
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/')
    result = page.evaluate('''async () => {
      const assert=(v,msg)=>{if(!v)throw Error(msg);};
      const response=await fetch('/api/jobs/905ea760dc1c9a291d8afd62009c558db6df2a41dc5e5d46c5ecb68b03bdcf56/result');
      const original=(await response.json()).scores[0].xml;
      const score=Music.parseXML(original),part=score.parts[0];
      assert(part.staves===2,'Piano declares two staves');
      assert(part.measures[0].staffClefs['1']==='treble'&&part.measures[0].staffClefs['2']==='bass','Both source clefs retained');
      assert(part.measures[1].staffClefs['2']==='bass','Lower clef persists');
      const signature=s=>s.parts.flatMap(p=>p.measures.map(m=>m.notes.map(n=>[n.staff,n.voice,Music.midi(n),... [n.start,n.duration,n.velocity].map(v=>Number(v.toFixed(6)))]).sort().map(JSON.stringify).join('|')));
      const round=Music.parseXML(Music.exportXML(score));
      const a=signature(score),b=signature(round),diff=a.findIndex((v,i)=>v!==b[i]);
      assert(diff===-1,'All notes retain staff, voice, pitch, timing and dynamics; measure '+diff+' before '+a[diff]+' after '+b[diff]);
      assert(round.parts[0].measures.every((m,i)=>JSON.stringify(m.staffClefs)===JSON.stringify(part.measures[i].staffClefs)),'Staff clefs survive export');
      assert(Math.abs(Music.timeline(score).duration-Music.timeline(round).duration)<1e-6,'Playback length unchanged');
      const host=document.createElement('div');document.body.append(host);
      const layout=Notation.render(host,score,0,null,{select(){},drag(){}});
      assert(host.querySelector('.grand-staff-brace'),'Connected grand staff');
      assert(layout.nodes.size===part.measures.reduce((v,m)=>v+m.notes.length,0),'Every note rendered exactly once');
      assert(layout.positions.get(0).bottom-layout.positions.get(0).top===175,'Playhead spans both staves');
      const mi=part.measures.findIndex(m=>m.notes.some(n=>n.staff==='2'&&n.step!=='Rest'));
      const m=part.measures[mi],pos=layout.positions.get(mi),lower=m.notes.find(n=>n.staff==='2'&&n.step!=='Rest');
      const lowerHead=layout.nodes.get(lower.id).querySelector('ellipse');
      assert(Number(lowerHead.getAttribute('cy'))===pos.top+135+Notation.pitchY(lower,'bass'),'Bass notes use bass clef and lower staff origin');
      const simultaneous=m.notes.find(n=>n.staff==='1'&&n.step!=='Rest'&&n.start===lower.start);
      if(simultaneous)assert(layout.nodes.get(simultaneous.id).querySelector('ellipse').getAttribute('cx')===lowerHead.getAttribute('cx'),'Both hands align horizontally');
      host.remove();
      localStorage.setItem('score-studio-v1',JSON.stringify(score));
      return {measures:part.measures.length,notes:layout.nodes.size,pages:Math.max(...[...layout.positions.values()].map(p=>p.page))+1};
    }''')
    page.reload()
    # Select an actual bass note and edit its clef; treble must remain untouched.
    bass_id = page.evaluate("score.parts[0].measures[1].notes.find(n=>n.staff==='2').id")
    page.locator(f'[data-id="{bass_id}"]').press('Enter')
    assert page.locator('#clef').input_value() == 'bass'
    page.locator('#clef').select_option('treble')
    assert page.evaluate("measure().staffClefs['1']==='treble'&&measure().staffClefs['2']==='treble'")
    page.locator('#undo').click()
    assert page.evaluate("measure().staffClefs['2']==='bass'")
    old_pitch = page.evaluate("Music.midi(current())")
    head = page.locator(f'[data-id="{bass_id}"] ellipse')
    head.scroll_into_view_if_needed()
    box = head.bounding_box()
    page.mouse.move(box['x'] + box['width']/2, box['y'] + box['height']/2)
    page.mouse.down()
    page.mouse.move(box['x'] + box['width']/2, box['y'] + box['height']/2 - 12, steps=5)
    page.mouse.up()
    assert page.evaluate("current().staff==='2'&&Music.midi(current())") > old_pitch
    page.locator('#undo').click()
    assert page.evaluate("Music.midi(current())") == old_pitch
    page.locator('.score-page').first.screenshot(path=str(ROOT / '.runtime/piano-grand-staff.png'))
    page.locator('#play').click()
    page.wait_for_timeout(150)
    assert page.locator('.playhead[visibility="visible"]').count() == 1
    assert not errors, errors
    print('PASS: Rondo alla Turca grand staff, full note/clef round trip, bass clef editing/Undo, playback:', result)
    browser.close()
