/* Shared score model. Times and durations are always in quarter-note beats. */
(function (root) {
  'use strict';
  const uid = () => Math.random().toString(36).slice(2, 11);
  const steps = {C:0,D:2,E:4,F:5,G:7,A:9,B:11};
  // Quarter tones are alter ±0.5 / ±1.5 (MusicXML allows decimal alter).
  const QUARTER_ACCIDENTALS={'quarter-sharp':.5,'quarter-flat':-.5,'three-quarters-sharp':1.5,'three-quarters-flat':-1.5,'sharp-up':1.5,'flat-down':-1.5};
  const ACCIDENTAL_NAME={'-2':'flat-flat','-1.5':'three-quarters-flat','-1':'flat','-0.5':'quarter-flat','0':'natural','0.5':'quarter-sharp','1':'sharp','1.5':'three-quarters-sharp','2':'double-sharp'};
  const ALTER_SIGN={'-2':'𝄫','-1.5':'♭‡','-1':'♭','-0.5':'‡','0':'','0.5':'𝄲','1':'♯','1.5':'𝄰','2':'𝄪'};
  const ALTER_WORD={'-2':' double flat','-1.5':' three-quarter flat','-1':' flat','-0.5':' quarter flat','0':'','0.5':' quarter sharp','1':' sharp','1.5':' three-quarter sharp','2':' double sharp'};
  const pitchName=(n,words=false)=>n.step==='Rest'?'Rest':n.step+((words?ALTER_WORD:ALTER_SIGN)[String(n.alter||0)]??'')+(words?' ':'')+n.octave;
  const midi = n => n.step === 'Rest' ? null : (n.octave + 1) * 12 + steps[n.step] + n.alter;
  const capacity = m => m.beats * 4 / m.beatType;
  const metricDuration=n=>n.grace?0:n.duration;
  const extent = m => Math.max(0, ...m.notes.filter(n=>!n.grace).map(n => n.start + n.duration));
  // A free-length bar (cadenza) lasts as long as its notes, like a short one, but may run past the meter.
  const isFree = m => m.timing==='free';
  const isShort = m => m.timing==='short'||isFree(m)||(m.timing!=='full'&&(m.pickup||m.short));
  const span = m => isShort(m) ? extent(m) || capacity(m) : Math.max(capacity(m), extent(m));
  const waves=['square','triangle','sine','sawtooth'];
  const dynamicLevels={pppp:16,ppp:24,pp:36,p:48,mp:64,mf:80,f:96,ff:112,fff:124,ffff:127,sf:104,sfz:112,sffz:120,fz:104,rfz:112,fp:96};
  const partWave=(p,fallback='square')=>waves.includes(p.wave)?p.wave:fallback;
  const staffIds=p=>[...new Set(['1',...Array.from({length:p.staves||1},(_,i)=>String(i+1)),...p.measures.flatMap(m=>[...Object.keys(m.staffClefs||{}),...m.notes.map(n=>n.staff||'1')])])].sort((a,b)=>Number(a)-Number(b));
  const staffClef=(m,staff='1',beat=0)=>[...(m.clefChanges||[])].filter(c=>c.staff===staff&&c.start<=beat+1e-6).sort((a,b)=>a.start-b.start).at(-1)?.clef||m.staffClefs?.[staff]||m.clef;
  const voiceLabel=(score,index)=>`Voice ${index+1}`;
  function repairVoiceTiming(m,simplify=false){
    const lanes=new Map();let repaired=0;
    for(const n of m.notes){const key=n.staff+'/'+n.voice;if(!lanes.has(key))lanes.set(key,[]);lanes.get(key).push(n);}
    for(const notes of lanes.values()){
      const slots=[];for(const n of notes.filter(n=>!n.grace).sort((a,b)=>a.start-b.start)){let slot=slots.at(-1);if(!slot||Math.abs(slot.start-n.start)>1e-6){slot={start:n.start,duration:0,notes:[]};slots.push(slot);}slot.duration=Math.max(slot.duration,n.duration);slot.notes.push(n);}
      if(!slots.length)continue;
      // A partial voice can enter later intentionally (e.g. a second piano
      // voice on beat two). Never pull it to beat one or reinterpret overlaps.
      // Only a complete bar of written values proves that extra gaps are false.
      if(isShort(m)||Math.abs(slots.reduce((sum,v)=>sum+v.duration,0)-capacity(m))>1e-6)continue;
      if(slots.at(-1).start+slots.at(-1).duration<=capacity(m)+1e-6)continue;
      if(slots.some((s,i)=>i&&s.start<slots[i-1].start+slots[i-1].duration-1e-6))continue;
      let cursor=0;for(const slot of slots){slot.corrected=cursor;cursor+=slot.duration;}
      if(slots.every(s=>Math.abs(s.corrected-s.start)<1e-6))continue;
      const mapTime=time=>{const slot=[...slots].reverse().find(s=>s.start<=time+1e-6)||slots[0];return Math.max(0,time+slot.corrected-slot.start);};
      for(const n of notes){if(n.grace){const anchor=slots.find(s=>s.start>=n.start-1e-6);n.start=anchor?anchor.corrected:mapTime(n.start);}else n.start=mapTime(n.start);}
      const staff=notes[0].staff,onlyLane=[...lanes.values()].filter(ns=>ns[0].staff===staff).length===1;
      if(onlyLane)for(const collection of [m.dynamics,m.wedges,m.clefChanges])for(const mark of collection||[])if(mark.staff===staff)mark.start=mapTime(mark.start);
      repaired++;
    }return repaired;
  }
  function makeGraceGroup(m,group){
    const first=group[0];if(!first||group.some(n=>n.staff!==first.staff||n.voice!==first.voice))return;
    const start=Math.min(...group.map(n=>n.start)),end=Math.max(...group.map(n=>n.start+metricDuration(n))),removed=end-start,ids=new Set(group.map(n=>n.id));
    const padded=Math.abs(extent(m)-capacity(m)-removed)<1e-6&&!m.notes.some(n=>!ids.has(n.id)&&!n.grace&&n.start<end-1e-6&&n.start+n.duration>start+1e-6);
    for(const n of m.notes)if(!ids.has(n.id)&&(padded||n.staff===first.staff&&n.voice===first.voice)&&n.start>=end-1e-6)n.start=Math.max(start,n.start-removed);
    if(padded)for(const collection of [m.tempos,m.dynamics,m.wedges,m.clefChanges])for(const mark of collection||[])if(mark.start>=end-1e-6)mark.start-=removed;
    for(const n of group){n.grace=true;n.start=start;n.graceChord=false;delete n.tuplet;delete n.tupletStart;delete n.tupletStop;}
  }
  function recoverGraceGroups(m){
    let recovered=0;
    // Require source beaming and cross-staff alignment. Padded groups also
    // require a three-note slur and an exact excess with no sounding overlap.
    // An overfull bar alone cannot identify grace notes.
    const groups=beamPlan(m).groups.map(g=>g.flatMap(slot=>slot.notes));
    for(const group of groups){if(group.length<2||group.length>6||group.some(n=>n.grace||n.step==='Rest'||n.duration>.25||!Number.isFinite(n.sourceX)))continue;
      const first=group[0],last=group.at(-1);if(first.beams?.[1]!=='begin'||last.beams?.[1]!=='end')continue;
      if(group.some((n,i)=>i&&(n.start<=group[i-1].start||n.sourceX<=group[i-1].sourceX)))continue;
      const lane=m.notes.filter(n=>!n.grace&&n.staff===first.staff&&n.voice===first.voice).sort((a,b)=>a.start-b.start),end=last.start+last.duration,anchor=lane.find(n=>Math.abs(n.start-end)<1e-6),after=anchor&&lane.find(n=>n.start>=anchor.start+anchor.duration-1e-6);
      if(!anchor||!after||!Number.isFinite(anchor.sourceX)||!Number.isFinite(after.sourceX)||last.sourceX>=anchor.sourceX-3)continue;
      const removed=end-first.start;if(Math.max(...lane.map(n=>n.start+n.duration))<capacity(m)+removed-1e-6)continue;
      const other=m.notes.filter(n=>!n.grace&&n.staff!==first.staff&&n.step!=='Rest');
      const aligned=(n,time)=>other.some(v=>Math.abs(v.sourceX-n.sourceX)<=3&&Math.abs(v.start-time)<1e-6);
      const padded=group.length===3&&first.slurStart&&last.slurStop&&aligned(anchor,end)&&
        !m.notes.some(n=>!n.grace&&!group.includes(n)&&n.start<end-1e-6&&n.start+n.duration>first.start+1e-6)&&
        Math.abs(extent(m)-capacity(m)-removed)<1e-6;
      if(padded){
        // The engine inserted matching forward gaps into the other voices.
        // Collapse that false time slice throughout the part, not just this hand.
        for(const n of m.notes)if(!group.includes(n)&&n.start>=end-1e-6)n.start-=removed;
        for(const n of group){n.grace=true;n.start=first.start;n.graceChord=false;}
        for(const collection of [m.tempos,m.dynamics,m.wedges])for(const mark of collection||[])if(mark.start>=end-1e-6)mark.start-=removed;
        recovered+=group.length;continue;
      }
      if(!aligned(anchor,first.start)||!aligned(after,after.start-removed))continue;
      makeGraceGroup(m,group);recovered+=group.length;
    }return recovered;
  }
  function inferShortMeasures(s){
    const ref=s.parts[0]?.measures;if(!ref?.length)return;
    const backward=m=>['backward','both'].includes(m?.repeat);
    const forward=m=>['forward','both'].includes(m?.repeat);
    const same=(a,b)=>Math.abs(a-b)<.0001;
    const partial=i=>{const first=ref[i];return first&&s.parts.every(p=>{const m=p.measures[i];return m&&m.timing!=='full'&&m.beats===first.beats&&m.beatType===first.beatType&&extent(m)>0&&extent(m)<capacity(m)-.0001&&same(extent(m),extent(first));});};
    for(let start=0;start<ref.length;start++){
      if(!partial(start)||backward(ref[start]))continue;
      // The opening pickup is valid on its own. An internal pickup must have
      // a complementary closing bar in the same section, not a distant match.
      if(start===0)for(const p of s.parts)p.measures[start].pickup=true;
      let end=start+1;
      while(end<ref.length-1&&!backward(ref[end])&&!ref[end].sectionEnd&&!forward(ref[end+1])&&!ref[end+1].sectionStart)end++;
      if(end>=ref.length||!partial(end))continue;
      if(ref.slice(start+1,end+1).some(m=>forward(m)||m.sectionStart))continue;
      const unchanged=ref.slice(start,end+1).every(m=>m.beats===ref[start].beats&&m.beatType===ref[start].beatType);
      if(!unchanged||!same(extent(ref[start])+extent(ref[end]),capacity(ref[start])))continue;
      for(const p of s.parts){p.measures[start].pickup=true;p.measures[end].short=true;}
    }
  }
  const note = (step='C',octave=3,duration=1,start=0) => ({id:uid(),step,octave,alter:0,duration,start,voice:'1',staff:'1',velocity:80,articulation:'',tie:false});
  const measure = () => ({clef:'bass',beats:4,beatType:4,fifths:0,repeat:'',pickup:false,notes:[],tempos:[]});
  const noteTypes={whole:4,half:2,quarter:1,eighth:.5,'16th':.25,'32nd':.125,'64th':.0625,'128th':.03125};
  function notation(n){
    if(noteTypes[n.type])return {base:noteTypes[n.type],dots:n.dots||0};
    for(const base of Object.values(noteTypes))for(let dots=0;dots<=3;dots++)if(Math.abs(n.duration-base*(2-2**-dots))<.000001)return {base,dots};
    for(const base of Object.values(noteTypes))if(Math.abs(n.duration-base*2/3)<.000001)return {base,dots:0};
    return {base:n.duration,dots:0};
  }
  function tuplet(n){
    if(n.grace)return null;
    if(n.tuplet?.actual>0&&n.tuplet?.normal>0)return n.tuplet;
    const {base,dots}=notation(n);
    return Math.abs(n.duration-base*(2-2**-dots)*2/3)<.000001?{actual:3,normal:2}:null;
  }
  function tupletGroups(m){
    const lanes=new Map(),groups=[];
    for(const n of m.notes.filter(n=>!n.grace).sort((a,b)=>a.start-b.start)){const key=n.voice+'/'+n.staff;if(!lanes.has(key))lanes.set(key,[]);const lane=lanes.get(key);if(!lane.length||Math.abs(lane.at(-1).start-n.start)>1e-6)lane.push(n);}
    for(const lane of lanes.values()){let group=[],target=0,end=0,ratio='';const flush=()=>{if(group.length)groups.push(group);group=[];};
      for(const n of lane){const t=tuplet(n);if(!t){flush();continue;}const key=t.actual+'/'+t.normal;
        if(group.length&&(key!==ratio||Math.abs(n.start-end)>1e-5||n.start>=target-1e-5||n.tupletStart))flush();
        if(!group.length){const {base,dots}=notation(n);target=n.tupletStart?Infinity:n.start+base*(2-2**-dots)*t.normal;ratio=key;}
        group.push(n);end=n.start+n.duration;if(n.tupletStop||end>=target-1e-5)flush();
      }flush();
    }return groups;
  }
  const beamCount=n=>n.step==='Rest'?0:Math.max(0,Math.min(5,Math.round(-Math.log2(notation(n).base))));
  // Group independent voices, respecting source beams before metrical defaults.
  function beamPlan(m){
    const lanes=new Map(),groups=[],marks=new Map();
    for(const n of m.notes){if(n.grace)continue;const key=n.voice+'/'+n.staff;if(!lanes.has(key))lanes.set(key,[]);lanes.get(key).push(n);}
    const beat=m.beatType===8&&m.beats>3&&m.beats%3===0?1.5:4/m.beatType;
    for(const notes of lanes.values()){
      const slots=[];for(const n of [...notes].sort((a,b)=>a.start-b.start)){let slot=slots.at(-1);if(!slot||Math.abs(slot.start-n.start)>.000001){slot={start:n.start,duration:n.duration,notes:[],levels:0};slots.push(slot);}slot.notes.push(n);slot.levels=Math.max(slot.levels,beamCount(n));}
      let group=[];
      const flush=()=>{if(group.length>1)groups.push(group);group=[];};
      for(const slot of slots){const n=slot.notes.find(n=>beamCount(n))||slot.notes[0],prev=group.at(-1),pn=prev?.notes.find(n=>beamCount(n));
        const source=n.beams?.[1],previous=pn?.beams?.[1];
        let join=prev&&Math.abs(prev.start+prev.duration-slot.start)<.00001&&Math.floor((prev.start+.000001)/beat)===Math.floor((slot.start+.000001)/beat);
        if(source==='continue'||source==='end'||previous==='begin'||previous==='continue')join=!!prev;
        if(source==='begin'||previous==='end')join=false;
        if(n.beamMode==='join')join=!!prev;
        if(n.beamMode==='break'||n.beamMode==='none'||pn?.beamMode==='none')join=false;
        if(prev&&Math.abs(prev.start+prev.duration-slot.start)>.00001)join=false;
        if(!slot.levels){flush();continue;}
        if(!join)flush();group.push(slot);
        if(n.beamMode==='none')flush();
      }flush();
    }
    for(const group of groups){
      group.forEach((slot,i)=>{
        const values={};for(let level=1;level<=slot.levels;level++){
          const left=i>0&&group[i-1].levels>=level,right=i<group.length-1&&group[i+1].levels>=level;
          values[level]=left&&right?'continue':left?'end':right?'begin':i===group.length-1?'backward hook':'forward hook';
          const explicit=slot.notes.find(n=>n.beams?.[level])?.beams[level];if(explicit&&level>1)values[level]=explicit;
        }
        for(const n of slot.notes)if(beamCount(n))marks.set(n.id,Object.fromEntries(Object.entries(values).filter(([level])=>Number(level)<=beamCount(n))));
      });
    }
    return {groups,marks};
  }
  function resetBeams(m){for(const n of m.notes){delete n.beams;delete n.stem;}}
  function demo() {
    const phrases = [['C','E','G','E','D','F','A','G'],['E','D','C','G'],['A','G','F','E','D','E'],['G','C']];
    return {version:1,title:'Practice melody',tempo:100,parts:[{id:'P1',name:'Cello',measures:phrases.map((p,i)=>{
      const m=measure(); let t=0;
      m.notes=p.map((s,j)=>{const d=i===0?.5:i===2?(j<4?.5:1):i===3?2:1; const n=note(s,s==='C'&&i===3&&j===1?4:3,d,t);t+=d;n.articulation=j===0?'accent':'';return n;});return m;
    })}],warnings:[]};
  }
  function validate(s) {
    if(!s || s.version!==1 || !Array.isArray(s.parts) || !s.parts.length || s.parts.length>512) throw Error('This is not a supported Score project (maximum 512 parts).');
    if(!Number.isFinite(s.tempo)||s.tempo<20||s.tempo>300) throw Error('Tempo must be between 20 and 300 BPM.');
    for(const p of s.parts)if(p&&p.transpose!==undefined&&!(Number.isInteger(p.transpose)&&Math.abs(p.transpose)<=48))delete p.transpose;
    s.title=String(s.title||'Untitled score').slice(0,200); s.warnings=Array.isArray(s.warnings)?s.warnings.map(String):[];
    let total=0; const ids=new Set();
    for(const p of s.parts){p.name=String(p.name||'Part').slice(0,100);if(p.wave&&!waves.includes(p.wave))delete p.wave;if(!Array.isArray(p.measures)||!p.measures.length||p.measures.length>10000)throw Error('Invalid measure list.');
      if(p.staves!==undefined&&(!Number.isInteger(p.staves)||p.staves<1||p.staves>16))throw Error('Unsupported number of staves.');
      for(const m of p.measures){
        if(!['treble','bass','alto','tenor'].includes(m.clef)||!Number.isInteger(m.beats)||m.beats<1||m.beats>32||![1,2,4,8,16,32].includes(m.beatType))throw Error('Unsupported clef or meter.');
        if(!Array.isArray(m.notes))throw Error('Invalid notes.');
        if(m.clefChanges!==undefined&&(!Array.isArray(m.clefChanges)||m.clefChanges.some(c=>!Number.isFinite(c.start)||c.start<0||!/^([1-9]|1[0-6])$/.test(c.staff)||!['treble','bass','alto','tenor'].includes(c.clef))))throw Error('Invalid mid-measure clef change.');
        if(m.staffClefs&&Object.entries(m.staffClefs).some(([staff,clef])=>!/^([1-9]|1[0-6])$/.test(staff)||!['treble','bass','alto','tenor'].includes(clef)))throw Error('Unsupported staff clef.');
        if(!['auto','short','full','free'].includes(m.timing))delete m.timing;
        m.dynamics=Array.isArray(m.dynamics)?m.dynamics.filter(d=>Number.isFinite(d.start)&&d.start>=0&&Number.isFinite(d.velocity)):[];
        m.wedges=Array.isArray(m.wedges)?m.wedges.filter(w=>Number.isFinite(w.start)&&w.start>=0&&['crescendo','diminuendo','stop','continue'].includes(w.type)):[];
        if(!Number.isInteger(m.fifths)||Math.abs(m.fifths)>7)m.fifths=0;
        m.tempos=Array.isArray(m.tempos)?m.tempos:[];
        if(m.tempos.some(t=>!Number.isFinite(t.start)||t.start<0||!Number.isFinite(t.bpm)||t.bpm<20||t.bpm>300))throw Error('Invalid tempo change.');
        if(!['','forward','backward','both'].includes(m.repeat))m.repeat='';
        for(const n of m.notes){if(++total>250000)throw Error('Score exceeds the 250,000-note editing limit.');
          if(!(n.step in steps)&&n.step!=='Rest')throw Error('Invalid pitch.');
          if(!Number.isInteger(n.octave)||n.octave<0||n.octave>8||!Number.isInteger(n.alter*2)||Math.abs(n.alter)>2||!Number.isFinite(n.start)||n.start<0||n.start>1024||!Number.isFinite(n.duration)||n.duration<=0||n.duration>128)throw Error('Invalid pitch or rhythm values.');
          if(!n.id||ids.has(n.id))n.id=uid();ids.add(n.id);n.voice=String(n.voice||'1');n.staff=String(n.staff||'1');n.velocity=Math.max(1,Math.min(127,Number(n.velocity)||80));n.tie=!!n.tie;
          if(!noteTypes[n.type])delete n.type;n.dots=Number.isInteger(n.dots)?Math.max(0,Math.min(3,n.dots)):0;
          if(n.beams)n.beams=Object.fromEntries(Object.entries(n.beams).filter(([k,v])=>Number(k)>=1&&Number(k)<=5&&['begin','continue','end','forward hook','backward hook'].includes(v)));
        }
      }
      if(staffIds(p).length>1&&p.measures.some(m=>!m.staffClefs)){
        const warning='This older project did not preserve individual staff clefs. Reopen the saved original import to recover them, or select a note on each staff and correct its clef.';
        if(!s.warnings.includes(warning))s.warnings.push(warning);
      }
    }
    // Microphone takes kept with the score; the audio itself lives in browser storage (data is only present in saved project files).
    s.recordings=Array.isArray(s.recordings)?s.recordings.filter(r=>r&&/^[\w-]{1,64}$/.test(r.id)&&Number.isInteger(r.bar)&&r.bar>=0&&Number.isFinite(r.lead)&&Number.isFinite(r.duration)&&r.duration>0).slice(0,64).map(r=>({id:r.id,name:String(r.name||'Recording').slice(0,100),bar:r.bar,lead:r.lead,duration:r.duration,muted:!!r.muted,volume:Number.isFinite(r.volume)?Math.max(0,Math.min(2,r.volume)):1,...(typeof r.data==='string'&&r.data.startsWith('data:audio/')?{data:r.data}:{})})):[];
    if(!s.recordings.length)delete s.recordings;
    inferShortMeasures(s);return s;
  }
  function parseXML(xml) {
    const doc=new DOMParser().parseFromString(xml,'application/xml');
    if(doc.querySelector('parsererror')||doc.documentElement.localName!=='score-partwise')throw Error('Expected a valid partwise MusicXML score.');
    const txt=(el,q,f='')=>el.querySelector(q)?.textContent?.trim()||f;
    const num=(el,q,f=0)=>Number(txt(el,q,String(f)));
    const warnings=new Set();
    for(const warning of doc.querySelectorAll('miscellaneous-field[name="recognition-warning"]'))warnings.add(warning.textContent.trim());
    const s={version:1,title:txt(doc,'movement-title',txt(doc,'work-title','Imported score')),composer:txt(doc,'creator[type="composer"]'),tempo:100,parts:[],warnings:[]};
    let firstTempo=true;
    const definitions=new Map([...doc.querySelectorAll('score-part')].map(p=>[p.id,p]));
    const metadata=new Map([...doc.querySelectorAll('miscellaneous-field')].map(e=>[e.getAttribute('name'),e.textContent]));
    const xmlParts=[...doc.documentElement.children].filter(e=>e.localName==='part'),sharedMeters=new Map();
    const readMeter=time=>{if(!time)return null;const symbol=time.getAttribute('symbol');
      if(!time.querySelector('beats'))return symbol==='common'?{beats:4,beatType:4}:symbol==='cut'?{beats:2,beatType:2}:null;
      return {beats:txt(time,'beats').split('+').reduce((a,v)=>a+Number(v),0),beatType:num(time,'beat-type')};};
    for(const pe of xmlParts)[...pe.children].filter(e=>e.localName==='measure').forEach((me,i)=>{const meter=readMeter(me.querySelector('attributes > time'));if(meter&&!sharedMeters.has(i))sharedMeters.set(i,meter);});
    s.meterUncertain=!sharedMeters.has(0)||metadata.get('score-studio-meter-unconfirmed')==='true';
    if(s.meterUncertain)warnings.add('No opening time signature was recognized. 4/4 is a placeholder; select the correct time signature and use Apply meter to movement.');
    for(const pe of xmlParts){
      const def=definitions.get(pe.id);
      const p={id:pe.id,name:def?txt(def,'part-name','Part'):'Part',measures:[]};
      const savedTone=metadata.get('score-studio-tone:'+pe.id);
      if(waves.includes(savedTone))p.wave=savedTone;
      let divisions=1,clef='treble',staffClefs={'1':'treble'},beats=4,beatType=4,fifths=0,velocity=80,transpose=0;
      const hasOwnMeter=!!pe.querySelector('attributes > time');
      for(const me of [...pe.children].filter(e=>e.localName==='measure')){
        const shared=sharedMeters.get(p.measures.length);if(shared&&(!hasOwnMeter||p.measures.length===0))({beats,beatType}=shared);
        let cursor=0,lastStart=0;const m={...measure(),clef,staffClefs:{...staffClefs},beats,beatType,fifths,pickup:me.getAttribute('implicit')==='yes'&&p.measures.length===0,short:me.getAttribute('implicit')==='yes'&&p.measures.length>0,dynamics:[],wedges:[]};
        const lengthOverride=metadata.get('score-studio-length:'+pe.id+':'+p.measures.length);if(['short','full','free'].includes(lengthOverride))m.timing=lengthOverride;
        for(const el of me.children){
          if(el.localName==='attributes'){
            const nextDivisions=num(el,'divisions',divisions);
            if(!Number.isFinite(nextDivisions)||nextDivisions<=0){
              // Some OMR exports write zero divisions for pages on which no
              // notes survived recognition. No timed content means there is
              // nothing to rescale; retain the prior valid unit until reset.
              const measures=[...pe.children].filter(v=>v.localName==='measure'),start=measures.indexOf(me);let end=start+1;
              while(end<measures.length&&!measures[end].querySelector('attributes > divisions'))end++;
              const section=measures.slice(start,end),timed=section.some(bar=>[...bar.querySelectorAll('note')].some(n=>!n.querySelector('grace'))||[...bar.querySelectorAll('backup,forward,offset')].some(v=>Number(v.localName==='offset'?v.textContent:v.querySelector('duration')?.textContent)!==0));
              if(timed)throw Error(`Invalid MusicXML divisions in part ${pe.id}, measure ${me.getAttribute('number')||start+1}. This section contains timed content, so its timing cannot safely be guessed.`);
              warnings.add(`Recognition exported an invalid timing scale for empty measures ${start+1}–${end} (source ${me.getAttribute('number')||start+1}–${section.at(-1).getAttribute('number')||end}). Kept the previous timing scale so the score can open. These measures contain no recognized regular notes; compare them with the PDF.`);
            }else divisions=nextDivisions;
            const meter=readMeter(el.querySelector('time'));if(meter)({beats,beatType}=meter);
            fifths=num(el,'key > fifths',fifths);
            p.staves=Math.max(p.staves||1,num(el,'staves',1));
            for(const ce of [...el.children].filter(e=>e.localName==='clef')){const sign=txt(ce,'sign'),line=num(ce,'line',2),staff=ce.getAttribute('number')||'1';staffClefs[staff]=sign==='F'?'bass':sign==='C'?(line===4?'tenor':'alto'):'treble';if(cursor>1e-6){m.clefChanges||=[];m.clefChanges.push({start:cursor,staff,clef:staffClefs[staff]});}else{m.staffClefs[staff]=staffClefs[staff];if(staff==='1')m.clef=staffClefs[staff];}if(!['G','F','C'].includes(sign))warnings.add('Unsupported clefs are displayed as treble.');if(num(ce,'clef-octave-change'))warnings.add('Octave-transposing clefs need manual pitch review.');}
            clef=staffClefs['1'];
            if(el.querySelector('transpose')){transpose=num(el,'transpose > chromatic')+12*num(el,'transpose > octave-change');if(transpose&&p.transpose===undefined)p.transpose=transpose;else if(transpose!==(p.transpose||0))warnings.add('A part changes transposition mid-score; playback uses its first transposition.');}
            Object.assign(m,{beats,beatType,fifths});
          }else if(el.localName==='backup')cursor-=num(el,'duration')/divisions;
          else if(el.localName==='forward')cursor+=num(el,'duration')/divisions;
          else if(el.localName==='direction'){
            for(const words of el.querySelectorAll('words')){const text=words.textContent.trim();if(text){m.words||=[];m.words.push({text,start:Math.max(0,cursor+num(el,'offset')/divisions),staff:txt(el,'staff','')});}}
            const sound=el.querySelector('sound'),dyn=el.querySelector('dynamics')?.firstElementChild?.localName;
            if(dyn)velocity=dynamicLevels[dyn]||velocity;
            if(sound?.hasAttribute('dynamics'))velocity=Math.max(1,Math.min(127,Number(sound.getAttribute('dynamics'))*1.27));
            const directionStart=Math.max(0,cursor+num(el,'offset')/divisions),staff=txt(el,'staff','');
            if(dyn==='fp')m.dynamics.push({start:directionStart,velocity:48,label:'',staff});
            if(dyn||sound?.hasAttribute('dynamics'))m.dynamics.push({start:directionStart,velocity,label:dyn||'',staff,transient:['sf','sfz','sffz','fz','rfz','fp'].includes(dyn)});
            let bpm=Number(sound?.getAttribute('tempo'));
            if(!bpm&&el.querySelector('metronome')){const unit=txt(el,'beat-unit','quarter');bpm=num(el,'per-minute')*({whole:4,half:2,quarter:1,eighth:.5,'16th':.25}[unit]||1)*(el.querySelector('beat-unit-dot')?1.5:1);}
            if(!bpm){const words=txt(el,'words'),match=words.match(/(?:♩|quarter(?:\s+note)?|q|J)\s*[=:]\s*(\d{2,3})/i);if(match){bpm=Number(match[1]);if(/J\s*[=:]/.test(match[0]))warnings.add('One quarter-note metronome marking was inferred from OCR text; verify its beat unit.');}}
            if(bpm){bpm=Math.max(20,Math.min(300,bpm));const tempo={start:Math.max(0,cursor+num(el,'offset')/divisions),bpm};if(el.querySelector('metronome'))Object.assign(tempo,{unit:txt(el,'beat-unit','quarter'),dots:el.querySelector('beat-unit-dot')?1:0,value:num(el,'per-minute',bpm)});m.tempos.push(tempo);if(firstTempo){s.tempo=bpm;s.tempoMark={...tempo};firstTempo=false;}}
            for(const w of el.querySelectorAll('wedge'))m.wedges.push({start:directionStart,type:w.getAttribute('type'),number:w.getAttribute('number')||'1',staff});
            if(sound && ['dacapo','dalsegno','tocoda','fine'].some(a=>sound.hasAttribute(a)))warnings.add('D.C., D.S., coda and fine are not expanded; arrange these measures manually.');
          }else if(el.localName==='note'){
            const grace=el.querySelector('grace'),chord=!!el.querySelector('chord'),duration=grace?(noteTypes[txt(el,'type')]||.5):num(el,'duration')/divisions;
            if(duration<=0){warnings.add('Notes without a positive duration were skipped.');continue;}
            const n=note(el.querySelector('rest')?'Rest':txt(el,'pitch > step','C'),num(el,'pitch > octave',4),duration,Math.max(0,chord?lastStart:cursor));
            n.alter=num(el,'pitch > alter');if(!el.querySelector('pitch > alter')&&QUARTER_ACCIDENTALS[txt(el,'accidental')]!==undefined)n.alter=QUARTER_ACCIDENTALS[txt(el,'accidental')];n.alter=Math.max(-2,Math.min(2,Math.round(n.alter*2)/2));n.voice=txt(el,'voice','1');n.staff=txt(el,'staff','1');n.velocity=velocity;
            if(el.hasAttribute('default-x'))n.sourceX=Number(el.getAttribute('default-x'));
            if(el.hasAttribute('dynamics'))n.explicitVelocity=Math.max(1,Math.min(127,Number(el.getAttribute('dynamics'))*1.27));
            n.type=txt(el,'type');n.dots=[...el.children].filter(e=>e.localName==='dot').length;n.stem=txt(el,'stem');
            if(grace){n.grace=true;n.graceSlash=grace.getAttribute('slash')==='yes';n.graceChord=chord;}
            if(el.querySelector('trill-mark')){n.trill=true;const accidental=txt(el,'ornaments > accidental-mark');if(['flat','natural','sharp','double-sharp','flat-flat'].includes(accidental))n.trillAlter=({'flat':-1,natural:0,sharp:1,'double-sharp':2,'flat-flat':-2})[accidental];}
            const actual=num(el,'time-modification > actual-notes'),normal=num(el,'time-modification > normal-notes');if(actual>0&&normal>0)n.tuplet={actual,normal};
            n.tupletPlacement=el.querySelector('tuplet[type="start"]')?.getAttribute('placement')||'above';n.tupletStart=!!el.querySelector('tuplet[type="start"]');n.tupletStop=!!el.querySelector('tuplet[type="stop"]');
            n.beams=Object.fromEntries([...el.children].filter(e=>e.localName==='beam').map(e=>[e.getAttribute('number')||'1',e.textContent.trim()]));
            n.articulation=el.querySelector('accent')?'accent':el.querySelector('staccato')?'staccato':el.querySelector('tenuto')?'tenuto':'';
            n.fermata=!!el.querySelector('fermata');n.fingerings=[...el.querySelectorAll('technical > fingering')].map(f=>({text:f.textContent.trim(),placement:f.getAttribute('placement')||'above'}));
            n.tie=!!el.querySelector('tie[type="start"], tied[type="start"], tied[type="continue"]');
            n.tieStop=!!el.querySelector('tie[type="stop"], tied[type="stop"], tied[type="continue"]');
            n.slurStart=!!el.querySelector('slur[type="start"]');n.slurStop=!!el.querySelector('slur[type="stop"]');
            if(el.querySelector('unpitched')){n.step='Rest';warnings.add('Unpitched percussion is imported as rests.');}
            if([...el.querySelectorAll('ornaments > *')].some(o=>!['trill-mark','accidental-mark'].includes(o.localName)))warnings.add('Ornaments other than trills need manual timing or note edits.');
            m.notes.push(n);if(!chord){lastStart=cursor;cursor+=metricDuration(n);}
          }else if(el.localName==='barline'){
            if(['light-light','light-heavy','heavy-light','heavy-heavy'].includes(txt(el,'bar-style')))m[el.getAttribute('location')==='left'?'sectionStart':'sectionEnd']=true;
            const r=el.querySelector('repeat')?.getAttribute('direction');if(r)m.repeat=m.repeat&&m.repeat!==r?'both':r;
            if(el.querySelector('ending'))warnings.add('Alternate endings are not expanded; edit repeated sections manually.');
            const times=Number(el.querySelector('repeat')?.getAttribute('times')||2);if(times!==2)warnings.add('Repeat counts other than two are played twice; expand these manually.');
          }
        }
        const recovered=recoverGraceGroups(m);if(recovered)warnings.add('Beamed grace groups recovered using alignment with the other staff. Compare these ornaments with the original scan.');
        if(repairVoiceTiming(m))warnings.add('Closed timing gaps in overfull voices whose notes already fill the bar.');
        p.measures.push(m);
      }
      // Some recognition exports retain only the receiving end of a tie.
      // Recover only an unambiguous, adjacent note of the same sounding pitch.
      let offset=0;const prior=new Map();
      for(const bar of p.measures){for(const n of [...bar.notes].sort((a,b)=>a.start-b.start)){
        if(n.grace||n.step==='Rest')continue;
        const beat=offset+n.start;
        if(n.tieStop){const bucket=Math.round(beat*1e4),pitch=midi(n);let matches=[bucket-1,bucket,bucket+1].flatMap(b=>prior.get(pitch+'/'+n.staff+'/'+b)||[]).filter(e=>Math.abs(e.end-beat)<1e-6);
          const same=matches.filter(e=>e.n.voice===n.voice);if(same.length)matches=same;
          if(matches.length===1)matches[0].n.tie=true;
        }
        const end=beat+n.duration,key=midi(n)+'/'+n.staff+'/'+Math.round(end*1e4);if(!prior.has(key))prior.set(key,[]);prior.get(key).push({n,end});
      }offset+=span(bar);}s.parts.push(p);
    }
    if(firstTempo)warnings.add('No metronome mark found; playback uses ♩ = 100. Change the tempo in the library.');
    // Recognition engines add parts that never play (an ossia or cadenza system read as extra staves).
    // Drop parts without a single pitched note from recognised scores; a score written here keeps its empty parts.
    const recognised=/audiveris/i.test(txt(doc,'encoding > software'))||doc.querySelector('miscellaneous-field[name="recognition-warning"]');
    if(recognised&&s.parts.length>1){const playing=s.parts.filter(p=>p.measures.some(m=>m.notes.some(n=>n.step!=='Rest'&&!n.grace)));if(playing.length&&playing.length<s.parts.length){warnings.add(`Removed ${s.parts.length-playing.length} empty part${s.parts.length-playing.length>1?'s':''} the recognition engine added.`);s.parts=playing;}}
    s.warnings=[...warnings];validate(s);applyImportedDynamics(s);return s;
  }
  function applyImportedDynamics(s,preserve=false){
    // Indexed per staff: identical results to a scan of every marking per note,
    // but large orchestral imports no longer take time quadratic in note count.
    const E=.000001;
    const lastAtOrBefore=(list,beat)=>{let lo=0,hi=list.length;while(lo<hi){const mid=(lo+hi)>>1;if(list[mid].beat<=beat)lo=mid+1;else hi=mid;}return lo-1;};
    const firstAfter=(list,beat)=>{let lo=0,hi=list.length;while(lo<hi){const mid=(lo+hi)>>1;if(list[mid].beat>beat)hi=mid;else lo=mid+1;}return lo;};
    for(const p of s.parts){let offset=0;const changes=[],wedges=[],notes=[];
      for(const m of p.measures){for(const d of m.dynamics||[])changes.push({...d,beat:offset+d.start});for(const w of m.wedges||[])wedges.push({...w,beat:offset+w.start});for(const n of m.notes)notes.push({n,beat:offset+n.start});offset+=span(m);}
      changes.sort((a,b)=>a.beat-b.beat);wedges.sort((a,b)=>a.beat-b.beat);
      const matches=(mark,staff)=>!mark.staff||mark.staff===staff;
      const active=new Map(),ramps=[];
      for(const w of wedges){const key=w.staff+'/'+w.number;if(['crescendo','diminuendo'].includes(w.type))active.set(key,w);else if(w.type==='stop'&&active.has(key)){const a=active.get(key);if(w.beat>a.beat)ramps.push({a,end:w.beat});active.delete(key);}}
      if(active.size&&!s.warnings.includes('Unclosed dynamic hairpins need manual velocity review.'))s.warnings.push('Unclosed dynamic hairpins need manual velocity review.');
      const byStaff=new Map();
      const context=staff=>{let c=byStaff.get(staff);if(c)return c;
        const steady=changes.filter(d=>!d.transient&&matches(d,staff)),accents=changes.filter(d=>d.transient&&matches(d,staff));
        const level=(beat,fallback=80)=>{const i=lastAtOrBefore(steady,beat+E);return (i>=0&&steady[i].velocity)||fallback;};
        const plans=[];
        for(const ramp of ramps){const {a}=ramp;if(!matches(a,staff))continue;
          let next=steady[firstAfter(steady,a.beat+E)];if(next&&!(next.beat<=ramp.end+E))next=undefined;
          const end=next?.beat??ramp.end,startValue=level(a.beat),target=next?.velocity??Math.max(1,Math.min(127,startValue+(a.type==='crescendo'?24:-24)));
          const stop=steady[firstAfter(steady,a.beat)];
          plans.push({from:a.beat,end,startValue,target,next:!!next,stop:stop?stop.beat:Infinity});
        }
        c={level,plans,accents};byStaff.set(staff,c);return c;};
      for(const {n,beat} of notes){const {level,plans,accents}=context(n.staff);let value=level(beat,preserve?n.velocity:80);
        for(const r of plans){if(beat<r.from)continue;
          if(beat<r.end)value=r.startValue+(r.target-r.startValue)*(beat-r.from)/(r.end-r.from);
          else if(!r.next&&!(r.stop<=beat))value=r.target;
        }
        let attack;if(accents.length){const i=lastAtOrBefore(accents,beat+E);for(let j=i;j>=0&&accents[j].beat>beat-E;j--)if(Math.abs(accents[j].beat-beat)<E){attack=accents[j];break;}}
        n.velocity=Number.isFinite(n.explicitVelocity)?n.explicitVelocity:attack?.velocity??value;delete n.explicitVelocity;
      }
    }
  }
  function timeline(score,solo=null) {
    score=structuredClone(score);applyImportedDynamics(score,true);
    const ref=score.parts[0].measures,order=[];let repeatStart=0;const repeated=new Set();
    const length=Math.max(...score.parts.map(p=>p.measures.length));
    for(let i=0;i<length;i++){
      const m=ref[i];if(m?.repeat==='forward'||m?.repeat==='both')repeatStart=i;
      order.push(i);if(m?.repeat==='backward'||m?.repeat==='both'){if(!repeated.has(i)){repeated.add(i);i=repeatStart-1;}else repeatStart=i+1;}
    }
    const events=[],marks=[],tempos=[],expressions=[],holds=[];let offset=0;
    for(const mi of order){let length=0;score.parts.forEach((p,pi)=>{const m=p.measures[mi];if(!m)return;length=Math.max(length,span(m));if(solo===null||solo===pi)for(const n of m.notes)events.push({...n,wave:p.wave,part:pi,measure:mi,beat:offset+n.start,sounding:p.transpose||0});});
      for(const p of score.parts){const bar=p.measures[mi];if(!bar)continue;for(const n of bar.notes)if(n.fermata&&!n.grace)holds.push({start:offset+n.start,end:offset+n.start+n.duration});for(const w of bar.words||[]){const kind=/\b(rit(?:ardando)?\.?|rall(?:entando)?\.?)\b/i.test(w.text)?'rit':/\baccel(?:erando)?\b/i.test(w.text)?'accel':/\ba tempo\b|\btempo primo\b/i.test(w.text)?'reset':null;if(kind)expressions.push({beat:offset+w.start,end:offset+length,kind});}}
      const m=ref[mi];if(m){for(const t of m.tempos)tempos.push({beat:offset+t.start,bpm:t.bpm});marks.push({beat:offset,measure:mi,beats:m.beats,beatType:m.beatType,length});}offset+=length;
    }
    // Imported tempo changes scale proportionally when the main tempo is edited.
    const original=tempos[0]?.bpm||score.tempo,scale=score.tempo/original;
    let changes=[{beat:0,bpm:score.tempo},...tempos.map(t=>({...t,bpm:t.bpm*scale}))].sort((a,b)=>a.beat-b.beat);
    if(expressions.length||holds.length){
      // Interpret unquantified expression marks conservatively: 30% tempo ramp
      // through the remainder of the bar; a fermata doubles its written span.
      const controls=[...changes.map(t=>({...t,kind:'tempo'})),...expressions].sort((a,b)=>a.beat-b.beat),points=new Set([0,offset,...controls.map(t=>t.beat),...holds.flatMap(h=>[h.start,h.end])]);
      for(const e of expressions)for(let b=e.beat;b<e.end;b+=.125)points.add(b);for(const e of expressions)points.add(e.end);
      let bpm=score.tempo,ramp=null,ci=0;const expanded=[];
      const at=b=>ramp?ramp.from+(ramp.to-ramp.from)*Math.min(1,Math.max(0,(b-ramp.start)/(ramp.end-ramp.start))):bpm;
      for(const beat of [...points].sort((a,b)=>a-b)){while(ci<controls.length&&controls[ci].beat<=beat+1e-8){const c=controls[ci++];bpm=at(c.beat);ramp=null;if(c.kind==='tempo')bpm=c.bpm;else if(c.kind==='reset')bpm=score.tempo;else if(c.end>c.beat)ramp={start:c.beat,end:c.end,from:bpm,to:Math.max(20,Math.min(300,bpm*(c.kind==='rit'?.7:1.3)))};}const held=holds.some(h=>beat>=h.start&&beat<h.end);expanded.push({beat,bpm:at(beat)/(held?2:1)});}
      changes=expanded;
    }
    function seconds(beat){let time=0,pos=0,bpm=score.tempo;for(const t of changes){if(t.beat>beat)break;time+=(t.beat-pos)*60/bpm;pos=t.beat;bpm=t.bpm;}return time+(beat-pos)*60/bpm;}
    function beatAt(time){let elapsed=0,pos=0,bpm=score.tempo;for(const t of changes){const duration=(t.beat-pos)*60/bpm;if(elapsed+duration>time)return pos+(time-elapsed)*bpm/60;elapsed+=duration;pos=t.beat;bpm=t.bpm;}return pos+(time-elapsed)*bpm/60;}
    events.sort((a,b)=>a.beat-b.beat);
    const played=[],ties=new Map();
    for(const n of events){if(n.step==='Rest'||n.grace)continue;const key=`${n.part}/${n.voice}/${n.staff}/${midi(n)}`;let prev=ties.get(key);
      if((!prev||Math.abs(prev.endBeat-n.beat)>=.0001)&&n.tieStop){const matches=[...new Set(ties.values())].filter(e=>e.part===n.part&&e.staff===n.staff&&midi(e)===midi(n)&&Math.abs(e.endBeat-n.beat)<.0001);if(matches.length===1)prev=matches[0];}
      if(prev&&Math.abs(prev.endBeat-n.beat)<.0001){prev.endBeat=n.beat+n.duration;prev.ids.push(n.id);for(const [k,v] of ties)if(v===prev)ties.delete(k);if(n.tie)ties.set(key,prev);}
      else{const e={...n,endBeat:n.beat+n.duration,ids:[n.id]};played.push(e);if(n.tie)ties.set(key,e);else ties.delete(key);}
    }
    let sounding=played.map(n=>({...n,time:seconds(n.beat),seconds:seconds(n.endBeat)-seconds(n.beat)}));
    const graceGroups=new Map();for(const n of events)if(n.grace&&n.step!=='Rest'){const key=`${n.part}/${n.voice}/${n.staff}/${n.beat}`;if(!graceGroups.has(key))graceGroups.set(key,[]);graceGroups.get(key).push(n);}
    for(const group of graceGroups.values()){
      const first=group[0],anchor=sounding.find(n=>n.part===first.part&&n.voice===first.voice&&n.staff===first.staff&&n.beat>=first.beat-1e-6);if(!anchor)continue;
      const slots=[];for(const n of group){if(!n.graceChord||!slots.length)slots.push([]);slots.at(-1).push(n);}
      const budget=Math.min(.06*slots.length,anchor.seconds*.3),start=anchor.time;
      for(const n of sounding)if(n.part===first.part&&n.voice===first.voice&&n.staff===first.staff&&Math.abs(n.time-start)<1e-6){n.time+=budget;n.seconds=Math.max(.001,n.seconds-budget);}
      slots.forEach((slot,i)=>slot.forEach(n=>sounding.push({...n,time:start+i*budget/slots.length,seconds:budget/slots.length,ids:[n.id],articulation:''})));
    }
    sounding=sounding.flatMap(n=>{if(!n.trill||n.grace)return [n];const m=score.parts[n.part].measures[n.measure],index='CDEFGAB'.indexOf(n.step),step='CDEFGAB'[(index+1)%7],octave=n.octave+(index===6?1:0),order=m.fifths>0?'FCGDAEB':'BEADGCF';
      let alter=order.slice(0,Math.abs(m.fifths)).includes(step)?Math.sign(m.fifths):0;
      const prior=m.notes.filter(v=>!v.grace&&v.staff===n.staff&&v.step===step&&v.octave===octave&&v.start<=n.start).sort((a,b)=>a.start-b.start).at(-1);if(prior)alter=prior.alter;if(Number.isInteger(n.trillAlter))alter=n.trillAlter;
      const count=Math.max(2,Math.round(n.seconds/.09));return Array.from({length:count},(_,i)=>({...n,...(i%2?{step,octave,alter}:{}),time:n.time+i*n.seconds/count,seconds:n.seconds/count,articulation:''}));
    }).sort((a,b)=>a.time-b.time);
    return {events:sounding,highlights:[...events.filter(n=>!n.grace).map(n=>({id:n.id,part:n.part,measure:n.measure,time:seconds(n.beat),end:seconds(n.beat+n.duration)})),...sounding.filter(n=>n.grace).map(n=>({id:n.id,part:n.part,measure:n.measure,time:n.time,end:n.time+n.seconds}))],marks:marks.map(m=>({...m,time:seconds(m.beat)})),clicks:marks.flatMap(m=>Array.from({length:Math.ceil(m.length/(4/m.beatType))},(_,i)=>({time:seconds(m.beat+i*4/m.beatType),strong:i===0}))),duration:seconds(offset),beatAt};
  }
  const escape = v => String(v).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
  // Written-to-sounding interval as MusicXML <transpose> (B-flat clarinet: -2 -> diatonic -1, chromatic -2).
  function transposeXML(semitones){const sign=Math.sign(semitones),octaves=Math.floor(Math.abs(semitones)/12),rest=Math.abs(semitones)%12;
    return `<transpose><diatonic>${sign*(Math.round(rest*7/12)+7*octaves)}</diatonic><chromatic>${sign*rest}</chromatic>${octaves?`<octave-change>${sign*octaves}</octave-change>`:''}</transpose>`;}
  function exportXML(s){
    s=structuredClone(s);applyImportedDynamics(s,true);
    const divisions=10080;
    const partStaves=s.parts.map(staffIds);
    const parts=s.parts.map((p,pi)=>`<score-part id="P${pi+1}"><part-name>${escape(p.name)}</part-name></score-part>`).join('');
    const bodies=s.parts.map((p,pi)=>`<part id="P${pi+1}">${p.measures.map((m,mi)=>{
      const staves=partStaves[pi],clefs=staves.map(staff=>{const c=staffClef(m,staff);return `<clef number="${escape(staff)}"><sign>${{bass:'F',treble:'G',alto:'C',tenor:'C'}[c]}</sign><line>${{bass:4,treble:2,alto:3,tenor:4}[c]}</line></clef>`;}).join('');
      let body=`<attributes><divisions>${divisions}</divisions><key><fifths>${m.fifths}</fifths></key><time><beats>${m.beats}</beats><beat-type>${m.beatType}</beat-type></time>${staves.length>1?`<staves>${Math.max(...staves.map(Number))}</staves>`:''}${clefs}${mi===0&&p.transpose?transposeXML(p.transpose):''}</attributes>`;
      const original=s.parts[0].measures.flatMap(m=>m.tempos)[0]?.bpm||s.tempo;
      const tempos=m.tempos.length?m.tempos:mi===0?[{start:0,bpm:original}]:[];
      for(const t of tempos)body+=`<direction>${t.unit?`<direction-type><metronome><beat-unit>${escape(t.unit)}</beat-unit>${t.dots?'<beat-unit-dot/>':''}<per-minute>${t.value*s.tempo/original}</per-minute></metronome></direction-type>`:''}<offset>${Math.round(t.start*divisions)}</offset><sound tempo="${t.bpm*s.tempo/original}"/></direction>`;
      for(const d of m.dynamics||[])if(Object.hasOwn(dynamicLevels,d.label))body+=`<direction><direction-type><dynamics><${d.label}/></dynamics></direction-type><offset>${Math.round(d.start*divisions)}</offset>${d.staff?`<staff>${escape(d.staff)}</staff>`:''}</direction>`;
      for(const w of m.words||[])body+=`<direction><direction-type><words>${escape(w.text)}</words></direction-type><offset>${Math.round(w.start*divisions)}</offset>${w.staff?`<staff>${escape(w.staff)}</staff>`:''}</direction>`;
      for(const w of m.wedges||[])if(['crescendo','diminuendo','stop'].includes(w.type))body+=`<direction><direction-type><wedge type="${w.type}" number="${escape(w.number||'1')}"/></direction-type><offset>${Math.round(w.start*divisions)}</offset>${w.staff?`<staff>${escape(w.staff)}</staff>`:''}</direction>`;
      if(m.repeat==='forward'||m.repeat==='both')body+='<barline location="left"><repeat direction="forward"/></barline>';
      else if(m.sectionStart)body+='<barline location="left"><bar-style>light-light</bar-style></barline>';
      let cursor=0;
      const clefQueue=[...(m.clefChanges||[])].sort((a,b)=>a.start-b.start);
        const emitClef=c=>{const delta=c.start-cursor;if(Math.abs(delta)>1e-6)body+=`<${delta>0?'forward':'backup'}><duration>${Math.round(Math.abs(delta)*divisions)}</duration></${delta>0?'forward':'backup'}>`;body+=`<attributes><clef number="${escape(c.staff)}"><sign>${{bass:'F',treble:'G',alto:'C',tenor:'C'}[c.clef]}</sign><line>${{bass:4,treble:2,alto:3,tenor:4}[c.clef]}</line></clef></attributes>`;cursor=c.start;};
        const sorted=[...m.notes].sort((a,b)=>a.start-b.start||Number(!!b.grace)-Number(!!a.grace)),beamMarks=beamPlan(m).marks,tupletMarks=new Map();
      for(const group of tupletGroups(m)){tupletMarks.set(group[0].id,`<tuplet type="start" number="1" placement="${group[0].tupletPlacement==='below'?'below':'above'}"/>`);const last=group.at(-1);tupletMarks.set(last.id,(tupletMarks.get(last.id)||'')+'<tuplet type="stop" number="1"/>');}
      for(const n of sorted){while(clefQueue.length&&clefQueue[0].start<=n.start+1e-6)emitClef(clefQueue.shift());const delta=n.start-cursor;if(Math.abs(delta)>.00001)body+=`<${delta>0?'forward':'backup'}><duration>${Math.round(Math.abs(delta)*divisions)}</duration></${delta>0?'forward':'backup'}>`;
        const stop=m.notes.some(other=>other!==n&&other.tie&&(other.voice===n.voice||n.tieStop)&&other.staff===n.staff&&midi(other)===midi(n)&&Math.abs(other.start+other.duration-n.start)<.0001)|| (Math.abs(n.start)<.0001&&mi>0&&p.measures[mi-1].notes.some(other=>other.tie&&(other.voice===n.voice||n.tieStop)&&other.staff===n.staff&&midi(other)===midi(n)&&Math.abs(other.start+other.duration-span(p.measures[mi-1]))<.0001));
        const pitch=n.step==='Rest'?'<rest/>':`<pitch><step>${n.step}</step><alter>${n.alter}</alter><octave>${n.octave}</octave></pitch>`;
        const {base,dots}=notation(n),type=Object.keys(noteTypes).find(k=>noteTypes[k]===base);
        const ratio=tuplet(n),written=(type?`<type>${type}</type>${'<dot/>'.repeat(dots)}`:'')+(n.step!=='Rest'&&!Number.isInteger(n.alter)?`<accidental>${ACCIDENTAL_NAME[String(n.alter)]}</accidental>`:'')+(ratio?`<time-modification><actual-notes>${ratio.actual}</actual-notes><normal-notes>${ratio.normal}</normal-notes></time-modification>`:'');
        const beams=Object.entries(beamMarks.get(n.id)||{}).map(([level,value])=>`<beam number="${level}">${value}</beam>`).join('');
        body+=`<note dynamics="${n.velocity/1.27}">${n.grace?`<grace slash="${n.graceSlash?'yes':'no'}"/>${n.graceChord?'<chord/>':''}`:''}${pitch}${n.grace?'':`<duration>${Math.round(n.duration*divisions)}</duration>`}${stop?'<tie type="stop"/>':''}${n.tie?'<tie type="start"/>':''}<voice>${escape(n.voice)}</voice>${written}<staff>${escape(n.staff||'1')}</staff>${beams}<notations>${n.fingerings?.length?`<technical>${n.fingerings.map(f=>`<fingering placement="${escape(f.placement)}">${escape(f.text)}</fingering>`).join('')}</technical>`:''}${n.fermata?'<fermata/>':''}${n.trill?`<ornaments><trill-mark/>${Number.isInteger(n.trillAlter)?`<accidental-mark>${({'-2':'flat-flat','-1':'flat',0:'natural',1:'sharp',2:'double-sharp'})[n.trillAlter]}</accidental-mark>`:''}</ornaments>`:''}${tupletMarks.get(n.id)||''}${stop?'<tied type="stop"/>':''}${n.tie?'<tied type="start"/>':''}${['accent','staccato','tenuto'].includes(n.articulation)?`<articulations><${n.articulation}/></articulations>`:''}</notations></note>`;cursor=n.start+metricDuration(n);
      }
      while(clefQueue.length)emitClef(clefQueue.shift());
        if(m.repeat==='backward'||m.repeat==='both')body+='<barline location="right"><repeat direction="backward"/></barline>';
      else if(m.sectionEnd)body+='<barline location="right"><bar-style>light-light</bar-style></barline>';
      return `<measure number="${mi+1}"${isShort(m)?' implicit="yes"':''}>${body}</measure>`;
    }).join('')}</part>`).join('');
    const tones=(s.meterUncertain?'<miscellaneous-field name="score-studio-meter-unconfirmed">true</miscellaneous-field>':'')+s.parts.map((p,i)=>(waves.includes(p.wave)?`<miscellaneous-field name="score-studio-tone:P${i+1}">${p.wave}</miscellaneous-field>`:'')+p.measures.map((m,j)=>['short','full','free'].includes(m.timing)?`<miscellaneous-field name="score-studio-length:P${i+1}:${j}">${m.timing}</miscellaneous-field>`:'').join('')).join('');
    return `<?xml version="1.0" encoding="utf-8"?><score-partwise version="4.0"><work><work-title>${escape(s.title)}</work-title></work>${tones?`<identification><miscellaneous>${tones}</miscellaneous></identification>`:''}<part-list>${parts}</part-list>${bodies}</score-partwise>`;
  }
  const api={pitchName,isFree,applyImportedDynamics,dynamicLevels,uid,midi,metricDuration,capacity,extent,span,isShort,partWave,staffIds,staffClef,voiceLabel,repairVoiceTiming,makeGraceGroup,recoverGraceGroups,tuplet,tupletGroups,note,measure,demo,validate,parseXML,timeline,exportXML,escape,notation,beamCount,beamPlan,resetBeams};root.Music=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
