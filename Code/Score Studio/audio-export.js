/* Offline oscillator rendering, PCM WAV encoding, and a small standards-based ZIP writer. */
(function(root){
  async function renderWav(score,{wave='square',volume=.3}={}){
    const timeline=Music.timeline(score),rate=44100;
    if(!timeline.events.length)throw Error('This movement has no pitched notes to export.');
    if(timeline.duration>900)throw Error('Export is limited to 15 minutes per movement. Increase the tempo or split the score.');
    const frames=Math.ceil(timeline.duration*rate),context=new OfflineAudioContext(1,Math.max(1,frames),rate),master=Synth.master(context,volume);
    for(const n of timeline.events){
      const start=n.time,duration=Math.min(timeline.duration-start,Math.max(.018,n.seconds*(n.ids.length>1?1:n.articulation==='staccato'?.45:n.articulation==='tenuto'?1:.92)));
      Synth.note(context,master,{freq:440*2**((Music.midi(n)+(n.sounding||0)-69)/12),time:start,duration,velocity:n.velocity*(n.articulation==='accent'?1.3:1),wave:Music.partWave(score.parts[n.part],wave)});
    }
    const rendered=await context.startRendering();return encodeWav(rendered.getChannelData(0),rate);
  }
  function encodeWav(samples,rate){
    const bytes=new Uint8Array(44+samples.length*2),view=new DataView(bytes.buffer),text=(at,s)=>{for(let i=0;i<s.length;i++)view.setUint8(at+i,s.charCodeAt(i));};
    text(0,'RIFF');view.setUint32(4,bytes.length-8,true);text(8,'WAVE');text(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);text(36,'data');view.setUint32(40,samples.length*2,true);
    for(let i=0;i<samples.length;i++){const v=Math.max(-1,Math.min(1,samples[i]));view.setInt16(44+i*2,Math.round(v*(v<0?32768:32767)),true);}return bytes;
  }
  const table=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
  function crc32(bytes){let crc=0xffffffff;for(const b of bytes)crc=table[(crc^b)&255]^(crc>>>8);return (crc^0xffffffff)>>>0;}
  function zip(files){
    const chunks=[],directory=[];let offset=0;
    for(const file of files){const name=new TextEncoder().encode(file.name),data=file.data,crc=crc32(data),local=new Uint8Array(30+name.length),l=new DataView(local.buffer);
      l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(6,0x800,true);l.setUint32(14,crc,true);l.setUint32(18,data.length,true);l.setUint32(22,data.length,true);l.setUint16(26,name.length,true);local.set(name,30);chunks.push(local,data);
      const central=new Uint8Array(46+name.length),c=new DataView(central.buffer);c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x800,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,name.length,true);c.setUint32(42,offset,true);central.set(name,46);directory.push(central);offset+=local.length+data.length;
    }
    const size=directory.reduce((v,d)=>v+d.length,0),end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,size,true);e.setUint32(16,offset,true);return new Blob([...chunks,...directory,end],{type:'application/zip'});
  }
  async function encodeOgg(wav){
    if(location.protocol==='file:')throw Error('Ogg export uses the local encoder. Open the app with Start Studio.cmd, or choose WAV.');
    const response=await fetch('api/audio/ogg',{method:'POST',headers:{'Content-Type':'audio/wav'},body:wav});if(!response.ok){const result=await response.json().catch(()=>({error:'The local Ogg encoder is unavailable. Choose WAV or start the local app.'}));throw Error(result.error);}return new Uint8Array(await response.arrayBuffer());
  }
  root.AudioExport={renderWav,encodeWav,encodeOgg,zip,crc32};
})(window);
