/* Score creator: a setup dialog for new scores plus keyboard / on-screen piano
   note input. Uses app.js's live score, undo (checkpoint), commit, render and
   pitch preview, so every created note is ordinary editable notation. */
(function(){
  'use strict';
  const E=1e-6,STAFF_GAP=135;
  const PRESETS=[
    {id:'melody',name:'Melody / voice',parts:[{name:'Melody',clefs:['treble']}]},
    {id:'piano',name:'Piano (grand staff)',parts:[{name:'Piano',clefs:['treble','bass']}]},
    {id:'melody-piano',name:'Melody + piano',parts:[{name:'Melody',clefs:['treble']},{name:'Piano',clefs:['treble','bass']}]},
    {id:'violin',name:'Violin',parts:[{name:'Violin',clefs:['treble']}]},
    {id:'flute',name:'Flute',parts:[{name:'Flute',clefs:['treble']}]},
    {id:'guitar',name:'Guitar (written pitch)',parts:[{name:'Guitar',clefs:['treble']}]},
    {id:'viola',name:'Viola',parts:[{name:'Viola',clefs:['alto']}]},
    {id:'cello',name:'Cello',parts:[{name:'Cello',clefs:['bass']}]},
    {id:'bass',name:'Bass',parts:[{name:'Bass',clefs:['bass']}]},
    {id:'quartet',name:'String quartet',parts:[{name:'Violin I',clefs:['treble']},{name:'Violin II',clefs:['treble']},{name:'Viola',clefs:['alto']},{name:'Cello',clefs:['bass']}]},
    {id:'satb',name:'Choir (SATB, two staves per pair)',parts:[{name:'Soprano',clefs:['treble']},{name:'Alto',clefs:['treble']},{name:'Tenor',clefs:['bass']},{name:'Bass',clefs:['bass']}]},
  ];
  const KEYS=[[-7,'C♭ major / A♭ minor'],[-6,'G♭ major / E♭ minor'],[-5,'D♭ major / B♭ minor'],[-4,'A♭ major / F minor'],[-3,'E♭ major / C minor'],[-2,'B♭ major / G minor'],[-1,'F major / D minor'],[0,'C major / A minor'],[1,'G major / E minor'],[2,'D major / B minor'],[3,'A major / F♯ minor'],[4,'E major / C♯ minor'],[5,'B major / G♯ minor'],[6,'F♯ major / D♯ minor'],[7,'C♯ major / A♯ minor']];
  const METERS=['4/4','3/4','2/4','2/2','6/8','9/8','12/8','3/8','5/4','7/8'];
  // MuseScore-style number keys: 2=32nd … 7=whole.
  const DURATIONS=[{key:'7',beats:4,name:'Whole',glyph:'𝅝'},{key:'6',beats:2,name:'Half',glyph:'𝅗𝅥'},{key:'5',beats:1,name:'Quarter',glyph:'♩'},{key:'4',beats:.5,name:'Eighth',glyph:'♪'},{key:'3',beats:.25,name:'16th',glyph:'𝅘𝅥𝅯'},{key:'2',beats:.125,name:'32nd',glyph:'𝅘𝅥𝅰'}];
  const CLEF_REFERENCE={treble:71,bass:50,alto:60,tenor:57};
  const SHARP_NAMES=['C','C','D','D','E','F','F','G','G','A','A','B'],SHARP_ALTERS=[0,1,0,1,0,0,1,0,1,0,1,0];
  const FLAT_NAMES=['C','D','D','E','E','F','G','G','A','A','B','B'],FLAT_ALTERS=[0,-1,0,-1,0,0,-1,0,-1,0,-1,0];
  const STEP_SEMITONE={C:0,D:2,E:4,F:5,G:7,A:9,B:11};

  const entry={on:false,beats:1,dots:0,triplet:false,tie:false,staff:'1',voice:'1',mi:0,start:0,group:[],lastMidi:null,syncedSelection:null,keyboardBase:48};
  const $=id=>document.getElementById(id);
  const make=(tag,props={},children=[])=>{const node=Object.assign(document.createElement(tag),props);for(const c of [].concat(children))if(c!=null)node.append(c);return node;};
  const isField=t=>t.closest?.('input,select,textarea,[contenteditable="true"],dialog');

  /* ---------- model helpers ---------- */
  const lane=(m,staff=entry.staff,voice=entry.voice)=>m.notes.filter(n=>!n.grace&&(n.staff||'1')===staff&&(n.voice||'1')===voice).sort((a,b)=>a.start-b.start);
  const barLength=m=>M.isShort(m)?(M.extent(m)||M.capacity(m)):M.capacity(m);
  const keyAlter=(step,fifths)=>fifths>0?('FCGDAEB'.indexOf(step)<fifths?1:0):fifths<0?('BEADGCF'.indexOf(step)<-fifths?-1:0):0;
  const midiOf=(step,alter,octave)=>(octave+1)*12+STEP_SEMITONE[step]+alter;
  function spell(value,fifths){const pc=((value%12)+12)%12,flats=fifths<0;return {step:(flats?FLAT_NAMES:SHARP_NAMES)[pc],alter:(flats?FLAT_ALTERS:SHARP_ALTERS)[pc],octave:Math.floor(value/12)-1};}
  function entryDuration(){return entry.beats*(2-2**-entry.dots)*(entry.triplet?2/3:1);}
  // Greedy split into written values (dotted and, when needed, triplet values).
  function decompose(length,triplet){
    const plain=[4,3,2,1.5,1,.75,.5,.375,.25,.1875,.125,.0625],trip=[2,1,.5,.25,.125].map(v=>v*2/3);
    const values=(triplet?[...trip,...plain]:[...plain,...trip]).sort((a,b)=>b-a);const out=[];let left=length;
    while(left>E){const v=values.find(v=>v<=left+E);if(!v){out.push(left);break;}out.push(v);left-=v;}
    return out;
  }
  const isTripletValue=v=>[2,1,.5,.25,.125].some(b=>Math.abs(v-b*2/3)<E);
  function blankMeasure(template,staffClefs,fifths,beats,beatType){
    const m={...M.measure(),clef:staffClefs['1'],staffClefs:{...staffClefs},beats,beatType,fifths,dynamics:[],wedges:[]};
    if(template){m.clef=M.staffClef(template,'1',Infinity);for(const s of Object.keys(staffClefs))m.staffClefs[s]=M.staffClef(template,s,Infinity);}
    return m;
  }
  function fillRests(m,staves){for(const staff of staves){let t=0;for(const v of decompose(barLength(m),false)){const r=M.note('Rest',4,v,t);r.staff=staff;m.notes.push(r);t+=v;}}}
  // Keep every part the same length: appending in one part appends to all.
  function ensureMeasure(mi){
    while(part().measures.length<=mi){for(const p of score.parts){const last=p.measures.at(-1),staves=M.staffIds(p),clefs=Object.fromEntries(staves.map(s=>[s,M.staffClef(last,s,Infinity)]));const m=blankMeasure(null,clefs,last.fifths,last.beats,last.beatType);m.clef=clefs['1'];m.notes=[];fillRests(m,staves);p.measures.push(m);}}
  }
  function makeNote(pitch,value,start,staff,voice){
    const n=pitch?M.note(pitch.step,pitch.octave,value,start):M.note('Rest',4,value,start);
    if(pitch)n.alter=pitch.alter;n.staff=staff;n.voice=voice;if(isTripletValue(value))n.tuplet={actual:3,normal:2};return n;
  }
  // Overwrite [start,start+length) in the entry lane, keeping neighbours intact.
  function writeSpan(m,start,length,pitches){
    const end=start+length,notes=lane(m),overlapping=notes.filter(n=>n.start<end-E&&n.start+n.duration>start+E),ids=new Set(overlapping.map(n=>n.id));
    m.notes=m.notes.filter(n=>!ids.has(n.id)&&!(n.grace&&(n.staff||'1')===entry.staff&&(n.voice||'1')===entry.voice&&n.start>=start-E&&n.start<end-E));
    const fill=(from,to,source)=>{let t=from;const pieces=decompose(to-from,!!source.tuplet);pieces.forEach((v,i)=>{const p=source.step==='Rest'?null:{step:source.step,alter:source.alter,octave:source.octave};const n=makeNote(p,v,t,entry.staff,entry.voice);n.velocity=source.velocity;if(p)n.tie=i<pieces.length-1;m.notes.push(n);t+=v;});};
    const seenBefore=new Set(),seenAfter=new Set();
    for(const o of overlapping){
      if(o.start<start-E&&!seenBefore.has(o.start+'/'+M.midi(o))){seenBefore.add(o.start+'/'+M.midi(o));fill(o.start,start,o);}
      if(o.start+o.duration>end+E){const key=String(o.start+o.duration);if(!seenAfter.has(key)){seenAfter.add(key);fill(end,o.start+o.duration,{step:'Rest'});}}
    }
    for(const n of lane(m))if(Math.abs(n.start+n.duration-start)<E&&n.tie&&(!pitches||!pitches.some(p=>midiOf(p.step,p.alter,p.octave)===M.midi(n))))n.tie=false;
    const created=[];let t=start;const pieces=decompose(length,entry.triplet);
    pieces.forEach((v,i)=>{for(const p of pitches||[null]){const n=makeNote(p,v,t,entry.staff,entry.voice);if(p)n.tie=i<pieces.length-1;m.notes.push(n);created.push(n);}t+=v;});
    return created;
  }

  /* ---------- note input ---------- */
  function clefAtCursor(){const m=part().measures[entry.mi]||part().measures.at(-1);return M.staffClef(m,entry.staff,entry.start);}
  function referenceMidi(){
    if(entry.lastMidi!=null)return entry.lastMidi;
    for(let mi=entry.mi;mi>=0;mi--){const m=part().measures[mi];if(!m)continue;const before=lane(m).filter(n=>n.step!=='Rest'&&(mi<entry.mi||n.start<entry.start-E));if(before.length)return M.midi(before.at(-1));}
    return CLEF_REFERENCE[clefAtCursor()]||67;
  }
  function pitchFromLetter(step){
    const m=part().measures[entry.mi]||part().measures.at(-1),alter=keyAlter(step,m.fifths),ref=referenceMidi();
    let best=null;for(let octave=0;octave<=8;octave++){const v=midiOf(step,alter,octave);if(v<12||v>119)continue;if(!best||Math.abs(v-ref)<Math.abs(best.v-ref))best={v,octave};}
    return {step,alter,octave:best.octave};
  }
  function clampCursor(){if(entry.mi>=part().measures.length){entry.mi=part().measures.length;entry.start=0;}}
  function advanceIfFull(create=true){const m=part().measures[entry.mi];if(m&&entry.start>=barLength(m)-E){entry.mi++;entry.start=0;if(create)ensureMeasure(entry.mi);}}
  function enter(pitches){
    if(!score.parts.length)return;
    if(entry.mi>=part().measures.length)entry.start=0;
    checkpoint();ensureMeasure(entry.mi);advanceIfFull();
    let remaining=entryDuration();const group=[];
    while(remaining>E){
      const m=part().measures[entry.mi],room=barLength(m)-entry.start;
      if(room<=E){entry.mi++;entry.start=0;ensureMeasure(entry.mi);continue;}
      const piece=Math.min(remaining,room),created=writeSpan(m,entry.start,piece,pitches);
      for(const n of created)group.push({note:n,mi:entry.mi});
      remaining-=piece;entry.start+=piece;
      if(remaining>E){entry.mi++;entry.start=0;ensureMeasure(entry.mi);}
    }
    // Tie each piece to the next when one entered value spans several pieces.
    if(pitches){const starts=[...new Set(group.map(g=>g.mi+':'+g.note.start))];group.forEach(g=>{g.note.tie=starts.indexOf(g.mi+':'+g.note.start)<starts.length-1;});if(entry.tie)group.filter(g=>g.mi+':'+g.note.start===starts.at(-1)).forEach(g=>g.note.tie=true);}
    advanceIfFull(false);
    entry.group=group.map(g=>({id:g.note.id,mi:g.mi}));
    if(pitches)entry.lastMidi=midiOf(pitches[0].step,pitches[0].alter,pitches[0].octave);
    selectGroup();commit();
    if(pitches)previewPitch({...group[0].note,velocity:80});
    announce(pitches?`${pitches.map(p=>Music.pitchName(p)).join('+')} · ${durationName()}`:`Rest · ${durationName()}`);
  }
  function durationName(){const d=DURATIONS.find(d=>d.beats===entry.beats);return `${entry.dots?['','dotted ','double-dotted ','triple-dotted '][entry.dots]:''}${entry.triplet?'triplet ':''}${(d?.name||'').toLowerCase()}`;}
  function groupNotes(){return entry.group.map(g=>({...g,note:part().measures[g.mi]?.notes.find(n=>n.id===g.id)})).filter(g=>g.note);}
  function selectGroup(){const first=groupNotes()[0];if(first){selected=first.note.id;measureIndex=first.mi;entry.syncedSelection=selected;}}
  function addChordTone(step){
    const notes=groupNotes().filter(g=>g.note.step!=='Rest');if(!notes.length){enter([pitchFromLetter(step)]);return;}
    const top=Math.max(...notes.map(g=>M.midi(g.note))),m=part().measures[notes[0].mi],alter=keyAlter(step,m.fifths);
    let octave=0;while(midiOf(step,alter,octave)<=top&&octave<8)octave++;
    checkpoint();const starts=new Map();for(const g of notes){const k=g.mi+':'+g.note.start;if(!starts.has(k))starts.set(k,g);}
    for(const g of starts.values()){const n=makeNote({step,alter,octave},g.note.duration,g.note.start,g.note.staff,g.note.voice);n.tie=g.note.tie;if(g.note.tuplet)n.tuplet={...g.note.tuplet};part().measures[g.mi].notes.push(n);entry.group.push({id:n.id,mi:g.mi});}
    commit();previewPitch({step,alter,octave,velocity:80});announce(`Added ${step}${octave} to the chord`);
  }
  function transposeGroup(delta){
    const notes=groupNotes().filter(g=>g.note.step!=='Rest');
    const targets=notes.length?notes:(current()&&current().step!=='Rest'?[{note:current(),mi:measureIndex}]:[]);
    if(!targets.length||targets.some(g=>M.midi(g.note)+delta<12||M.midi(g.note)+delta>119))return;
    checkpoint();for(const g of targets){const value=M.midi(g.note)+delta,p=spell(value,part().measures[g.mi].fifths);Object.assign(g.note,p);}
    entry.lastMidi=M.midi(targets[0].note);commit();previewPitch(targets[0].note);
  }
  function eraseBack(){
    const cursor=locate(entry.mi,entry.start,-1);if(!cursor)return;
    const m=part().measures[cursor.mi],items=lane(m).filter(n=>Math.abs(n.start-cursor.start)<E);
    if(items.some(n=>n.step!=='Rest')){checkpoint();const dur=items[0].duration,ids=new Set(items.map(n=>n.id));m.notes=m.notes.filter(n=>!ids.has(n.id));const r=makeNote(null,dur,cursor.start,entry.staff,entry.voice);if(items[0].tuplet)r.tuplet={...items[0].tuplet};m.notes.push(r);for(const n of lane(m))if(Math.abs(n.start+n.duration-cursor.start)<E)n.tie=false;entry.mi=cursor.mi;entry.start=cursor.start;entry.group=[];commit();announce('Note removed (now a rest)');}
    else{entry.mi=cursor.mi;entry.start=cursor.start;entry.group=[];render();}
  }
  // Next/previous onset in the entry lane, crossing barlines.
  function locate(mi,start,direction){
    const measures=part().measures;
    if(direction<0){for(let i=Math.min(mi,measures.length-1);i>=0;i--){const onsets=[...new Set(lane(measures[i]).map(n=>n.start))].filter(s=>i<mi||s<start-E);if(onsets.length)return {mi:i,start:Math.max(...onsets)};}return null;}
    for(let i=mi;i<measures.length;i++){const onsets=[...new Set(lane(measures[i]).map(n=>n.start))].filter(s=>i>mi||s>start+E);if(onsets.length)return {mi:i,start:Math.min(...onsets)};}
    return {mi:measures.length,start:0};
  }
  function moveCursor(direction){const next=locate(entry.mi,entry.start,direction);if(!next)return;entry.mi=next.mi;entry.start=next.start;entry.group=[];entry.lastMidi=null;
    const m=part().measures[entry.mi],at=m&&lane(m).find(n=>Math.abs(n.start-entry.start)<E);if(at){selected=at.id;measureIndex=entry.mi;entry.syncedSelection=selected;}render();}

  /* ---------- UI ---------- */
  let bar,announcer,keyboard;
  function announce(text){if(announcer)announcer.textContent=text;}
  function button(label,title,onclick,extra={}){const b=make('button',{type:'button',title,...extra},label);b.onclick=e=>{e.preventDefault();onclick();b.blur();};return b;}
  function buildBar(){
    bar=make('div',{id:'entry-bar',className:'entry-bar'});bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','Note input');
    const toggle=button('✎ Note input','Type notes with the keyboard or the piano below (N)',()=>setEntry(!entry.on),{id:'entry-toggle'});toggle.setAttribute('aria-pressed','false');
    const durations=make('div',{className:'entry-group',ariaLabel:'Note length'});
    for(const d of DURATIONS){const b=button(make('span',{className:'glyph'},d.glyph),`${d.name} (${d.key})`,()=>{entry.beats=d.beats;entry.dots=0;sync();});b.dataset.beats=d.beats;b.append(make('kbd',{},d.key));durations.append(b);}
    const dot=button('Dot','Dotted (.)',()=>{entry.dots=entry.dots?0:1;sync();},{id:'entry-dot'}),trip=button('Triplet','Triplet (Ctrl+3)',()=>{entry.triplet=!entry.triplet;sync();},{id:'entry-triplet'}),tie=button('Tie','Tie the next note to the one after (+)',()=>{entry.tie=!entry.tie;sync();},{id:'entry-tie'});
    const rest=button('Rest','Enter a rest (0 or R)',()=>enter(null));
    const flat=button('♭','Lower last note a semitone (↓)',()=>transposeGroup(-1)),sharp=button('♯','Raise last note a semitone (↑)',()=>transposeGroup(1));
    const octDown=button('8va↓','Last note down an octave (Ctrl+↓)',()=>transposeGroup(-12)),octUp=button('8va↑','Last note up an octave (Ctrl+↑)',()=>transposeGroup(12));
    const staff=button('Upper staff','Switch staff for grand-staff parts (S)',()=>switchStaff(),{id:'entry-staff'});
    const erase=button('⌫','Remove the previous note (Backspace)',()=>eraseBack());
    const help=make('details',{className:'entry-help'},[make('summary',{},'Shortcuts'),make('p',{},'A–G add a note (nearest octave, key signature applied) · Shift+A–G add a chord tone · 0 or R rest · 2–7 note length (32nd … whole) · . dot · Ctrl+3 triplet · + tie · ↑/↓ semitone · Ctrl+↑/↓ octave · ←/→ move · Backspace remove · S switch staff · Esc or N stop. Click any note to continue from it.')]);
    announcer=make('span',{className:'entry-status'});announcer.setAttribute('role','status');announcer.setAttribute('aria-live','polite');
    bar.append(toggle,durations,make('div',{className:'entry-group'},[dot,trip,tie]),make('div',{className:'entry-group'},[rest,flat,sharp,octDown,octUp,erase,staff]),announcer,help);
    keyboard=make('div',{id:'entry-keyboard',className:'entry-keyboard'});keyboard.setAttribute('aria-label','On-screen piano: click to enter or hear a pitch');
    const dock=$('dock');if(dock){const piano=button('🎹 Piano','Show or hide the on-screen piano',()=>{dock.classList.toggle('piano-open');piano.setAttribute('aria-pressed',String(dock.classList.contains('piano-open')));},{id:'entry-piano'});piano.setAttribute('aria-pressed','false');bar.append(piano);dock.append(bar,keyboard);}else{const tools=$('placement-tools');tools.parentNode.insertBefore(bar,tools);bar.after(keyboard);}
    buildKeyboard();sync();
  }
  function buildKeyboard(){
    keyboard.replaceChildren();const lower=button('◀','Lower octaves',()=>{entry.keyboardBase=Math.max(24,entry.keyboardBase-12);buildKeyboard();}),upper=button('▶','Higher octaves',()=>{entry.keyboardBase=Math.min(84,entry.keyboardBase+12);buildKeyboard();});
    const keys=make('div',{className:'keys'});
    for(let v=entry.keyboardBase;v<entry.keyboardBase+36;v++){const black=[1,3,6,8,10].includes(v%12),k=make('button',{type:'button',className:black?'key black':'key white'});k.dataset.midi=v;
      const fifths=(part()?.measures[entry.mi]||part()?.measures.at(-1))?.fifths||0,p=spell(v,fifths);k.title=`${p.step}${p.alter>0?'♯':p.alter<0?'♭':''}${p.octave}`;if(v%12===0)k.append(make('span',{},'C'+p.octave));
      k.onpointerdown=e=>{e.preventDefault();const f=(part().measures[entry.mi]||part().measures.at(-1)).fifths,pitch=spell(v,f);if(entry.on){if(e.shiftKey)addChordToneMidi(v);else enter([pitch]);}else previewPitch({...pitch,velocity:80});};keys.append(k);}
    keyboard.append(lower,keys,upper);
  }
  function addChordToneMidi(v){const notes=groupNotes().filter(g=>g.note.step!=='Rest');if(!notes.length){enter([spell(v,part().measures[entry.mi]?.fifths||0)]);return;}
    checkpoint();const starts=new Map();for(const g of notes){const k=g.mi+':'+g.note.start;if(!starts.has(k))starts.set(k,g);}
    for(const g of starts.values()){if(notes.some(o=>o.mi===g.mi&&o.note.start===g.note.start&&M.midi(o.note)===v))continue;const n=makeNote(spell(v,part().measures[g.mi].fifths),g.note.duration,g.note.start,g.note.staff,g.note.voice);n.tie=g.note.tie;if(g.note.tuplet)n.tuplet={...g.note.tuplet};part().measures[g.mi].notes.push(n);entry.group.push({id:n.id,mi:g.mi});}
    commit();previewPitch({...spell(v,0),velocity:80});}
  function switchStaff(){const staves=M.staffIds(part());if(staves.length<2)return;entry.staff=staves[(staves.indexOf(entry.staff)+1)%staves.length];entry.group=[];entry.lastMidi=null;
    const m=part().measures[entry.mi];if(m){const onsets=lane(m).map(n=>n.start).filter(s=>s<=entry.start+E);entry.start=onsets.length?Math.max(...onsets):0;}sync();render();announce(`Entering on ${staffName()}`);}
  function staffName(){const staves=M.staffIds(part());return staves.length<2?'this staff':entry.staff===staves[0]?'the upper staff':entry.staff===staves.at(-1)?'the lower staff':`staff ${entry.staff}`;}
  function sync(){
    if(!bar)return;
    bar.classList.toggle('active',entry.on);$('entry-toggle').setAttribute('aria-pressed',String(entry.on));$('entry-toggle').textContent=entry.on?'✎ Note input on':'✎ Note input';
    for(const b of bar.querySelectorAll('[data-beats]'))b.setAttribute('aria-pressed',String(Number(b.dataset.beats)===entry.beats));
    $('entry-dot').setAttribute('aria-pressed',String(!!entry.dots));$('entry-triplet').setAttribute('aria-pressed',String(entry.triplet));$('entry-tie').setAttribute('aria-pressed',String(entry.tie));
    const staves=score?.parts?M.staffIds(part()):['1'];$('entry-staff').hidden=staves.length<2;$('entry-staff').textContent=entry.staff===staves.at(-1)&&staves.length>1?'Lower staff':'Upper staff';
    keyboard?.classList.toggle('active',entry.on);$('dock')?.classList.toggle('entry-on',entry.on);
  }
  function setEntry(on,quiet=false){
    entry.on=on;if(on){stop();clearPlacement?.();const n=current();if(n){entry.mi=measureIndex;entry.start=n.start;entry.staff=n.staff||'1';entry.voice=n.voice||'1';entry.syncedSelection=selected;}else{entry.mi=measureIndex||0;entry.start=0;const staves=M.staffIds(part());if(!staves.includes(entry.staff))entry.staff=staves[0];}entry.group=[];entry.lastMidi=null;}
    sync();render();if(!quiet)announce(on?`Note input on · ${durationName()} · type A–G or click the piano`:'Note input off');
  }
  function drawCursor(){
    document.querySelectorAll('.entry-cursor').forEach(n=>n.remove());if(!entry.on||!score?.parts)return;
    if(entry.syncedSelection!==selected&&selected){const m=part().measures[measureIndex],n=m?.notes.find(v=>v.id===selected);if(n&&!entry.group.some(g=>g.id===n.id)){entry.mi=measureIndex;entry.start=n.start;entry.staff=n.staff||'1';entry.voice=n.voice||'1';entry.group=[];entry.lastMidi=n.step==='Rest'?null:M.midi(n);sync();}entry.syncedSelection=selected;}
    const measures=part().measures,mi=Math.min(entry.mi,measures.length-1),pos=pageLayout.positions.get(mi);if(!pos)return;
    const staffIndex=Math.max(0,M.staffIds(part()).indexOf(entry.staff)),top=pos.top+staffIndex*STAFF_GAP,x=entry.mi>=measures.length?pos.left+pos.width-6:pos.startX+entry.start*pos.beatWidth-6;
    const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','entry-cursor');g.setAttribute('pointer-events','none');
    const r=document.createElementNS('http://www.w3.org/2000/svg','rect');for(const [k,v] of Object.entries({x,y:top-14,width:12,height:68,rx:3,fill:'#3d7bd9','fill-opacity':.18,stroke:'#3d7bd9','stroke-width':1.5}))r.setAttribute(k,v);g.append(r);pos.svg.append(g);
    g.scrollIntoView?.({block:'nearest',inline:'nearest'});
  }

  /* ---------- keyboard shortcuts ---------- */
  document.addEventListener('keydown',e=>{
    if(isField(e.target))return;
    if(!entry.on){if(e.key.toLowerCase()==='n'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('button')){e.preventDefault();setEntry(true);}return;}
    const key=e.key,lower=key.toLowerCase();let handled=true;
    if((e.ctrlKey||e.metaKey)&&key==='3'){entry.triplet=!entry.triplet;sync();announce(entry.triplet?'Triplets on':'Triplets off');}
    else if((e.ctrlKey||e.metaKey)&&(key==='ArrowUp'||key==='ArrowDown'))transposeGroup(key==='ArrowUp'?12:-12);
    else if(e.ctrlKey||e.metaKey||e.altKey)handled=false;
    else if(/^[a-g]$/.test(lower))e.shiftKey?addChordTone(lower.toUpperCase()):enter([pitchFromLetter(lower.toUpperCase())]);
    else if(DURATIONS.some(d=>d.key===key)){entry.beats=DURATIONS.find(d=>d.key===key).beats;entry.dots=0;sync();announce(durationName());}
    else if(key==='0'||lower==='r')enter(null);
    else if(key==='.'){entry.dots=entry.dots?0:1;sync();announce(durationName());}
    else if(key==='+'||key==='='){entry.tie=!entry.tie;sync();announce(entry.tie?'Tie on':'Tie off');}
    else if(key==='ArrowUp'||key==='ArrowDown')transposeGroup(key==='ArrowUp'?1:-1);
    else if(key==='ArrowLeft'||key==='ArrowRight')moveCursor(key==='ArrowRight'?1:-1);
    else if(key==='Backspace')eraseBack();
    else if(lower==='s')switchStaff();
    else if(key==='Escape'||lower==='n')setEntry(false);
    else handled=false;
    if(handled){e.preventDefault();e.stopImmediatePropagation();}
  },true);

  /* ---------- new score dialog ---------- */
  function openDialog(){
    const dialog=make('dialog',{id:'create-dialog',className:'create-dialog'});dialog.setAttribute('aria-labelledby','create-heading');
    const field=(label,input,hint)=>make('label',{},[make('span',{},label),input,hint?make('small',{},hint):null]);
    const title=make('input',{id:'create-title',value:'Untitled score',maxLength:200}),composer=make('input',{id:'create-composer',placeholder:'Optional',maxLength:100});
    const preset=make('select',{id:'create-preset'});for(const p of PRESETS)preset.add(new Option(p.name,p.id));
    const key=make('select',{id:'create-key'});for(const [f,n] of KEYS)key.add(new Option(n,f));key.value='0';
    const meter=make('select',{id:'create-meter'});for(const m of METERS)meter.add(new Option(m,m));meter.add(new Option('Other…','custom'));
    const beats=make('input',{id:'create-beats',type:'number',min:1,max:32,value:4,hidden:true}),beatType=make('select',{id:'create-beat-type',hidden:true});for(const v of [1,2,4,8,16,32])beatType.add(new Option(v,v));beatType.value='4';
    const tempo=make('input',{id:'create-tempo',type:'number',min:20,max:300,value:100}),count=make('input',{id:'create-measures',type:'number',min:1,max:500,value:16});
    const pickup=make('select',{id:'create-pickup'});
    const refreshPickup=()=>{const [b,t]=meterValue(),beat=4/t,old=pickup.value;pickup.replaceChildren(new Option('No pickup','0'));for(let i=1;i<b;i++)pickup.add(new Option(`${i} ${t===8?'eighth':t===2?'half':t===4?'quarter':'beat'}${i>1?'s':''}`,String(i*beat)));pickup.value=[...pickup.options].some(o=>o.value===old)?old:'0';};
    const meterValue=()=>meter.value==='custom'?[Math.max(1,Math.min(32,Math.round(Number(beats.value)||4))),Number(beatType.value)]:meter.value.split('/').map(Number);
    meter.onchange=()=>{beats.hidden=beatType.hidden=meter.value!=='custom';refreshPickup();};beats.oninput=beatType.onchange=refreshPickup;refreshPickup();
    const error=make('p',{className:'error',hidden:true});error.setAttribute('role','alert');
    const create=make('button',{type:'submit',className:'primary'},'Create and start writing'),cancel=make('button',{type:'button'},'Cancel'),blank=make('button',{type:'button',title:'An empty single-staff score, as before'},'Blank page only');
    const form=make('form',{method:'dialog'},[
      make('h2',{id:'create-heading'},'Create a new score'),make('p',{className:'hint'},'Choose the essentials; everything can be changed later. Your current score stays available with Undo.'),
      make('div',{className:'create-grid'},[field('Title',title),field('Composer',composer),field('Instruments',preset),field('Key signature',key),field('Time signature',make('span',{className:'meter-row'},[meter,beats,make('span',{hidden:true}),beatType])),field('Tempo (quarter = )',tempo),field('Measures',count),field('Pickup (anacrusis)',pickup)]),
      error,make('div',{className:'actions'},[create,blank,cancel])]);
    dialog.append(form);document.body.append(dialog);
    cancel.onclick=()=>dialog.close();dialog.addEventListener('close',()=>dialog.remove());
    blank.onclick=()=>{dialog.close();replaceScore({version:1,title:'Untitled score',tempo:100,parts:[{id:'P1',name:'Melody',measures:[{...M.measure(),clef:'treble',staffClefs:{'1':'treble'}}]}],warnings:[]},'New blank score ready. Turn on Note input (N) or use Add note / rest. Previous score is available with Undo.');};
    form.onsubmit=e=>{e.preventDefault();try{
      const [b,t]=meterValue(),bpm=Number(tempo.value),n=Math.round(Number(count.value));
      if(!Number.isFinite(bpm)||bpm<20||bpm>300)throw Error('Tempo must be between 20 and 300.');if(!(n>=1&&n<=500))throw Error('Choose between 1 and 500 measures.');
      const s=buildScore({title:title.value.trim()||'Untitled score',composer:composer.value.trim(),preset:PRESETS.find(p=>p.id===preset.value),fifths:Number(key.value),beats:b,beatType:t,tempo:bpm,measures:n,pickup:Number(pickup.value)});
      dialog.close();replaceScore(s,`Created “${s.title}”. Note input is on: type A–G or click the piano. Press N to stop.`);
      entry.staff='1';entry.voice='1';measureIndex=0;selected=null;setEntry(true,true);announce(`Note input on · ${durationName()} · type A–G or click the piano`);
    }catch(err){error.textContent=err.message;error.hidden=false;}};
    dialog.showModal();title.select();
  }
  function buildScore({title,composer,preset,fifths,beats,beatType,tempo,measures,pickup}){
    const parts=preset.parts.map((spec,pi)=>{
      const staves=spec.clefs.map((_,i)=>String(i+1)),staffClefs=Object.fromEntries(spec.clefs.map((c,i)=>[String(i+1),c]));
      const p={id:'P'+(pi+1),name:spec.name,measures:[]};if(staves.length>1)p.staves=staves.length;
      const total=measures+(pickup?1:0);
      for(let mi=0;mi<total;mi++){const m=blankMeasure(null,staffClefs,fifths,beats,beatType);
        if(pickup&&mi===0){m.pickup=true;for(const staff of staves){const r=M.note('Rest',4,pickup,0);r.staff=staff;m.notes.push(r);}}else fillRests(m,staves);
        if(mi===0&&pi===0)m.tempos=[{start:0,bpm:tempo,unit:'quarter',dots:0,value:tempo}];
        if(mi===total-1)m.sectionEnd=true;
        p.measures.push(m);}
      return p;});
    return {version:1,title,composer,tempo,tempoMark:{start:0,bpm:tempo,unit:'quarter',dots:0,value:tempo},parts,warnings:[]};
  }

  /* ---------- wiring ---------- */
  window.ScoreHooks=window.ScoreHooks||{};const previous=window.ScoreHooks.afterRender;
  window.ScoreHooks.afterRender=()=>{previous?.();if(bar){const staves=M.staffIds(part());if(!staves.includes(entry.staff))entry.staff=staves[0];sync();}drawCursor();};
  window.ScoreCreator={open:openDialog,setEntry,entry,buildScore,presets:PRESETS};
  buildBar();
  $('new').textContent='New score';$('new').title='Create a new score: instruments, key, time signature and tempo';$('new').onclick=openDialog;
  const compose=make('button',{id:'compose',className:'wide primary',type:'button'},'✎ Compose a new score');compose.onclick=openDialog;$('demo').before(compose);
  render();
})();
