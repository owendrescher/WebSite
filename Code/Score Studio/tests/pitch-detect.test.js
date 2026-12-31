// Microphone transcription checks with generated sound: voice-like tones in noise and hum,
// whistling, a low instrument, quarter tones, repeated notes, tempo and bar layout.
const assert=require('assert');const P=require('../pitch-detect.js');
const RATE=44100;let seed=7;const rand=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648*2-1;};
function render(notes,{bpm=100,lead=1,noise=.02,hum=0,harmonics=[1,.5,.3,.2],vibrato=.25,tail=.5}={}){
  const beat=60/bpm,end=lead+Math.max(...notes.map(n=>n.at+n.len))*beat+tail,out=new Float32Array(Math.ceil(end*RATE));
  for(let i=0;i<out.length;i++)out[i]=noise*rand()+hum*Math.sin(2*Math.PI*60*i/RATE);
  for(const n of notes){const f0=440*2**((n.midi-69)/12),s=Math.floor((lead+n.at*beat)*RATE),len=Math.floor(n.len*beat*.9*RATE);let phase=0;
    for(let i=0;i<len&&s+i<out.length;i++){const t=i/RATE,env=Math.min(1,t/.02,(len-i)/RATE/.03),f=f0*2**(vibrato*Math.sin(2*Math.PI*5.5*t)/12);phase+=2*Math.PI*f/RATE;
      let v=0;harmonics.forEach((a,h)=>{v+=a*Math.sin((h+1)*phase);});out[s+i]+=.25*env*v;}}
  return out;
}
const names=notes=>notes.map(n=>Math.round(n.midi));
let checks=0;const ok=(c,m)=>{assert.ok(c,m);checks++;};

{ // sung scale over background hiss and mains hum, with a count-in to learn the background
  const melody=[60,62,64,65,67,65,64,60].map((midi,i)=>({midi,at:i,len:1}));
  const sound=render(melody,{noise:.05,hum:.08});
  const notes=P.segment(P.track(sound,RATE,{source:'voice',noiseUntil:.9}));
  assert.deepStrictEqual(names(notes),[60,62,64,65,67,65,64,60],'voice pitches in noise: '+names(notes));checks++;
  const q=P.quantize(notes,{bpm:100,origin:1,grid:.5});
  assert.deepStrictEqual(q.map(n=>n.start),[0,1,2,3,4,5,6,7],'voice onsets snap to beats');checks++;
  ok(q.every(n=>n.duration===1),'legato quarter notes: '+q.map(n=>n.duration));
}
{ // whistling: a pure high tone, no count-in
  const tune=[84,86,88,91,88].map((midi,i)=>({midi,at:i*.5,len:.5}));
  const notes=P.segment(P.track(render(tune,{noise:.01,harmonics:[1],vibrato:.1,lead:.4}),RATE,{source:'whistle'}));
  assert.deepStrictEqual(names(notes),[84,86,88,91,88],'whistle pitches: '+names(notes));checks++;
}
{ // low instrument (bass line) with rich harmonics
  const line=[33,40,36,38].map((midi,i)=>({midi,at:i,len:1}));
  const notes=P.segment(P.track(render(line,{harmonics:[1,.8,.6,.5,.4,.3],vibrato:0,noise:.01}),RATE,{source:'instrument'}));
  assert.deepStrictEqual(names(notes),[33,40,36,38],'bass pitches: '+names(notes));checks++;
}
{ // quarter tones are kept apart from semitones
  const steps=[69,69.5,70,70.5].map((midi,i)=>({midi,at:i,len:1}));
  const notes=P.segment(P.track(render(steps,{vibrato:.05,noise:.005}),RATE,{source:'voice'}),{precision:.5});
  const q=P.quantize(notes,{bpm:100,origin:1,grid:1,precision:.5});
  assert.deepStrictEqual(q.map(n=>n.midi),[69,69.5,70,70.5],'quarter tones: '+notes.map(n=>n.midi.toFixed(2)));checks++;
  const semis=P.quantize(notes,{bpm:100,origin:1,grid:1,precision:1});ok(semis.every(n=>Number.isInteger(n.midi)),'semitone mode rounds');
  ok(JSON.stringify(P.spell(69.5,0))===JSON.stringify({step:'A',alter:.5,octave:4}),'A + quarter tone');
  ok(JSON.stringify(P.spell(70.5,-2))===JSON.stringify({step:'B',alter:-.5,octave:4}),'B♭ + quarter tone reads B − quarter tone');
}
{ // the same pitch sung twice with a short break is two notes
  const repeat=[{midi:67,at:0,len:1},{midi:67,at:1,len:1},{midi:67,at:2,len:2}];
  const notes=P.segment(P.track(render(repeat,{noise:.01}),RATE,{source:'voice'}));
  ok(notes.length===3,'repeated notes: '+notes.length);
}
{ // background alone (noise, hum, a cough-like burst) gives no notes
  const sound=render([{midi:60,at:0,len:.001}],{noise:.05,hum:.08,tail:3});
  for(let i=RATE;i<RATE*1.05;i++)sound[i]+=.6*rand();
  const notes=P.segment(P.track(sound,RATE,{source:'voice',noiseUntil:.9}));
  ok(notes.length===0,'background only: '+notes.length);
}
{ // free tempo: a rhythm at 90 bpm is recognised, and eighths quantize
  const rhythm=[[0,1],[1,.5],[1.5,.5],[2,1],[3,1],[4,.5],[4.5,.5],[5,1.5],[6.5,.5],[7,1]].map(([at,len],i)=>({midi:60+(i%5),at,len}));
  const notes=P.segment(P.track(render(rhythm,{bpm:90,noise:.01}),RATE,{source:'voice'}));
  const bpm=P.estimateTempo(notes,.5);ok(Math.abs(bpm-90)<=3,'tempo estimate '+bpm);
  const q=P.quantize(notes,{bpm,origin:notes[0].start,grid:.5});
  assert.deepStrictEqual(q.map(n=>n.start),[0,1,1.5,2,3,4,4.5,5,6.5,7],'eighth grid onsets: '+q.map(n=>n.start));checks++;
}
{ // triplet grid and bar layout with ties across the barline
  const q=P.quantize([{start:0,end:.2,midi:60},{start:.2,end:.4,midi:62},{start:.4,end:.6,midi:64}],{bpm:100,origin:0,grid:.5,triplets:true});
  ok(q.every(n=>Math.abs(n.duration-1/3)<1e-6),'eighth-triplet grid gives thirds of a beat');
  const bars=P.layout([{start:1,duration:4,midi:60}],[4,4]);
  ok(bars.length===2&&bars[0][0].midi===null&&bars[0][1].tie===true&&bars[1][0].tie===false&&bars[1][0].duration===1,'rest, tied note across barline, rest after');
  ok(bars[1].reduce((a,n)=>a+n.duration,0)===4,'second bar filled with rests');
  ok(P.pieces(1/3*2+.5).some(p=>p.tuplet),'triplet pieces');
}
{ // a background that gets much louder halfway through (a fan or traffic starting), no count-in
  const melody=[62,64,66,67,69,67,66,64].map((midi,i)=>({midi,at:i,len:1}));
  const sound=render(melody,{noise:.01,lead:.6});
  for(let i=Math.floor(sound.length/2);i<sound.length;i++)sound[i]+=.07*rand()+.06*Math.sin(2*Math.PI*120*i/RATE);
  const notes=P.segment(P.track(sound,RATE,{source:'voice'}));
  assert.deepStrictEqual(names(notes),[62,64,66,67,69,67,66,64],'changing background: '+names(notes));checks++;
}
{ // claps and knocks between the notes give no notes
  const melody=[{midi:65,at:0,len:1},{midi:69,at:2,len:1},{midi:72,at:4,len:1}];
  const sound=render(melody,{noise:.01});
  for(const at of [1.2+.6*1.3,1.2+.6*3.2,1.2+.6*5.4]){const s=Math.floor(at*RATE);for(let i=0;i<RATE*.06;i++)sound[s+i]+=.8*rand()*Math.exp(-i/(RATE*.012));}
  for(const f of ['light','normal','strong']){const notes=P.segment(P.track(sound,RATE,{source:'voice',filter:f}),{filter:f});
    assert.deepStrictEqual(names(notes),[65,69,72],`claps ignored (${f}): `+names(notes));checks++;}
}
{ // someone quieter in the room, between the performer's notes, is left out
  const main=[{midi:60,at:0,len:1},{midi:64,at:2,len:1},{midi:67,at:4,len:1},{midi:72,at:6,len:1}];
  const sound=render(main,{noise:.005});
  const faint=render([{midi:70,at:1,len:.8},{midi:75,at:3,len:.8},{midi:66,at:5,len:.8}],{noise:0});
  for(let i=0;i<Math.min(sound.length,faint.length);i++)sound[i]+=faint[i]*.08;
  const notes=P.segment(P.track(sound,RATE,{source:'voice'}));
  assert.deepStrictEqual(names(notes),[60,64,67,72],'quiet background voice dropped: '+names(notes));checks++;
  const light=P.segment(P.track(sound,RATE,{source:'voice',filter:'light'}),{filter:'light'});
  ok(light.length>=4,'light filter keeps at least the performer');
}
{ // a long, steady held note is not mistaken for background
  const sound=render([{midi:57,at:0,len:8}],{noise:.01,vibrato:.15});
  const notes=P.segment(P.track(sound,RATE,{source:'voice'}));
  ok(notes.length===1&&notes[0].end-notes[0].start>4,'held note survives: '+notes.map(n=>(n.end-n.start).toFixed(2)));
}
console.log(`PASS: ${checks} microphone transcription checks`);
