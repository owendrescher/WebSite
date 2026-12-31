/* Microphone transcription: pitch tracking with noise removal, note segmentation,
   tempo estimation and quantization. Pure functions (no DOM), so they run in tests.

   Noise handling, in order:
   1. the browser's own echo cancellation (and, for voice, noise suppression);
   2. a band limit for the chosen source (removes hum, rumble and hiss outside it);
   3. spectral subtraction of the background: learnt from the count-in (or the
      quietest part of the take) and kept up to date during the take, so a fan,
      traffic or a TV that starts or gets louder is removed too;
   4. a periodicity (clarity) test and a tonality test: only clearly pitched frames
      count, so claps, knocks and breath noise are rejected;
   5. a loudness gate with hysteresis (a sound must rise clearly above the
      background to start a note, and only ends once it falls back), median
      smoothing and a minimum note length;
   6. a foreground test: notes far quieter than the performer's own are dropped
      as background (another person, a distant instrument).
   The filter strength (light / normal / strong) scales all of these. */
(function(root){
  const SOURCES={
    voice:{label:'Voice',min:65,max:1100,clarity:.72,suppression:true},
    whistle:{label:'Whistle',min:450,max:4200,clarity:.8,suppression:false},
    instrument:{label:'Instrument',min:38,max:4200,clarity:.75,suppression:false}
  };

  // Filter strength: how readily sound counts as the performer rather than background.
  const FILTERS={light:{sensitivity:.75,foreground:.04,flatness:.5},normal:{sensitivity:.5,foreground:.1,flatness:.4},strong:{sensitivity:.25,foreground:.18,flatness:.3}};

  function fft(re,im){ // in place, radix-2
    const n=re.length;
    for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]];}}
    for(let len=2;len<=n;len<<=1){const ang=-2*Math.PI/len,wr=Math.cos(ang),wi=Math.sin(ang);
      for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let k=0;k<len/2;k++){const a=i+k,b=a+len/2,tr=re[b]*cr-im[b]*ci,ti=re[b]*ci+im[b]*cr;re[b]=re[a]-tr;im[b]=im[a]-ti;re[a]+=tr;im[a]+=ti;const nr=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=nr;}}}
  }

  // Low-pass then decimate to ~22–24 kHz: enough for a 4 kHz whistle, cheaper to analyse.
  function downsample(samples,rate){
    const factor=Math.max(1,Math.floor(rate/20000));if(factor===1)return {data:Float32Array.from(samples),rate};
    const taps=31,half=(taps-1)/2,cut=.45/factor,h=new Float32Array(taps);let sum=0;
    for(let i=0;i<taps;i++){const x=i-half,sinc=x===0?2*cut:Math.sin(2*Math.PI*cut*x)/(Math.PI*x);h[i]=sinc*(.54-.46*Math.cos(2*Math.PI*i/(taps-1)));sum+=h[i];}
    const out=new Float32Array(Math.floor(samples.length/factor));
    for(let o=0;o<out.length;o++){const c=o*factor;let acc=0;for(let k=0;k<taps;k++){const idx=c+k-half;if(idx>=0&&idx<samples.length)acc+=samples[idx]*h[k];}out[o]=acc/sum;}
    return {data:out,rate:rate/factor};
  }

  const median=values=>{if(!values.length)return 0;const s=[...values].sort((a,b)=>a-b),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2;};
  const percentile=(values,p)=>{if(!values.length)return 0;const s=[...values].sort((a,b)=>a-b);return s[Math.min(s.length-1,Math.max(0,Math.floor(p*(s.length-1))))];};
  const toMidi=f=>69+12*Math.log2(f/440);

  /* Pitch track: [{time, midi|null, clarity, level}] every 10 ms.
     options: source (voice|whistle|instrument), noiseUntil (seconds of count-in to learn
     the background from), sensitivity 0..1 (higher accepts quieter, less clear sound). */
  function track(samples,sampleRate,options={}){
    const source=SOURCES[options.source]||SOURCES.voice,filter=FILTERS[options.filter]||FILTERS.normal,sensitivity=options.sensitivity??filter.sensitivity;
    const {data,rate}=downsample(samples,sampleRate);
    const N=1024,size=2048,hop=Math.round(rate/100),count=Math.max(0,Math.floor((data.length-N)/hop)+1);
    const minLag=Math.max(2,Math.floor(rate/source.max)),maxLag=Math.min(N-2,Math.ceil(rate/source.min));
    const lowBin=Math.floor(source.min*.7*size/rate),highBin=Math.min(size/2,Math.ceil(Math.min(rate/2,source.max*4+1000)*size/rate));
    const spectra=[],energies=[];
    const re=new Float64Array(size),im=new Float64Array(size);
    for(let f=0;f<count;f++){ // power spectra of the zero-padded frames
      re.fill(0);im.fill(0);let e=0;const at=f*hop;
      for(let i=0;i<N;i++){const v=data[at+i];re[i]=v;e+=v*v;}
      fft(re,im);const power=new Float32Array(size/2+1);for(let k=0;k<=size/2;k++)power[k]=re[k]*re[k]+im[k]*im[k];
      spectra.push(power);energies.push(e);
    }
    // Background profile: the count-in if there is one, else the quietest 15% of the take.
    const noiseFrames=[];const until=Math.floor((options.noiseUntil||0)*100);
    if(until>=8)for(let f=0;f<Math.min(until,count);f++)noiseFrames.push(f);
    else{const order=energies.map((e,i)=>[e,i]).sort((a,b)=>a[0]-b[0]);for(const [,i] of order.slice(0,Math.max(1,Math.floor(count*.15))))noiseFrames.push(i);}
    const profile=new Float32Array(size/2+1);
    if(noiseFrames.length)for(let k=0;k<=size/2;k++)profile[k]=median(noiseFrames.map(f=>spectra[f][k]));
    let noiseEnergy=noiseFrames.length?median(noiseFrames.map(f=>energies[f])):0;
    // A take with no quiet stretch has no background sample: don't subtract the music itself.
    if(until<8&&noiseEnergy>.1*percentile(energies,.9)){profile.fill(0);noiseEnergy=0;}
    const over=1.5+ (1-sensitivity), clarityMin=source.clarity-(sensitivity-.5)*.2, floor=1e-4*percentile(energies,.95);
    // Running background (minimum statistics): per frequency, the lowest smoothed power
    // over the last ~4 s, tracked in blocks of 25 frames. It follows a background that
    // changes during the take; a held note is not mistaken for it because pitch moves.
    const block=25,blocks=16,smooth=new Float32Array(size/2+1),mins=[];let current=null,running=new Float32Array(size/2+1),energyMin=[],energyCurrent=Infinity,runningEnergy=noiseEnergy;
    const frames=[];let open=false;
    for(let f=0;f<count;f++){
      const power=spectra[f],raw=energies[f];
      for(let k=0;k<=size/2;k++)smooth[k]=f?.8*smooth[k]+.2*power[k]:power[k];
      if(f%block===0){if(current){mins.push(current);energyMin.push(energyCurrent);if(mins.length>blocks){mins.shift();energyMin.shift();}}current=Float32Array.from(smooth);energyCurrent=raw;}
      else{for(let k=0;k<=size/2;k++)if(smooth[k]<current[k])current[k]=smooth[k];energyCurrent=Math.min(energyCurrent,raw);}
      if(mins.length>=2){ // enough history: the background is the larger of what was learnt and what is heard now
        for(let k=0;k<=size/2;k++){let m=current[k];for(const b of mins)if(b[k]<m)m=b[k];running[k]=Math.max(profile[k],1.5*m);}
        runningEnergy=Math.max(noiseEnergy,1.5*Math.min(energyCurrent,...energyMin));
      }else running.set(profile);
      const gate=Math.max(runningEnergy*(2+6*(1-sensitivity)),floor),gateOpen=open?gate:gate*1.6;
      re.fill(0);im.fill(0);let kept=0,total=0,logSum=0,bins=0;
      for(let k=0;k<=size/2;k++){total+=power[k];if(k<lowBin||k>highBin)continue;const v=Math.max(power[k]-over*running[k],.02*power[k]);re[k]=v;if(k&&k<size/2)re[size-k]=v;kept+=v;logSum+=Math.log(v+1e-20);bins++;}
      const time=(f*hop+N/2)/rate,level=raw/N;
      // spectral flatness near 1 means noise-like (a clap, a knock, breath); a tone is near 0
      const flatness=bins&&kept>0?Math.exp(logSum/bins)/(kept/bins):1;
      if(raw<=1e-9||raw<gateOpen||kept<.25*total||flatness>filter.flatness){open=false;frames.push({time,midi:null,clarity:0,level});continue;}
      fft(re,im); // inverse via forward transform of a real, even spectrum: autocorrelation
      const r0=re[0],scale=r0/raw;
      // McLeod normalised square difference with the denoised autocorrelation.
      let m=2*raw;const x=data.subarray(f*hop,f*hop+N),nsdf=new Float64Array(maxLag+2);
      for(let tau=0;tau<=maxLag+1;tau++){if(tau){m-=x[tau-1]*x[tau-1]+x[N-tau]*x[N-tau];}nsdf[tau]=m>0?2*re[tau]/(m*scale):0;}
      let best=-1,bestValue=0,peaks=[];
      for(let tau=minLag;tau<=maxLag;tau++)if(nsdf[tau]>0&&nsdf[tau]>=nsdf[tau-1]&&nsdf[tau]>nsdf[tau+1])peaks.push(tau);
      const top=Math.max(0,...peaks.map(t=>nsdf[t]));
      for(const tau of peaks)if(nsdf[tau]>=.88*top){best=tau;bestValue=nsdf[tau];break;}
      if(best<0||bestValue<clarityMin){open=false;frames.push({time,midi:null,clarity:bestValue,level});continue;}
      open=true;
      const a=nsdf[best-1],b=nsdf[best],c=nsdf[best+1],shift=(a-c)/(2*(a-2*b+c)||1),lag=best+(Number.isFinite(shift)?Math.max(-.5,Math.min(.5,shift)):0);
      frames.push({time,midi:toMidi(rate/lag),clarity:bestValue,level});
    }
    return frames;
  }

  /* Notes from a pitch track: [{start, end, midi, level}] in seconds; midi is fractional. */
  function segment(frames,options={}){
    const minLength=options.minLength??.07,jump=options.precision===.5?.4:.7;
    const pitch=frames.map(f=>f.midi);
    // fill dropouts of up to 30 ms inside a sound, then smooth with a 5-frame median
    for(let i=1;i<pitch.length;i++)if(pitch[i]===null&&pitch[i-1]!==null){let j=i;while(j<pitch.length&&pitch[j]===null&&j-i<3)j++;if(j<pitch.length&&pitch[j]!==null&&j-i<=3&&Math.abs(pitch[j]-pitch[i-1])<jump)for(let k=i;k<j;k++)pitch[k]=(pitch[i-1]+pitch[j])/2;}
    const smooth=pitch.map((p,i)=>{if(p===null)return null;const w=pitch.slice(Math.max(0,i-2),i+3).filter(v=>v!==null);return median(w);});
    const notes=[];let current=null;
    const close=end=>{if(!current)return;current.end=end;const body=current.values.slice(Math.floor(current.values.length*.2));current.midi=median(body.length?body:current.values);current.level=median(current.levels);if(current.end-current.start>=minLength)notes.push({start:current.start,end:current.end,midi:current.midi,level:current.level});current=null;};
    for(let i=0;i<frames.length;i++){
      const p=smooth[i],t=frames[i].time;
      if(p===null){close(t);continue;}
      if(current){
        const centre=median(current.values.slice(-12));
        // a sustained move of more than about half a step (a quarter step in quarter-tone mode) starts a new note
        const ahead=smooth.slice(i,i+4);const moved=ahead.length>=3&&ahead.every(v=>v!==null&&Math.abs(v-centre)>jump);
        // re-attack on the same pitch: level dips then rises sharply
        const levels=current.levels,peak=Math.max(...levels),peakAt=levels.indexOf(peak),dip=peakAt<levels.length-1?Math.min(...levels.slice(peakAt+1)):peak;
        const reattack=levels.length>6&&dip<.3*peak&&frames[i].level>3*dip&&frames[i].level>.5*peak;
        if(moved||reattack)close(t);
      }
      if(!current)current={start:t,values:[],levels:[]};
      current.values.push(p);current.levels.push(frames[i].level);
    }
    close(frames.length?frames.at(-1).time+.01:0);
    // Foreground: much quieter than the performer's own notes means background.
    const filter=FILTERS[options.filter]||FILTERS.normal;
    if(notes.length>2){const loud=percentile(notes.map(n=>n.level),.75);return notes.filter(n=>n.level>=filter.foreground*loud);}
    return notes;
  }

  /* Beats per minute from note onsets (free-tempo takes): the tempo whose grid the
     onsets fit best, favouring moderate tempi. */
  function estimateTempo(notes,grid=.5){
    const onsets=notes.map(n=>n.start);if(onsets.length<3)return 100;
    const origin=onsets[0];let best={bpm:100,score:Infinity};
    for(let bpm=45;bpm<=210;bpm+=.5){
      const unit=60/bpm*grid;let err=0;
      for(const t of onsets){const q=(t-origin)/unit,d=q-Math.round(q);err+=d*d;}
      err/=onsets.length;
      // onsets on whole beats are more likely than on subdivisions; prefer 70–140 bpm
      let offbeat=0;for(const t of onsets){const q=(t-origin)/(60/bpm);offbeat+=Math.abs(q-Math.round(q))>.2?1:0;}
      const score=err*12+offbeat/onsets.length*.05+.06*Math.abs(Math.log2(bpm/100));
      if(score<best.score)best={bpm,score};
    }
    return Math.round(best.bpm);
  }

  /* Quantize to the chosen grid. origin: seconds of beat 0. grid in quarter beats
     (1, .5, .25, .125); triplets: use 2/3 of it. precision: 1 = semitones, .5 = quarter tones.
     Returns [{start, duration, midi}] in quarter beats; overlaps trimmed, tiny gaps closed. */
  function quantize(notes,{bpm,origin=0,grid=.5,triplets=false,precision=1}){
    const unit=triplets?grid*2/3:grid,beat=60/bpm,snap=v=>Math.round(v/unit)*unit,out=[];
    for(const n of notes){
      const start=Math.max(0,snap((n.start-origin)/beat));let end=snap((n.end-origin)/beat);if(end<=start)end=start+unit;
      const midi=Math.round(n.midi/precision)*precision;
      const previous=out.at(-1);
      if(previous&&Math.abs(previous.start-start)<1e-9){ // two notes on one grid point: keep the longer one
        if(end-start>previous.duration)Object.assign(previous,{duration:end-start,midi});continue;}
      out.push({start,duration:end-start,midi,level:n.level});
    }
    for(let i=0;i<out.length-1;i++){const gap=out[i+1].start-(out[i].start+out[i].duration);if(gap<0||gap<=unit+1e-9)out[i].duration=out[i+1].start-out[i].start;}
    return out.map(n=>({...n,start:+n.start.toFixed(6),duration:+n.duration.toFixed(6)})).filter(n=>n.duration>1e-6);
  }

  // Note lengths a score can show: plain and dotted values, then triplet values.
  const PLAIN=[4,3,2,1.5,1,.75,.5,.375,.25,.1875,.125,.0625],TRIPLET=[8/3,4/3,2/3,1/3,1/6,1/12];
  function pieces(length){
    const whole=(v,unit)=>Math.abs(v/unit-Math.round(v/unit))<1e-4;
    // the largest straight part (in 64ths) whose remainder is a whole number of triplet units
    const split=plain=>{const out=[];let left=plain;
      for(const v of PLAIN)while(left>=v-1e-6){out.push({value:v,tuplet:false});left-=v;}
      left=length-plain;
      for(const v of TRIPLET)while(left>=v-1e-6){out.push({value:v,tuplet:true});left-=v;}
      return out;};
    // fewest pieces; among equals, the most written as plain values
    let best=null;
    for(let plain=Math.floor(length*16+1e-6)/16;plain>=-1e-9;plain-=1/16){
      if(!whole(length-plain,1/12))continue;const option=split(Math.max(0,plain));if(!best||option.length<best.length)best=option;}
    return best||split(length);
  }

  // Spelling of a (possibly quarter-tone) MIDI value in a key: {step, alter, octave}.
  function spell(value,fifths=0){
    const SHARP=[['C',0],['C',1],['D',0],['D',1],['E',0],['F',0],['F',1],['G',0],['G',1],['A',0],['A',1],['B',0]];
    const FLAT=[['C',0],['D',-1],['D',0],['E',-1],['E',0],['F',0],['G',-1],['G',0],['A',-1],['A',0],['B',-1],['B',0]];
    const base=Math.floor(value+1e-9),quarter=value-base>.25?.5:0,pc=((base%12)+12)%12;
    let [step,alter]=(fifths<0?FLAT:SHARP)[pc],octave=Math.floor(base/12)-1;
    if(quarter&&alter===-1){alter=-.5;} // D♭ + ¼ tone reads better as D − ¼ tone
    else alter+=quarter;
    return {step,alter,octave};
  }

  /* Lay quantized notes into bars. capacities: quarter beats per bar from the insert bar on.
     Returns per bar [{start, duration, midi|null, tie, tuplet}], with rests filling gaps
     from the first bar's beginning to the end of the last written bar. */
  function layout(events,capacities){
    const total=events.length?Math.max(...events.map(e=>e.start+e.duration)):0,bars=[];let at=0,index=0;
    while(at<total-1e-9){const cap=capacities[Math.min(index,capacities.length-1)]||4;bars.push({from:at,to:at+cap,items:[]});at+=cap;index++;}
    const place=(start,end,midi,level)=>{ // split at barlines, then into notatable values
      for(const bar of bars){const s=Math.max(start,bar.from),e=Math.min(end,bar.to);if(e-s<1e-9)continue;
        let t=s;const parts=pieces(e-s);
        parts.forEach((p,i)=>{bar.items.push({start:+(t-bar.from).toFixed(6),duration:p.value,midi,level,tuplet:p.tuplet,tie:midi!==null&&(i<parts.length-1||e<end-1e-9)});t+=p.value;});}
    };
    let cursor=0;
    for(const e of events){if(e.start>cursor+1e-9)place(cursor,e.start,null);place(e.start,e.start+e.duration,e.midi,e.level);cursor=Math.max(cursor,e.start+e.duration);}
    if(bars.length&&cursor<bars.at(-1).to-1e-9)place(cursor,bars.at(-1).to,null);
    return bars.map(b=>b.items);
  }

  // 16-bit mono WAV for keeping a take.
  function wav(samples,rate){
    const buffer=new ArrayBuffer(44+samples.length*2),view=new DataView(buffer),text=(o,s)=>{for(let i=0;i<s.length;i++)view.setUint8(o+i,s.charCodeAt(i));};
    text(0,'RIFF');view.setUint32(4,36+samples.length*2,true);text(8,'WAVE');text(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);
    view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);text(36,'data');view.setUint32(40,samples.length*2,true);
    for(let i=0;i<samples.length;i++)view.setInt16(44+i*2,Math.max(-1,Math.min(1,samples[i]))*32767,true);
    return buffer;
  }

  const api={SOURCES,FILTERS,track,segment,estimateTempo,quantize,pieces,spell,layout,wav,toMidi};
  root.PitchDetect=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
