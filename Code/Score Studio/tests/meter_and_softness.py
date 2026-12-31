"""Actual Nocturne meter and measured upper-register audio regression."""
from pathlib import Path
import sys
import json
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT / '.runtime/test-tools'))
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/')
    result=page.evaluate('''async()=>{
      const data=await (await fetch('/api/jobs/3ff1dda16c3c39896355505ceb95d34c6307aaf9f713f6b0f530eee2526a2bf7/result')).json();
      loadRecognized(data.scores,'Nocturne meter test');
      return {parts:score.parts.length,correct:score.parts.every(p=>p.measures.every(m=>m.beats===12&&m.beatType===8)),uncertain:score.meterUncertain};
    }''')
    assert result['correct'] and not result['uncertain'],result
    assert page.locator('#meter').input_value()=='12/8'
    page.evaluate('''()=>{
      const s=Music.parseXML('<score-partwise><part id="P1"><measure><note><pitch><step>C</step><octave>4</octave></pitch><duration>4</duration></note></measure><measure><note><rest/><duration>4</duration></note></measure></part></score-partwise>');
      replaceScore(s,'Missing meter test');document.getElementById('meter').value='12/8';
    }''')
    assert page.locator('#meter-warning').is_visible()
    page.locator('#apply-meter-all').click()
    assert page.evaluate('score.parts.every(p=>p.measures.every(m=>m.beats===12&&m.beatType===8))')
    assert not page.locator('#meter-warning').is_visible()
    page.locator('#undo').click()
    assert page.evaluate('score.parts[0].measures.every(m=>m.beats===4&&m.beatType===4)')
    assert page.locator('#meter-warning').is_visible()
    audio=page.evaluate('''async()=>{
      async function render(octave){const s={version:1,title:'Register test',tempo:120,warnings:[],parts:[{name:'Triangle',wave:'triangle',measures:[{...Music.measure(),timing:'short',notes:[Music.note('A',octave,1)]}]}]};
        const bytes=await AudioExport.renderWav(s,{wave:'triangle',volume:.3}),view=new DataView(bytes.buffer),start=4000,end=18000;
        let sum=0,crossings=0,previous=0;for(let i=start;i<end;i++){const x=view.getInt16(44+i*2,true)/32768;sum+=x*x;if(previous<0&&x>=0)crossings++;previous=x;}
        return {rms:Math.sqrt(sum/(end-start)),frequency:crossings*44100/(end-start),bytes:bytes.length};}
      return {low:await render(4),high:await render(7),lowGain:Synth.registerGain(440),highGain:Synth.registerGain(3520)};
    }''')
    assert audio['high']['rms'] < audio['low']['rms']*.4,audio
    assert audio['high']['rms'] > .0001,audio
    assert abs(audio['high']['frequency']-3520)<3520*.02,audio
    assert audio['low']['bytes']==audio['high']['bytes']==44144,audio
    assert audio['lowGain']==1 and audio['highGain']<.4,audio
    assert not errors,errors
    print(json.dumps({'nocturne':result,'audio':audio}))
    browser.close()
print('Actual Nocturne 12/8, movement correction/undo, and quieter high triangle notes with unchanged pitch/duration passed.')
