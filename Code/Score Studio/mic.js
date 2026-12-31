/* 🎤 Record: sing, whistle or play into the score. The take is turned into notes
   (pitch-detect.js), previewed with a choice of rhythm grid and pitch precision,
   inserted at a bar, and optionally kept with the score to play along with it. */
(function(){
  const M=window.Music,P=window.PitchDetect,$=id=>document.getElementById(id);
  const make=(tag,attrs={},text)=>{const node=document.createElement(tag);for(const [k,v] of Object.entries(attrs))if(v!==undefined&&v!==false)node.setAttribute(k,v===true?'':v);if(text!==undefined)node.textContent=text;return node;};

  /* ---------- audio storage (IndexedDB) ---------- */
  let dbPromise=null;
  const db=()=>dbPromise ||= new Promise((resolve,reject)=>{const r=indexedDB.open('score-studio-audio',1);r.onupgradeneeded=()=>r.result.createObjectStore('takes');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
  const store=async(mode,fn)=>{const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction('takes',mode),req=fn(tx.objectStore('takes'));tx.oncomplete=()=>resolve(req?.result);tx.onerror=()=>reject(tx.error);});};
  const putTake=(id,buffer)=>store('readwrite',s=>s.put(buffer,id));
  const getTake=id=>store('readonly',s=>s.get(id));
  const decoded=new Map();
  async function takeBuffer(context,id){
    if(decoded.has(id))return decoded.get(id);
    const data=await getTake(id);if(!data)return null;
    const buffer=await context.decodeAudioData(data.slice(0));decoded.set(id,buffer);return buffer;
  }
  const toDataURL=buffer=>new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(new Blob([buffer],{type:'audio/wav'}));});

  /* ---------- score helpers ---------- */
  const context=()=>{audio ||= new(window.AudioContext||window.webkitAudioContext)();return audio;};
  function barTimes(){const t=M.timeline(score,null),times=new Map();for(const m of t.marks)if(!times.has(m.measure))times.set(m.measure,m);return {times,timeline:t};}
  function tempoAt(bar){ // ♩ per minute at the start of a bar, from the playback timeline
    const {timeline}=barTimes(),marks=timeline.marks,i=marks.findIndex(m=>m.measure===bar);
    if(i<0)return score.tempo;const next=marks[i+1];if(!next||next.time<=marks[i].time)return score.tempo;
    return Math.round((next.beat-marks[i].beat)*60/(next.time-marks[i].time));
  }
  const capacities=(p,from)=>{const out=[];for(let i=from;i<from+400;i++){const m=p.measures[i]||p.measures.at(-1);out.push(M.capacity(m));}return out;};
  const noteName=v=>{if(v===null||v===undefined)return '—';const p=P.spell(Math.round(v*2)/2);return M.pitchName(p);};

  /* ---------- toolbar button and dialog ---------- */
  const button=make('button',{id:'record',type:'button',title:'Sing, whistle or play into the score'},'Record');
  document.querySelector('.toolbar .transport')?.after(button);
  const dialog=make('dialog',{id:'mic-dialog',class:'create-dialog mic-dialog','aria-label':'Record into the score'});
  dialog.innerHTML=`
  <div class="mic-head"><h2>Record into the score</h2><button type="button" class="icon-button" id="mic-close" aria-label="Close">✕</button></div>
  <section id="mic-setup">
    <div class="mic-row"><span class="mic-label">Source</span>
      <div class="segmented" role="radiogroup" aria-label="Source">${Object.entries(P.SOURCES).map(([k,s],i)=>`<label><input type="radio" name="mic-source" value="${k}" ${i?'':'checked'}> ${s.label}</label>`).join('')}</div></div>
    <div class="mic-row"><span class="mic-label">Timing</span>
      <div class="mic-options">
        <label class="check"><input type="radio" name="mic-timing" value="score" checked> With the score: count in and record from bar <input id="mic-bar" type="number" min="1" value="1"> at ♩ = <b id="mic-bpm">100</b></label>
        <div class="mic-sub"><label>Count-in <select id="mic-countin"><option value="1">1 bar</option><option value="2">2 bars</option></select></label>
          <label class="check"><input id="mic-backing" type="checkbox"> Play the score along</label></div>
        <label class="check"><input type="radio" name="mic-timing" value="free"> Free: no beat; the tempo is worked out from what you record</label>
      </div></div>
    <p class="hint">The beat is shown, not heard, so nothing but you reaches the microphone. Background sound is measured during the count-in and throughout the take, and filtered out. If the score plays along, headphones keep it out of the recording.</p>
    <div class="mic-live"><button type="button" id="mic-go" class="primary mic-go">● Start recording</button>
      <div class="mic-meter" aria-hidden="true"><i id="mic-level"></i></div><output id="mic-now" aria-live="polite">Not recording</output><span id="mic-background" class="mic-background"></span></div>
    <div id="mic-beat" class="mic-beat" hidden aria-hidden="true"><span id="mic-count" class="mic-count"></span><div id="mic-dots" class="mic-dots"></div><span id="mic-barno" class="mic-barno"></span></div>
  </section>
  <section id="mic-preview" hidden>
    <div class="mic-view"><span class="mic-label">Show</span><div class="segmented" role="radiogroup" aria-label="Preview">
      <label><input type="radio" name="mic-view" value="both" checked> Both</label><label><input type="radio" name="mic-view" value="sheet"> Sheet music</label><label><input type="radio" name="mic-view" value="roll"> Pitch graph</label></div>
      <span id="mic-bars" class="hint"></span></div>
    <canvas id="mic-roll" width="900" height="180" aria-label="Detected pitches (grey) and the notes they become (green)"></canvas>
    <div id="mic-staff" class="mic-staff" aria-label="The notes as they will be written"></div>
    <p id="mic-summary" class="hint"></p>
    <div class="mic-grid">
      <label>Snap rhythm to<select id="mic-grid"><option value="1">Quarter notes</option><option value="0.5" selected>Eighth notes</option><option value="0.25">Sixteenth notes</option><option value="0.125">32nd notes</option></select></label>
      <label class="check"><input id="mic-triplets" type="checkbox"> Triplets</label>
      <label>Pitch<select id="mic-precision"><option value="1">Nearest semitone</option><option value="0.5">Quarter tones</option></select></label>
      <label>Tempo ♩ =<input id="mic-tempo" type="number" min="20" max="300" step="1"></label>
      <span class="mic-tempo-tools"><button type="button" id="mic-half" title="Half the tempo">÷2</button><button type="button" id="mic-double" title="Double the tempo">×2</button></span>
      <label title="How strictly sound is treated as you rather than the room">Noise filter<select id="mic-filter"><option value="light">Light (quiet room, soft playing)</option><option value="normal" selected>Normal</option><option value="strong">Strong (noisy room)</option></select></label>
    </div>
    <div class="mic-listen"><button type="button" id="mic-play-take">▶ Recording</button><button type="button" id="mic-play-notes">▶ Notes</button><button type="button" id="mic-play-both">▶ Both</button><button type="button" id="mic-play-stop">■</button></div>
    <div class="mic-grid">
      <label>Put the notes in<select id="mic-target"></select></label>
      <label>Starting at bar<input id="mic-at" type="number" min="1" value="1"></label>
      <label class="check"><input id="mic-keep" type="checkbox" checked> Keep the recording with the score</label>
    </div>
    <div class="actions"><button type="button" id="mic-again">Record again</button><span class="toolbar-spacer"></span><button type="button" id="mic-insert" class="primary">Insert into score</button></div>
  </section>`;
  document.body.append(dialog);

  const state={take:null,stream:null,node:null,source:null,chunks:[],recording:false,timer:null,levels:[],previewNodes:[],frames:null,notes:null,events:null};
  const sourceKind=()=>dialog.querySelector('[name=mic-source]:checked').value;
  const timingMode=()=>dialog.querySelector('[name=mic-timing]:checked').value;

  function open(){
    if(!navigator.mediaDevices?.getUserMedia){status('Recording needs a browser with microphone access (open the studio from http://127.0.0.1:8765).',true);return;}
    stop();$('mic-bar').max=part().measures.length;$('mic-bar').value=measureIndex+1;$('mic-bpm').textContent=tempoAt(measureIndex);
    state.take=null;$('mic-now').textContent='Not recording';show('setup');dialog.showModal();
  }
  function show(which){$('mic-setup').hidden=which!=='setup';$('mic-preview').hidden=which!=='preview';}
  button.onclick=open;
  $('mic-close').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{halt(true);stopPreview();});
  $('mic-bar').onchange=()=>{const bar=Math.max(1,Math.min(part().measures.length,Number($('mic-bar').value)||1));$('mic-bar').value=bar;$('mic-bpm').textContent=tempoAt(bar-1);};

  /* ---------- recording ---------- */
  // Visual metronome: a count-in number, then the beats of the bar lighting up in turn.
  function beatLoop(){
    if(!state.recording||state.mode!=='score')return;
    const ctx=context(),now=ctx.currentTime,{beats,beatSeconds,t0,countBeats}=state.metro;
    const index=Math.floor((now-t0)/beatSeconds),dots=$('mic-dots').children;
    if(index>=0){const beat=((index%beats)+beats)%beats,phase=(now-t0)/beatSeconds-index;
      for(let i=0;i<dots.length;i++)dots[i].className=i===beat?(phase<.35?'on flash':'on'):'';
      if(index<countBeats){$('mic-count').textContent=String(countBeats-index);$('mic-count').className='mic-count counting';$('mic-barno').textContent='Count-in';}
      else{$('mic-count').textContent=String(beat+1);$('mic-count').className='mic-count'+(beat===0?' downbeat':'');$('mic-barno').textContent=`Bar ${state.bar+1+Math.floor((index-countBeats)/beats)}`;}}
    else{$('mic-count').textContent='…';$('mic-barno').textContent='Get ready';}
    state.frame=requestAnimationFrame(beatLoop);
  }
  async function start(){
    const ctx=context();await ctx.resume();const kind=sourceKind(),spec=P.SOURCES[kind];
    try{state.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:spec.suppression,autoGainControl:false,channelCount:1}});}
    catch(e){$('mic-now').textContent=e.name==='NotAllowedError'?'Microphone access was blocked. Allow it in the address bar and try again.':'No microphone available: '+e.message;return;}
    state.source=ctx.createMediaStreamSource(state.stream);state.node=ctx.createScriptProcessor(4096,1,1);state.chunks=[];state.captureStart=null;
    const silent=ctx.createGain();silent.gain.value=0;state.source.connect(state.node);state.node.connect(silent);silent.connect(ctx.destination);
    state.node.onaudioprocess=e=>{if(!state.recording)return;const data=e.inputBuffer.getChannelData(0);if(state.captureStart===null)state.captureStart=ctx.currentTime-data.length/ctx.sampleRate;state.chunks.push(new Float32Array(data));};
    state.recording=true;state.kind=kind;state.mode=timingMode();state.rate=ctx.sampleRate;
    // Input latency, plus the screen (a visual beat) or the speakers (when the score plays along).
    const settings=state.stream.getAudioTracks()[0]?.getSettings?.()||{};state.latency=(settings.latency||.01)+($('mic-backing').checked?(ctx.outputLatency||0)+(ctx.baseLatency||0):.03);state.levels=[];
    $('mic-go').textContent='■ Stop recording';$('mic-go').classList.add('recording');
    if(state.mode==='score'){
      const bar=Number($('mic-bar').value)-1,bpm=tempoAt(bar),m=part().measures[bar],beats=m.beats,beatSeconds=60/bpm*4/m.beatType,count=Number($('mic-countin').value)*beats;
      state.bar=bar;state.bpm=bpm;const t0=ctx.currentTime+.35;state.barZero=t0+count*beatSeconds;
      state.metro={beats,beatSeconds,t0,countBeats:count};
      $('mic-dots').innerHTML='';for(let i=0;i<beats;i++)$('mic-dots').append(make('i'));$('mic-beat').hidden=false;beatLoop();
      if($('mic-backing').checked){const wait=(state.barZero-.08-ctx.currentTime)*1000;state.backing=setTimeout(()=>{if(!state.recording)return;state.backingOn=true;play(bar).then(()=>{if(playing)state.barZero=started+(barTimes().times.get(bar)?.time||0);});},Math.max(0,wait));}
    }
    let lastShown=0;
    state.timer=setInterval(()=>{ // live level and pitch readout
      const recent=state.chunks.slice(-3);if(!recent.length)return;const joined=new Float32Array(recent.reduce((a,c)=>a+c.length,0));let o=0;for(const c of recent){joined.set(c,o);o+=c.length;}
      let peak=0,sum=0;for(const v of joined){peak=Math.max(peak,Math.abs(v));sum+=v*v;}$('mic-level').style.width=Math.min(100,Math.sqrt(peak)*100)+'%';
      // background level: the quietest moments of the last two seconds
      state.levels.push(10*Math.log10(sum/joined.length+1e-12));if(state.levels.length>33)state.levels.shift();
      const floor=Math.min(...state.levels);$('mic-background').textContent=state.levels.length>8?`Background: ${floor<-58?'quiet':floor<-42?'moderate':'loud, try Strong filtering'}`:'';
      const counting=state.mode==='score'&&ctx.currentTime<state.barZero;
      if(Date.now()-lastShown<120)return;lastShown=Date.now();
      const frames=P.track(joined,state.rate,{source:state.kind,filter:'light'}),voiced=frames.filter(f=>f.midi!==null);
      const v=voiced.length?voiced.at(-1).midi:null,cents=v===null?0:Math.round((v-Math.round(v))*100);
      $('mic-now').textContent=(counting?'Count-in · ':'Recording · ')+(v===null?'':`♪ ${noteName(Math.round(v))} ${cents>=0?'+':''}${cents}¢`);
    },60);
  }
  function halt(discard=false){
    clearInterval(state.timer);clearTimeout(state.backing);cancelAnimationFrame(state.frame);state.recording=false;$('mic-beat').hidden=true;$('mic-background').textContent='';
    try{state.node?.disconnect();state.source?.disconnect();}catch{}
    state.stream?.getTracks().forEach(t=>t.stop());state.stream=null;
    if(state.backingOn&&playing)stop();state.backingOn=false;
    $('mic-go').textContent='● Start recording';$('mic-go').classList.remove('recording');$('mic-level').style.width='0';
    if(discard)state.chunks=[];
  }
  function finish(){
    halt();const length=state.chunks.reduce((a,c)=>a+c.length,0);
    if(length<state.rate*.5){$('mic-now').textContent='That take was too short. Try again.';return;}
    const samples=new Float32Array(length);let o=0;for(const c of state.chunks){samples.set(c,o);o+=c.length;}state.chunks=[];
    state.take={samples,rate:state.rate,kind:state.kind,mode:state.mode};
    if(state.mode==='score'){state.take.lead=state.barZero-state.captureStart+state.latency;state.take.bpm=state.bpm;state.take.bar=state.bar;state.take.noiseUntil=Math.max(0,state.take.lead-.15);}
    else{state.take.bar=Number($('mic-bar').value)-1;state.take.noiseUntil=0;}
    analyse(true);show('preview');
    $('mic-at').max=Math.max(part().measures.length,1);$('mic-at').value=state.take.bar+1;
    targets();
  }
  $('mic-go').onclick=()=>state.recording?finish():start();
  $('mic-again').onclick=()=>{stopPreview();state.take=null;show('setup');$('mic-now').textContent='Not recording';};

  /* ---------- analysis and preview ---------- */
  function options(){return {grid:Number($('mic-grid').value),triplets:$('mic-triplets').checked,precision:Number($('mic-precision').value)};}
  function analyse(fresh){
    const take=state.take;if(!take)return;
    const filter=$('mic-filter').value;
    if(fresh||state.filter!==filter){state.filter=filter;
      state.frames=P.track(take.samples,take.rate,{source:take.kind,noiseUntil:take.noiseUntil,filter});}
    const o=options();
    // ignore anything sung before the bar starts (the count-in)
    state.notes=P.segment(state.frames,{precision:o.precision,filter}).filter(n=>take.mode!=='score'||n.end>take.lead-.1);
    if(fresh){
      if(take.mode==='free'){take.bpm=P.estimateTempo(state.notes,o.grid);take.lead=state.notes[0]?.start??0;}
      $('mic-tempo').value=take.bpm;
    }
    take.bpm=Math.max(20,Math.min(300,Number($('mic-tempo').value)||take.bpm));
    state.events=P.quantize(state.notes,{bpm:take.bpm,origin:take.lead,...o});
    draw();summary();sheet();
  }
  for(const id of ['mic-grid','mic-triplets','mic-precision','mic-tempo'])$(id).addEventListener('change',()=>analyse(false));
  $('mic-filter').addEventListener('change',()=>analyse(false));
  $('mic-half').onclick=()=>{$('mic-tempo').value=Math.max(20,Math.round(Number($('mic-tempo').value)/2));analyse(false);};
  $('mic-double').onclick=()=>{$('mic-tempo').value=Math.min(300,Math.round(Number($('mic-tempo').value)*2));analyse(false);};

  function summary(){
    const ev=state.events||[];if(!ev.length){$('mic-summary').textContent='No clear notes were found. Try moving closer, the Light noise filter, or recording again.';$('mic-insert').disabled=true;return;}
    $('mic-insert').disabled=false;
    const caps=capacities(part(),Number($('mic-at').value)-1),beats=Math.max(...ev.map(e=>e.start+e.duration));let bars=0,acc=0;while(acc<beats-1e-9){acc+=caps[Math.min(bars,caps.length-1)];bars++;}
    const low=Math.min(...ev.map(e=>e.midi)),high=Math.max(...ev.map(e=>e.midi));
    $('mic-summary').textContent=`${ev.length} note${ev.length===1?'':'s'} over ${bars} bar${bars===1?'':'s'} · ${noteName(low)} to ${noteName(high)} · ♩ = ${state.take.bpm}${state.take.mode==='free'?' (estimated; adjust if the rhythm looks off)':''}`;
  }

  function draw(){
    if($('mic-roll').hidden)return;
    const canvas=$('mic-roll'),g=canvas.getContext('2d'),take=state.take,frames=state.frames||[],ev=state.events||[];
    const ratio=window.devicePixelRatio||1,w=canvas.clientWidth||900,h=canvas.clientHeight||180;canvas.width=w*ratio;canvas.height=h*ratio;g.setTransform(ratio,0,0,ratio,0,0);
    g.clearRect(0,0,w,h);const beat=60/take.bpm,voiced=frames.filter(f=>f.midi!==null),pitches=[...voiced.map(f=>f.midi),...ev.map(e=>e.midi)];
    if(!pitches.length){g.fillStyle='#6b7b70';g.font='13px system-ui';g.fillText('No pitched sound detected.',12,24);return;}
    const span=ev.length?ev.map(e=>e.midi):pitches,lo=Math.floor(Math.min(...span))-3,hi=Math.ceil(Math.max(...span))+3,t0=Math.max(0,take.mode==='score'?take.lead-beat:Math.min(take.lead,frames[0]?.time||0)-.2),t1=Math.max(t0+1,(frames.at(-1)?.time||1));
    const X=t=>(t-t0)/(t1-t0)*(w-40)+34,Y=v=>h-10-(v-lo)/(hi-lo)*(h-24);
    g.font='10px system-ui';g.textBaseline='middle';
    for(let v=Math.ceil(lo);v<=hi;v++){const black=[1,3,6,8,10].includes(((v%12)+12)%12);g.fillStyle=black?'#eef2ec':'#f8faf6';g.fillRect(34,Y(v+.5),w-34,Y(v-.5)-Y(v+.5));if(v%12===0){g.fillStyle='#6b7b70';g.fillText(noteName(v),2,Y(v));}}
    const o=options();for(let b=0;take.lead+b*beat<=t1;b+=o.grid){const x=X(take.lead+b*beat);if(x<34)continue;g.strokeStyle=Math.abs(b-Math.round(b))<1e-9?'#c9d3c6':'#e3e9e0';g.beginPath();g.moveTo(x,6);g.lineTo(x,h-6);g.stroke();}
    g.fillStyle='rgba(49,129,94,.38)';g.strokeStyle='#285c4b';for(const e of ev){const x=X(take.lead+e.start*beat),x2=X(take.lead+(e.start+e.duration)*beat),y=Y(e.midi);g.fillRect(x+1,y-5,Math.max(3,x2-x-2),10);g.strokeRect(x+1.5,y-4.5,Math.max(3,x2-x-3),9);}
    g.fillStyle='#4a5249';for(const f of voiced){if(f.midi<lo||f.midi>hi)continue;g.fillRect(X(f.time)-1,Y(f.midi)-1,2,2);}
  }
  addEventListener('resize',()=>{if(dialog.open&&state.take)draw();});

  function stopPreview(){for(const n of state.previewNodes){try{n.stop();}catch{}}state.previewNodes=[];}
  async function preview(take,notes){
    stopPreview();const ctx=context();await ctx.resume();const at=ctx.currentTime+.1,beat=60/state.take.bpm;
    const begin=Math.max(0,state.take.mode==='score'?state.take.lead-beat:state.take.lead-.2);
    if(take){const buffer=ctx.createBuffer(1,state.take.samples.length,state.take.rate);buffer.copyToChannel(state.take.samples,0);const src=ctx.createBufferSource();src.buffer=buffer;src.connect(ctx.destination);src.start(at,begin);state.previewNodes.push(src);}
    if(notes)for(const e of state.events||[]){const time=at+state.take.lead-begin+e.start*beat;if(time<at)continue;
      state.previewNodes.push(Synth.note(ctx,ctx.destination,{freq:440*2**((e.midi-69)/12),time,duration:Math.max(.05,e.duration*beat*.92),velocity:take?60:85,wave:'triangle'}));}
  }
  $('mic-play-take').onclick=()=>preview(true,false);$('mic-play-notes').onclick=()=>preview(false,true);$('mic-play-both').onclick=()=>preview(true,true);$('mic-play-stop').onclick=stopPreview;

  /* ---------- inserting ---------- */
  function targets(){
    const select=$('mic-target');select.innerHTML='';
    select.add(new Option(`This part (${part().name})`,'current'));
    const name={voice:'Voice (sung)',whistle:'Whistle',instrument:'Recorded instrument'}[state.take.kind];
    select.add(new Option(`A new part: ${name}`,'new'));select.value=score.parts.length===1&&!part().measures.some(m=>m.notes.length)?'current':'new';
  }
  $('mic-at').onchange=()=>{$('mic-at').value=Math.max(1,Number($('mic-at').value)||1);summary();sheet();};
  $('mic-target').addEventListener('change',sheet);

  // Score notes for one bar of the layout.
  function recordedNotes(items,m,voice,peak){
    return items.map(item=>{let n;
      if(item.midi===null)n=M.note('Rest',4,item.duration,item.start);
      else{const s=P.spell(item.midi,m.fifths);n=M.note(s.step,Math.max(0,Math.min(8,s.octave)),item.duration,item.start);n.alter=s.alter;n.tie=item.tie;
        n.velocity=Math.round(55+40*Math.sqrt((item.level||peak)/peak));}
      n.voice=voice;n.staff='1';if(item.tuplet)n.tuplet={actual:3,normal:2};return n;});
  }
  const newClef=ev=>{const sorted=ev.map(e=>e.midi).sort((a,b)=>a-b);return sorted[sorted.length>>1]>=55?'treble':'bass';};

  /* Sheet-music preview: the bars exactly as they will be inserted, in the
     destination's clef, key and time signature, drawn by the score's own engraver. */
  function sheet(){
    const box=$('mic-staff'),ev=state.events||[];
    if(dialog.querySelector('[name=mic-view]:checked').value==='roll'||!ev.length){box.replaceChildren();$('mic-bars').textContent='';return;}
    const at=Number($('mic-at').value)-1,newPart=$('mic-target').value==='new',ref=newPart?score.parts[0]:part();
    const bars=P.layout(ev,capacities(ref,at)),peak=Math.max(...ev.map(e=>e.level||0))||1,clef=newClef(ev);
    const measures=bars.map((items,i)=>{const r=ref.measures[at+i]||ref.measures.at(-1);
      const m={...M.measure(),clef:newPart?clef:(r.clef||clef),beats:r.beats,beatType:r.beatType,fifths:r.fifths};m.notes=recordedNotes(items,m,'1',peak);return m;});
    try{
      const preview=M.validate({version:1,title:' ',tempo:Math.round(state.take.bpm),parts:[{id:'P1',name:' ',measures}],warnings:[]});
      Notation.render(box,preview,0,null,{});
      for(const svg of box.querySelectorAll('svg')){ // crop the page to the music
        const kids=[...svg.children].slice(5);let x1=Infinity,y1=Infinity,x2=-Infinity,y2=-Infinity;
        for(const k of kids){try{const b=k.getBBox();if(!b.width&&!b.height)continue;x1=Math.min(x1,b.x);y1=Math.min(y1,b.y);x2=Math.max(x2,b.x+b.width);y2=Math.max(y2,b.y+b.height);}catch{}}
        for(const k of [...svg.children].slice(1,5))k.remove();
        if(Number.isFinite(x1))svg.setAttribute('viewBox',`${x1-12} ${y1-10} ${x2-x1+24} ${y2-y1+20}`);
        svg.removeAttribute('role');svg.classList.remove('score-page');svg.classList.add('mic-sheet');}
      $('mic-bars').textContent=`${bars.length>1?`Bars ${at+1}–${at+bars.length} as they`:`Bar ${at+1} as it`} will be written${at?' (numbered from 1 here)':''}`;
    }catch(e){box.textContent='Preview unavailable: '+e.message;}
  }
  for(const r of dialog.querySelectorAll('[name=mic-view]'))r.addEventListener('change',()=>{const v=dialog.querySelector('[name=mic-view]:checked').value;$('mic-roll').hidden=v==='sheet';$('mic-staff').hidden=v==='roll';draw();sheet();});

  function freeVoice(p,from,count){
    let voice=1;
    for(;voice<9;voice++){let busy=false;for(let i=from;i<from+count;i++){const m=p.measures[i];if(m&&m.notes.some(n=>(n.staff||'1')==='1'&&n.voice===String(voice)&&n.step!=='Rest'))busy=true;}if(!busy)break;}
    return String(voice);
  }
  function insert(){
    const take=state.take,ev=state.events;if(!take||!ev?.length)return;
    checkpoint();
    const at=Number($('mic-at').value)-1,kind=take.kind,newPart=$('mic-target').value==='new';
    let p=part();
    if(newPart){
      const ref=score.parts[0],count=Math.max(...score.parts.map(q=>q.measures.length)),ids=new Set(score.parts.map(q=>q.id));let k=score.parts.length+1;while(ids.has('P'+k))k++;
      const clef=newClef(ev);
      p={id:'P'+k,name:{voice:'Voice (sung)',whistle:'Whistle',instrument:'Recorded instrument'}[kind],measures:[]};
      for(let i=0;i<count;i++){const r=ref.measures[i]||ref.measures.at(-1);p.measures.push({...M.measure(),clef,beats:r.beats,beatType:r.beatType,fifths:r.fifths,pickup:!!r.pickup,...(r.timing?{timing:r.timing}:{}),repeat:r.repeat||''});}
      score.parts.push(p);
    }
    const bars=P.layout(ev,capacities(newPart?score.parts[0]:p,at));
    // more bars than the score has: extend every part alike
    while(Math.max(...score.parts.map(q=>q.measures.length))<at+bars.length)for(const q of score.parts){const last=q.measures.at(-1);q.measures.push({...M.measure(),clef:last.clef,staffClefs:last.staffClefs?{...last.staffClefs}:undefined,beats:last.beats,beatType:last.beatType,fifths:last.fifths});}
    for(const q of score.parts){const target=Math.max(...score.parts.map(x=>x.measures.length));while(q.measures.length<target){const last=q.measures.at(-1);q.measures.push({...M.measure(),clef:last.clef,beats:last.beats,beatType:last.beatType,fifths:last.fifths});}}
    const voice=newPart?'1':freeVoice(p,at,bars.length),peak=Math.max(...ev.map(e=>e.level||0))||1;
    bars.forEach((items,bi)=>{const m=p.measures[at+bi];
      // a whole-bar rest in the chosen voice gives way to the recorded notes
      m.notes=m.notes.filter(n=>!((n.staff||'1')==='1'&&n.voice===voice&&n.step==='Rest'));
      m.notes.push(...recordedNotes(items,m,voice,peak));
      m.notes.sort((a,b)=>a.start-b.start);});
    // the rest of a new part gets whole-bar rests, so its empty bars read as silent rather than unfinished
    if(newPart)p.measures.forEach(m=>{if(!m.notes.length){const r=M.note('Rest',4,M.capacity(m),0);r.voice='1';r.staff='1';m.notes.push(r);}});
    let kept='';
    if($('mic-keep').checked){
      const id='take-'+M.uid().replace(/[^\w-]/g,'').slice(0,40),wav=P.wav(take.samples,take.rate);
      score.recordings ||= [];score.recordings.push({id,name:`${p.name} · bar ${at+1}`,bar:at,lead:take.lead,duration:take.samples.length/take.rate,muted:false,volume:1});
      putTake(id,wav).catch(e=>status('The recording could not be stored in this browser: '+e.message,true));kept=' The recording plays along with the score; manage it under Recordings in the edit panel.';
    }
    partIndex=score.parts.indexOf(p);measureIndex=at;selected=null;
    dialog.close();commit();
    status(`Inserted ${ev.length} recorded note${ev.length===1?'':'s'} into ${p.name} from bar ${at+1}${newPart?'':` (voice ${voice})`}.${kept} Undo removes them.`);
  }
  $('mic-insert').onclick=insert;

  /* ---------- recordings playing along with the score ---------- */
  let playingTakes=[];
  window.ScoreHooks=window.ScoreHooks||{};
  const previousPlay=window.ScoreHooks.onPlay,previousStop=window.ScoreHooks.onStop;
  window.ScoreHooks.onPlay=info=>{previousPlay?.(info);if(state.recording)return;
    const takes=(score.recordings||[]).filter(r=>!r.muted);if(!takes.length)return;
    const times=new Map();for(const m of info.schedule.marks)if(!times.has(m.measure))times.set(m.measure,m.time);
    for(const r of takes){const barTime=times.get(r.bar);if(barTime===undefined)continue;
      takeBuffer(info.audio,r.id).then(buffer=>{if(!buffer||typeof playing==='undefined'||!playing)return;
        const from=info.offset-barTime+r.lead;if(from>=buffer.duration)return;
        const src=info.audio.createBufferSource(),gain=info.audio.createGain();gain.gain.value=r.volume??1;src.buffer=buffer;src.connect(gain);gain.connect(info.audio.destination);
        const when=info.started+info.offset+Math.max(0,-from),late=Math.max(0,info.audio.currentTime-when);
        src.start(when+late,Math.max(0,from)+late);playingTakes.push(src);}).catch(()=>{});}
  };
  window.ScoreHooks.onStop=()=>{previousStop?.();for(const s of playingTakes){try{s.stop();}catch{}}playingTakes=[];};

  /* ---------- recordings panel ---------- */
  const panel=make('details',{class:'panel inspect',id:'recordings-panel',open:true,hidden:true});
  panel.innerHTML='<summary>Recordings <span id="recordings-count"></span></summary><ul id="recordings-list" class="recordings-list"></ul><p class="hint">Recordings start with their bar when you play. Saved project files include them.</p>';
  ($('part-panel')||$('inspector'))?.before(panel);
  function refreshPanel(){
    const list=$('recordings-list'),takes=score.recordings||[];panel.hidden=!takes.length;$('recordings-count').textContent=takes.length?`(${takes.length})`:'';list.innerHTML='';
    takes.forEach((r,i)=>{const li=make('li');
      const name=make('span',{class:'recording-name',title:`Starts with bar ${r.bar+1} · ${r.duration.toFixed(1)} s`},`${r.name}`);
      const mute=make('label',{class:'check'});const box=make('input',{type:'checkbox'});box.checked=!r.muted;box.onchange=()=>{checkpoint();r.muted=!box.checked;commit();};mute.append(box,' Play');
      const volume=make('input',{type:'range',min:0,max:2,step:.05,value:r.volume??1,'aria-label':'Recording volume',title:'Volume'});volume.onchange=()=>{checkpoint();r.volume=Number(volume.value);commit();};
      const bar=make('input',{type:'number',min:1,value:r.bar+1,'aria-label':'Starts at bar',title:'Starts at bar'});bar.onchange=()=>{checkpoint();r.bar=Math.max(0,Number(bar.value)-1||0);commit();};
      const save=make('button',{type:'button',title:'Download as WAV'},'⬇');save.onclick=async()=>{const data=await getTake(r.id);if(!data){status('This recording is not stored in this browser.',true);return;}download(data,`${r.name.replace(/[^\w\- ]+/g,'').trim()||'recording'}.wav`,'audio/wav');};
      const remove=make('button',{type:'button',title:'Remove from the score (Undo restores it)'},'✕');remove.onclick=()=>{checkpoint();score.recordings.splice(i,1);if(!score.recordings.length)delete score.recordings;commit();status('Recording removed. Undo restores it.');};
      const row=make('div',{class:'recording-controls'});row.append(mute,make('span',{},'bar'),bar,volume,save,remove);li.append(name,row);list.append(li);});
  }
  // A saved project carries its recordings as data; move them into browser storage.
  async function absorb(){
    for(const r of score.recordings||[]){if(!r.data)continue;try{const buffer=await (await fetch(r.data)).arrayBuffer();await putTake(r.id,buffer);decoded.delete(r.id);delete r.data;persist();}catch(e){status('A saved recording could not be restored: '+e.message,true);}}
  }
  const previousRender=window.ScoreHooks.afterRender;
  window.ScoreHooks.afterRender=()=>{previousRender?.();refreshPanel();if((score.recordings||[]).some(r=>r.data))absorb();};

  // Saving a project includes the recordings' audio, so it opens with them anywhere.
  $('save').onclick=async()=>{
    if(!score.recordings?.length){download(JSON.stringify(score,null,2),filename()+'.json','application/json');return;}
    const copy=structuredClone(score);
    for(const r of copy.recordings){if(r.data)continue;const data=await getTake(r.id).catch(()=>null);if(data)r.data=await toDataURL(data);}
    download(JSON.stringify(copy),filename()+'.json','application/json');status('Saved the project with its recordings.');
  };
  window.MicRecorder={open,insert,state};
})();
