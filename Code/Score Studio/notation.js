/* Page layout and interactive SVG engraving. No remote fonts or rendering services. */
(function(root){
  const M=root.Music,NS='http://www.w3.org/2000/svg';
  function el(tag,attrs={},text){const node=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);if(text!==undefined)node.textContent=text;return node;}
  // Accidentals, including quarter tones: a one-stroke sharp (+¼), three-stroke sharp (+¾), mirrored flat (−¼), flat + mirrored flat (−¾).
  function accidentalGlyph(alter,x,y){
    const plain={'-2':'𝄫','-1':'♭',0:'♮',1:'♯',2:'𝄪'}[alter];if(plain)return el('text',{x,y:y+5,'font-size':17,class:'accidental'},plain);
    const g=el('g',{class:`accidental quarter-tone`,'data-alter':alter});
    if(alter>0){const strokes=alter===.5?[x+4]:[x+1,x+4,x+7];
      for(const sx of strokes)g.append(el('line',{x1:sx,x2:sx,y1:y-9,y2:y+9,stroke:'currentColor','stroke-width':1.1}));
      for(const dy of [-3,3])g.append(el('line',{x1:x-1,x2:x+(alter===.5?9:10),y1:y+dy+1.5,y2:y+dy-1.5,stroke:'currentColor','stroke-width':2.4}));}
    else{const mirrored=el('text',{x:-(x+(alter===-1.5?10:8)),y:y+5,'font-size':17,transform:'scale(-1,1)'},'♭');g.append(mirrored);if(alter===-1.5)g.append(el('text',{x:x-1,y:y+5,'font-size':17},'♭'));}
    return g;
  }
  const degree=n=>n.octave*7+'CDEFGAB'.indexOf(n.step);
  const pitchY=(n,clef)=>n.step==='Rest'?20:40-(degree(n)-({treble:30,bass:18,alto:24,tenor:22}[clef]))*5;
  function grouping(measures){const systems=[];let row=[],weight=0;for(let i=0;i<measures.length;i++){const m=measures[i],onsets=new Set(m.notes.map(n=>n.start)).size,w=Math.max(165,55+onsets*21);if(row.length&&weight+w>840){systems.push(row);row=[];weight=0;}row.push({index:i,weight:w});weight+=w;}if(row.length)systems.push(row);return systems;}
  function render(container,score,partIndex,selected,handlers){
    container.replaceChildren();const positions=new Map(),nodes=new Map(),part=score.parts[partIndex],systems=grouping(part.measures);
    // Large ensembles can flag dozens of parts in one bar. Show this part first,
    // then at most two others; a summary notice opens the next flagged part.
    const REVIEW_ROWS=3,issueCache=new Map();
    const issuesAt=mi=>{if(issueCache.has(mi))return issueCache.get(mi);
      const all=score.parts.flatMap((p,pi)=>{const m=p.measures[mi];return m&&!M.isShort(m)&&Math.abs(M.extent(m)-M.capacity(m))>.001?[{m,pi}]:[];}).sort((a,b)=>(b.pi===partIndex)-(a.pi===partIndex)||a.pi-b.pi);
      const shown=all.length>REVIEW_ROWS?[...all.slice(0,REVIEW_ROWS-1),{...all[REVIEW_ROWS-1],more:all.length-(REVIEW_ROWS-1)}]:all;issueCache.set(mi,shown);return shown;};
    let maxIssues=1;for(let i=0;i<part.measures.length;i++)maxIssues=Math.max(maxIssues,issuesAt(i).length);
    const staves=M.staffIds(part),staffGap=135,systemHeight=178+(staves.length-1)*staffGap+(maxIssues-1)*34;
    const systemsPerPage=Math.max(1,Math.floor(1068/systemHeight)),pageCount=Math.max(1,Math.ceil(systems.length/systemsPerPage));
    for(let page=0;page<pageCount;page++){
      const sheet=el('svg',{class:'score-page',viewBox:'0 0 1000 1340',role:'group','aria-label':`Score page ${page+1}`});
      sheet.append(el('rect',{width:1000,height:1340,fill:'#fffefb'}));
      sheet.append(el('text',{x:500,y:64,'text-anchor':'middle','font-size':25,'font-family':'Georgia,serif',fill:'#26382e'},score.title));
      sheet.append(el('text',{x:70,y:105,'font-size':13,fill:'#61715d'},`${score.parts.length>1?M.voiceLabel(score,partIndex):part.name}${score.parts.length>1&&!/^voice(?:\s*\d+)?$/i.test(part.name)?' · '+part.name:''}`));
      sheet.append(el('text',{x:930,y:105,'text-anchor':'end','font-size':13,fill:'#61715d'},score.composer||''));
      sheet.append(el('text',{x:500,y:1308,'text-anchor':'middle','font-size':12,fill:'#8b9386'},`${page+1} / ${pageCount}`));
      container.append(sheet);
      for(let row=0;row<systemsPerPage;row++){
        const system=systems[page*systemsPerPage+row];if(!system)break;
        const systemTop=190+row*systemHeight,total=system.reduce((v,m)=>v+m.weight,0);
        if(staves.length>1){sheet.append(el('line',{class:'grand-staff-connector',x1:67,x2:67,y1:systemTop,y2:systemTop+(staves.length-1)*staffGap+40,stroke:'#596550','stroke-width':2}));sheet.append(el('path',{class:'grand-staff-brace',d:`M61 ${systemTop} Q42 ${systemTop} 51 ${systemTop+40} Q61 ${systemTop+70} 43 ${systemTop+((staves.length-1)*staffGap+40)/2} Q61 ${systemTop+(staves.length-1)*staffGap-30} 51 ${systemTop+(staves.length-1)*staffGap} Q42 ${systemTop+(staves.length-1)*staffGap+40} 61 ${systemTop+(staves.length-1)*staffGap+40}`,fill:'none',stroke:'#596550','stroke-width':2}));}
        for(const [staffIndex,staff] of staves.entries()){
        const top=systemTop+staffIndex*staffGap;let left=70;
        const systemRight=930;
        for(let line=0;line<5;line++)sheet.append(el('line',{x1:70,x2:systemRight,y1:top+line*10,y2:top+line*10,stroke:'#777f70','stroke-width':.8}));
        for(let si=0;si<system.length;si++){
          const item=system[si],mi=item.index,whole=part.measures[mi],prior=part.measures[mi-1],m={...whole,clef:M.staffClef(whole,staff),notes:whole.notes.filter(n=>(n.staff||'1')===staff),dynamics:(whole.dynamics||[]).filter(d=>!d.staff||d.staff===staff),wedges:(whole.wedges||[]).filter(w=>!w.staff||w.staff===staff)},previous=prior?{...prior,clef:M.staffClef(prior,staff,Infinity)}:null,width=item.weight/total*860;
          const clefChange=!previous||m.clef!==previous.clef,timeChange=!previous||m.beats!==previous.beats||m.beatType!==previous.beatType;
          const anyClefChange=!prior||staves.some(s=>M.staffClef(whole,s)!==M.staffClef(prior,s,Infinity));
          const leadingGrace=Math.max(0,...staves.map(s=>whole.notes.filter(n=>n.grace&&n.staff===s&&n.start<1e-6).length));
          const header=(si===0||anyClefChange?40:0)+(timeChange?25:0)+(si===0||m.fifths!==previous?.fifths?Math.abs(m.fifths)*9:0)+leadingGrace*14;
          const startX=left+header+18,endX=left+width-16,span=M.span(whole),beatWidth=(endX-startX)/span;
          const pos={svg:sheet,measure:mi,left,width,startX,endX,beatWidth,span,top:systemTop,bottom:systemTop+(staves.length-1)*staffGap+40,page};if(staffIndex===0)positions.set(mi,pos);
          if(staffIndex===0){const label=el('g',{class:'measure-number',role:'button',tabindex:0,'data-measure':mi,'aria-label':`Play from measure ${mi+1}`});label.append(el('rect',{x:left-2,y:top-39,width:36,height:25,fill:'transparent'}),el('text',{x:left+3,y:top-22,'font-size':12,fill:'#527762'},whole.label??mi+1));label.onclick=e=>{e.stopPropagation();if(e.shiftKey)handlers.selectMeasure?.(mi);else handlers.playMeasure?.(mi);};if(M.isFree(whole)){const tag=el('text',{class:'cadenza-label',x:left+width-6,y:top-22,'text-anchor':'end','font-size':11,'font-style':'italic',fill:'#7a6a9a'},'cadenza · free length');tag.append(el('title',{},'This bar is a cadenza: it lasts as long as its notes instead of following the time signature. Change it under Measure length.'));sheet.append(tag);}label.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();if(e.shiftKey)handlers.selectMeasure?.(mi);else handlers.playMeasure?.(mi);}};sheet.append(label);}
          if(si===0||clefChange){const clefY={bass:34,treble:42,alto:35,tenor:25}[m.clef];sheet.append(el('text',{x:left+4,y:top+clefY,'font-size':45,'font-family':'Segoe UI Symbol,serif',fill:'#26382e'},({bass:'𝄢',treble:'𝄞',alto:'𝄡',tenor:'𝄡'})[m.clef]));}
          let hx=left+(si===0||clefChange?40:3);
          if(si===0||m.fifths!==previous?.fifths){const order=m.fifths>0?['F','C','G','D','A','E','B']:['B','E','A','D','G','C','F'];for(let k=0;k<Math.abs(m.fifths);k++){let octave=m.clef==='bass'?3:4;let y=pitchY({step:order[k],octave},m.clef);while(y>35){octave++;y-=35;}while(y<0){octave--;y+=35;}sheet.append(el('text',{x:hx,y:top+y+5,'font-size':19},m.fifths>0?'♯':'♭'));hx+=9;}}
          if(timeChange){const meter=el('g',{class:'time-signature',role:'button',tabindex:0,'data-measure':mi,'aria-label':`Edit time signature ${m.beats}/${m.beatType}, measure ${mi+1}`});meter.append(el('rect',{x:hx-3,y:top-5,width:30,height:48,fill:'transparent'}),el('text',{x:hx+2,y:top+15,'font-size':20,'font-family':'Georgia'},m.beats),el('text',{x:hx+2,y:top+36,'font-size':20,'font-family':'Georgia'},m.beatType));meter.onclick=e=>{e.stopPropagation();handlers.editMeter?.(mi);};meter.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();handlers.editMeter?.(mi);}};sheet.append(meter);}
          if(staffIndex===0&&mi===0){const tm=score.tempoMark,glyph=tm?.unit?({whole:'𝅝',half:'𝅗𝅥',quarter:'♩',eighth:'♪','16th':'𝅘𝅥𝅯'})[tm.unit]||'♩':'♩',value=tm?.value?Number((tm.value*score.tempo/tm.bpm).toFixed(1)):score.tempo;sheet.append(el('text',{x:startX,y:top-38,'font-size':15,'font-family':'Segoe UI Symbol,serif'},`${glyph}${tm?.dots?'·':''} = ${value}`));}
          for(const t of m.tempos)if(staffIndex===0&&(mi!==0||t.start!==0))sheet.append(el('text',{x:startX+t.start*beatWidth,y:top-37,'font-size':12},`♩ = ${Math.round(t.bpm*score.tempo/(part.measures.flatMap(m=>m.tempos)[0]?.bpm||score.tempo))}`));
          const plan=M.beamPlan(m),stems=new Map(),beamLines=[];
          for(const [wi,w] of (whole.words||[]).entries())if((w.staff?w.staff===staff:staffIndex===0)){const text=el('text',{class:'score-direction',x:startX+w.start*beatWidth,y:top-58-wi*14,'font-size':11,'font-style':'italic',role:'button',tabindex:0},w.text);text.onclick=()=>handlers.editText?.(mi,wi);text.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();handlers.editText?.(mi,wi);}};sheet.append(text);}
          for(const d of m.dynamics||[])if(d.label)sheet.append(el('text',{x:startX+d.start*beatWidth,y:top+66,'font-size':15,'font-style':'italic','font-family':'Georgia,serif'},d.label));
          for(const w of m.wedges||[])if(['crescendo','diminuendo'].includes(w.type))sheet.append(el('text',{x:startX+w.start*beatWidth,y:top+82,'font-size':11,'font-style':'italic'},w.type==='crescendo'?'cresc.':'dim.'));
          const graceOffsets=new Map();for(const n of m.notes.filter(n=>n.grace)){const peers=m.notes.filter(v=>v.grace&&v.voice===n.voice&&Math.abs(v.start-n.start)<1e-6);graceOffsets.set(n.id,-14*(peers.length-peers.indexOf(n)));}
          const x=n=>startX+n.start*beatWidth+(graceOffsets.get(n.id)||0),y=n=>top+pitchY(n,M.staffClef(whole,staff,n.start));
          for(const c of (whole.clefChanges||[]).filter(c=>c.staff===staff)){const glyph=el('text',{class:'clef-change',x:startX+c.start*beatWidth-22,y:top+({bass:27,treble:33,alto:28,tenor:18}[c.clef]),'font-size':30,'font-family':'Segoe UI Symbol,serif',fill:'#26382e'},({bass:'𝄢',treble:'𝄞',alto:'𝄡',tenor:'𝄡'})[c.clef]);glyph.append(el('title',{},`${c.clef} clef at quarter-beat offset ${c.start}`));sheet.append(glyph);}
          for(const group of plan.groups){
            const notes=group.flatMap(s=>s.notes.filter(n=>n.step!=='Rest')),forced=notes.find(n=>['up','down'].includes(n.stem))?.stem;
            const down=forced?forced==='down':notes.reduce((v,n)=>v+y(n),0)/notes.length<top+20,sign=down?1:-1,dx=down?-5.7:5.7;
            const first=group[0].notes[0],last=group.at(-1).notes[0],x0=x(first)+dx,x1=x(last)+dx;
            const slope=Math.max(-.15,Math.min(.15,(y(last)-y(first))/(x1-x0))),candidates=notes.map(n=>y(n)+sign*34-slope*(x(n)+dx-x0));
            const origin=down?Math.max(...candidates):Math.min(...candidates),by=px=>origin+slope*(px-x0);
            group.forEach((slot,i)=>{
              for(const n of slot.notes)if(n.step!=='Rest')stems.set(n.id,{x:x(n)+dx,end:by(x(n)+dx),down});
              const n=slot.notes.find(n=>plan.marks.has(n.id));if(!n)return;const sx=x(n)+dx;
              for(const [level,value] of Object.entries(plan.marks.get(n.id))){let ex=null;
                if(['begin','continue'].includes(value)&&i+1<group.length){const next=group[i+1].notes.find(n=>plan.marks.has(n.id));if(next&&['continue','end'].includes(plan.marks.get(next.id)[level]))ex=x(next)+dx;}
                if(value==='forward hook')ex=sx+Math.min(10,(i+1<group.length?x(group[i+1].notes[0])-x(n):30)/3);
                if(value==='backward hook')ex=sx-Math.min(10,(i?x(n)-x(group[i-1].notes[0]):30)/3);
                if(ex!==null){const offset=-sign*(Number(level)-1)*6;beamLines.push({x1:sx,y1:by(sx)+offset,x2:ex,y2:by(ex)+offset,level});}
              }
            });
          }
          const accidentals=new Map(),keyAlter={};const keyOrder=m.fifths>0?'FCGDAEB':'BEADGCF';for(let k=0;k<Math.abs(m.fifths);k++)keyAlter[keyOrder[k]]=m.fifths>0?1:-1;
          const graceLanes=new Map(),graceBeams=[];
          for(const n of m.notes.filter(n=>n.grace&&!n.graceChord&&n.step!=='Rest')){const key=n.voice+'/'+n.start;if(!graceLanes.has(key))graceLanes.set(key,[]);graceLanes.get(key).push(n);}
          for(const notes of graceLanes.values())if(notes.length>1&&notes.every(n=>M.beamCount(n)>0)){
            const by=Math.min(...notes.map(y))-24,levels=Math.min(...notes.map(M.beamCount));
            for(const n of notes)stems.set(n.id,{x:x(n)+5.7,end:y(n)+(by-y(n))/.65,down:false});
            for(let level=0;level<levels;level++)graceBeams.push({x1:x(notes[0])+5.7*.65,x2:x(notes.at(-1))+5.7*.65,y:by+level*4});
          }
          for(const n of [...m.notes].sort((a,b)=>a.start-b.start)){
            const nx=x(n),ny=y(n),stem=stems.get(n.id),{base,dots}=M.notation(n),g=el('g',{class:`note${n.id===selected?' selected':''}`,'data-id':n.id,tabindex:0,role:'button','aria-label':`${M.pitchName(n,true)}, ${n.grace?'grace note, zero':n.duration} beats, measure ${mi+1}`,fill:'currentColor'});
            g.style.color=n.id===selected?'#b28629':'#28372c';g.append(el('title',{},`${n.step}${n.octave} · ${n.grace?'grace note, zero':n.duration} beats. Drag vertically to change pitch; Shift-drag horizontally to change timing.`));
            g.append(el('rect',{x:nx-12,y:ny-23,width:27,height:48,fill:'transparent'}));
            // A rest filling a whole (non-pickup) bar alone in its voice is engraved as a centred whole rest, in any meter.
            const barRest=n.step==='Rest'&&!n.grace&&n.start<1e-6&&!M.isShort(whole)&&Math.abs(n.duration-M.capacity(whole))<1e-6&&m.notes.filter(v=>!v.grace&&v.voice===n.voice).length===1;
            if(barRest&&whole.multiRest>1){const x1=startX+14,x2=endX-14;g.append(el('rect',{class:'multi-rest',x:x1,y:ny-4,width:x2-x1,height:9,fill:'currentColor'}),el('line',{x1,x2:x1,y1:ny-12,y2:ny+13,stroke:'currentColor','stroke-width':1.6}),el('line',{x1:x2,x2,y1:ny-12,y2:ny+13,stroke:'currentColor','stroke-width':1.6}),el('text',{x:(x1+x2)/2,y:ny-30,'text-anchor':'middle','font-size':19,'font-weight':700,'font-family':'Georgia,serif'},whole.multiRest));}
            else if(barRest)g.append(el('text',{x:(startX+endX)/2-6,y:ny+8,'font-size':26,'font-family':'Segoe UI Symbol,serif'},'𝄻'));
            else if(n.step==='Rest')g.append(el('text',{x:nx-6,y:ny+8,'font-size':26,'font-family':'Segoe UI Symbol,serif'},base>=4?'𝄻':base>=2?'𝄼':base>=1?'𝄽':base>=.5?'𝄾':base>=.25?'𝄿':'𝅀'));
            else{
              for(let ly=top+50;ly<=ny;ly+=10)g.append(el('line',{x1:nx-10,x2:nx+10,y1:ly,y2:ly,stroke:'currentColor'}));
              for(let ly=top-10;ly>=ny;ly-=10)g.append(el('line',{x1:nx-10,x2:nx+10,y1:ly,y2:ly,stroke:'currentColor'}));
              // ledger lines for notes above or below the staff
              if(n.step!=='Rest'){for(let ly=top-10;ly>=ny-1;ly-=10)g.append(el('line',{class:'ledger-line',x1:nx-10,x2:nx+10,y1:ly,y2:ly,stroke:'currentColor','stroke-width':1}));for(let ly=top+50;ly<=ny+1;ly+=10)g.append(el('line',{class:'ledger-line',x1:nx-10,x2:nx+10,y1:ly,y2:ly,stroke:'currentColor','stroke-width':1}));}
              g.append(el('ellipse',{cx:nx,cy:ny,rx:6.2,ry:4.2,transform:`rotate(-18 ${nx} ${ny})`,fill:base>=2?'#fffefb':'currentColor',stroke:'currentColor','stroke-width':1.2}));
              if(base<4){const down=stem?stem.down:n.stem?n.stem==='down':ny<top+20,sx=stem?.x??nx+(down?-5.7:5.7),end=stem?.end??ny+(down?30:-30);g.append(el('line',{class:'note-stem',x1:sx,x2:sx,y1:ny,y2:end,stroke:'currentColor','stroke-width':1.2}));if(!stem)for(let f=0;f<M.beamCount(n);f++)g.append(el('path',{class:'note-flag',d:`M${sx},${end+(down?-1:1)*f*6} q13,${down?-7:7} 5,${down?-18:18}`,fill:'none',stroke:'currentColor','stroke-width':2}));}
              const accidentalKey=n.step+n.octave,prev=accidentals.get(accidentalKey)??keyAlter[n.step]??0;
              if(prev!==n.alter){g.append(accidentalGlyph(n.alter,nx-19,ny));accidentals.set(accidentalKey,n.alter);}
              if(n.tie){const next=m.notes.find(other=>!other.grace&&other.id!==n.id&&M.midi(other)===M.midi(n)&&(other.voice===n.voice||other.tieStop)&&Math.abs(other.start-n.start-n.duration)<1e-6),end=next?x(next)-3:pos.endX+12;g.append(el('path',{class:'note-tie',d:`M${nx+3},${ny+10} Q${(nx+end)/2},${ny+22} ${end},${ny+10}`,fill:'none',stroke:'currentColor'}));}
              if(n.start<1e-6&&prior?.notes.some(other=>other.tie&&other.staff===n.staff&&(other.voice===n.voice||n.tieStop)&&M.midi(other)===M.midi(n)&&Math.abs(other.start+other.duration-M.span(prior))<1e-6))g.append(el('path',{class:'note-tie continuation',d:`M${left+2},${ny+10} Q${(left+nx)/2},${ny+22} ${nx-3},${ny+10}`,fill:'none',stroke:'currentColor'}));
            }
            if(!barRest)for(let dot=0;dot<dots;dot++)g.append(el('circle',{cx:nx+11+dot*4,cy:ny-3,r:1.6}));
            for(const [fi,f] of (n.fingerings||[]).entries())g.append(el('text',{class:'fingering',x:nx,y:f.placement==='below'?ny+23+fi*10:ny-15-fi*10,'text-anchor':'middle','font-size':9},f.text));
            if(n.articulation)g.append(el('text',{x:nx-4,y:ny+(stem?.down?-14:-39),'font-size':14},({accent:'>',staccato:'·',tenuto:'—'})[n.articulation]||''));
            g.onclick=e=>{if(e.detail===0)handlers.select(n,mi);};g.onpointerdown=e=>handlers.drag(e,n,mi,pos,g);g.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();handlers.select(n,mi);}};
            if(n.grace){const ink=el('g',{class:'grace-ink',transform:`translate(${nx} ${ny}) scale(.65) translate(${-nx} ${-ny})`});while(g.firstChild)ink.append(g.firstChild);if(n.graceSlash)ink.append(el('line',{x1:nx-1,x2:nx+14,y1:ny-12,y2:ny-25,stroke:'currentColor','stroke-width':1.5}));g.append(ink);g.classList.add('grace-note');}
            if(n.fermata)g.append(el('text',{class:'fermata-mark',x:nx,y:Math.min(ny-48,top-18),'font-size':21,'text-anchor':'middle'},'𝄐'));
            if(n.trill)g.append(el('text',{class:'trill-mark',x:nx,y:Math.min(ny-43,top-16),'font-family':'Georgia,serif','font-style':'italic','font-weight':'bold','font-size':16,'text-anchor':'middle'},'tr'));
            sheet.append(g);nodes.set(n.id,g);
          }
          for(const b of beamLines)sheet.append(el('line',{class:'note-beam','data-level':b.level,x1:b.x1,y1:b.y1,x2:b.x2,y2:b.y2,stroke:'#28372c','stroke-width':3.8,'pointer-events':'none'}));
          for(const b of graceBeams)sheet.append(el('line',{class:'grace-beam',x1:b.x1,x2:b.x2,y1:b.y,y2:b.y,stroke:'#28372c','stroke-width':2.4,'pointer-events':'none'}));
          for(const group of M.tupletGroups(m)){
            const first=group[0],last=group.at(-1),x1=x(first)-8,x2=x(last)+8,ty=first.tupletPlacement==='below'?Math.max(top+62,...group.map(n=>y(n)+30)):Math.min(top-18,...group.map(n=>Math.min(y(n)-42,(stems.get(n.id)?.end??y(n))-14))),mid=(x1+x2)/2;
            sheet.append(el('path',{class:'tuplet-bracket',d:`M${x1} ${ty+5} V${ty} H${mid-9} M${mid+9} ${ty} H${x2} V${ty+5}`,fill:'none',stroke:'#28372c','pointer-events':'none'}),el('text',{class:'tuplet-number',x:mid,y:ty+4,'text-anchor':'middle','font-size':12,'font-style':'italic'},M.tuplet(first).actual));
          }
          if(m.repeat==='forward'||m.repeat==='both')sheet.append(el('text',{x:left+2,y:top+35,'font-size':36,'font-family':'Segoe UI Symbol'},'𝄆'));
          if(m.repeat==='backward'||m.repeat==='both')sheet.append(el('text',{x:left+width-21,y:top+35,'font-size':36,'font-family':'Segoe UI Symbol'},'𝄇'));
          sheet.append(el('line',{x1:left+width,x2:left+width,y1:staffIndex?top-staffGap+40:top,y2:top+40,stroke:'#596550','stroke-width':mi===part.measures.length-1?2:1}));
          if(staffIndex===staves.length-1)issuesAt(mi).forEach(({m:issue,pi,more},row)=>{const ext=M.extent(issue),yy=top+79+row*34,notice=el('g',{class:'measure-review',role:'button',tabindex:0,'data-measure':mi,'data-part':pi,'aria-label':more?`${more} more parts need beat review in measure ${mi+1}; open ${M.voiceLabel(score,pi)}`:`Review beat mismatch in measure ${mi+1}, ${M.voiceLabel(score,pi)}`});notice.append(el('rect',{x:left+width-155,y:yy-15,width:150,height:32,fill:'transparent'}),el('text',{x:left+width-8,y:yy,'text-anchor':'end','font-size':10,fill:'#ae8055'},more?`+${more} more parts · review`:`${Number(ext.toFixed(3))}/${M.capacity(issue)} beats · review`));if(pi!==partIndex&&!more)notice.append(el('text',{class:'review-voice',x:left+width-8,y:yy+12,'text-anchor':'end','font-size':10,fill:'#ae8055'},M.voiceLabel(score,pi)));if(issue.clefChanges?.length)notice.append(el('title',{},'Mid-measure clef change: check nearby notes, rests and tuplet markers against the PDF.'));notice.onclick=e=>{e.stopPropagation();handlers.review?.(mi,pi);};notice.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();handlers.review?.(mi,pi);}};sheet.append(notice);});
          for(const side of ['start','end']){const boundary=el('rect',{class:'repeat-boundary',x:side==='start'?left:left+width-12,y:top-4,width:12,height:48,fill:'transparent',tabindex:0,role:'button','data-measure':mi,'data-side':side,'aria-label':`Edit repeat at ${side} of measure ${mi+1}`});boundary.style.cursor='pointer';boundary.append(el('title',{},`Click to add or remove repeat marks, measure ${mi+1}`));boundary.onpointerdown=e=>e.stopPropagation();boundary.onclick=e=>{e.stopPropagation();handlers.editRepeat?.(mi,side);};boundary.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();handlers.editRepeat?.(mi,side);}};sheet.append(boundary);}
          left+=width;
        }
        }
      }
      sheet.append(el('line',{class:'playhead',x1:0,x2:0,y1:0,y2:0,stroke:'#269779','stroke-width':2,visibility:'hidden','pointer-events':'none'}));
    }
    return {positions,nodes};
  }
  root.Notation={render,pitchY,degree};
})(window);
