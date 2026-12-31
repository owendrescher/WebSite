"""Browser integration for part tones, undo, short measures and audio rendering."""
from pathlib import Path
import sys
import json
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT / '.runtime/test-tools'))
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True,args=['--autoplay-policy=no-user-gesture-required'])
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/')
    page.evaluate('''()=>{
      const a=Music.note('C',4,1),b=Music.note('D',4,1,1);a.velocity=48;b.velocity=96;
      const m={...Music.measure(),notes:[a,b]};
      replaceScore({version:1,title:'Tone test',tempo:120,warnings:[],parts:[{name:'Cello',measures:[m]},{name:'Flute',measures:[structuredClone(m)]}]},'Test');
    }''')
    page.locator('#part-wave').select_option('triangle')
    page.locator('#undo').click()
    assert page.locator('#part-wave').input_value()==''
    page.locator('#redo').click()
    assert page.locator('#part-wave').input_value()=='triangle'
    page.locator('#part').select_option('1')
    page.locator('#part-wave').select_option('sine')
    page.locator('#measure-length').select_option('short')
    assert page.evaluate('score.parts.every(p=>p.measures[0].timing === "short")')
    assert not page.locator('#score').get_by_text('beats · review',exact=False).count()
    page.reload()
    assert page.evaluate('score.parts.map(p=>p.wave).join(",")')=='triangle,sine'
    page.locator('#play').click()
    page.wait_for_function('playing && active.length >= 2')
    assert set(page.evaluate('active.map(o=>o.type)'))=={'triangle','sine'}
    page.locator('#stop').click()
    output=page.evaluate('''async()=>{
      const Real=window.OfflineAudioContext,oscillators=[],gains=[];
      window.OfflineAudioContext=function(...args){const c=new Real(...args),co=c.createOscillator.bind(c),cg=c.createGain.bind(c);
        c.createOscillator=()=>{const o=co();oscillators.push(o);return o;};
        c.createGain=()=>{const g=cg(),values=[],r=g.gain.linearRampToValueAtTime.bind(g.gain);g.gain.linearRampToValueAtTime=(v,t)=>{values.push(v);return r(v,t);};gains.push(values);return g;};return c;};
      try{const data=await AudioExport.renderWav(score,{wave:'square'});return {types:oscillators.map(o=>o.type),peaks:gains.filter(v=>v.length).map(v=>Math.max(...v)),bytes:data.length,nonzero:data.slice(44).some(v=>v!==0)};}
      finally{window.OfflineAudioContext=Real;}
    }''')
    assert output['types'].count('triangle')==2 and output['types'].count('sine')==2,output
    assert max(output['peaks'])>min(output['peaks'])*1.9,output
    assert output['nonzero'] and output['bytes']==88244,output
    page.locator('#bach').click()
    page.wait_for_function('document.querySelectorAll("#movement option").length === 7')
    assert page.locator('.appbar #movement').is_visible()
    assert not page.locator('aside #movement').count()
    assert not errors,errors
    print(json.dumps(output))
    browser.close()
print('Part tone controls, undo/redo, persistence, live playback, WAV waveforms/dynamics, short timing, and movement placement passed.')
