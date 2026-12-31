// Print (or save) one instrument's part: the current part alone, engraved on
// its own pages with the instrument name, empty bars combined into numbered
// multi-bar rests as in orchestral parts, and real bar numbers kept.
(()=>{
  const $=id=>document.getElementById(id);
  const M=window.Music;
  const button=document.createElement('button');button.type='button';button.id='print-part';button.textContent='🖨 Print part';
  button.title='Print or save this instrument\'s part on its own';
  ($('scan-toggle')||$('solo')?.closest('label'))?.after(button);
  const sheet=document.createElement('div');sheet.id='print-sheet';sheet.setAttribute('aria-hidden','true');document.body.appendChild(sheet);

  const plain=m=>!m.pickup&&!m.repeat&&!(m.tempos||[]).length&&!(m.words||[]).length&&!(m.dynamics||[]).length&&!(m.wedges||[]).length&&!(m.clefChanges||[]).length&&!m.timing&&m.notes.every(n=>n.step==='Rest'&&!n.fermata&&!n.grace);
  const sameMeter=(a,b)=>a.beats===b.beats&&a.beatType===b.beatType&&a.fifths===b.fifths&&JSON.stringify(a.staffClefs||{})===JSON.stringify(b.staffClefs||{});
  function restBar(m,label,count,staves){
    const bar={...structuredClone(m),label,notes:[]};
    if(count>1)bar.multiRest=count;else delete bar.multiRest;
    for(const staff of staves){const r=M.note('Rest',4,M.capacity(m),0);r.staff=staff;r.voice=staff==='1'?'1':String(1+4*(Number(staff)-1));bar.notes.push(r);}
    return bar;
  }
  function partScore(combine){
    const source=score.parts[partIndex],staves=M.staffIds(source),p=structuredClone(source),out=[];
    for(let i=0;i<p.measures.length;i++){
      const m=p.measures[i];
      if(combine&&plain(m)){
        let j=i;while(j+1<p.measures.length&&plain(p.measures[j+1])&&sameMeter(p.measures[j+1],m))j++;
        out.push(restBar(m,i+1,j-i+1,staves));i=j;continue;
      }
      out.push(m.notes.length||M.isShort(m)?{...m,label:i+1}:restBar(m,i+1,1,staves));
    }
    p.measures=out;p.name='';          // the instrument name is set in large type below
    return {...structuredClone({title:score.title,composer:score.composer,tempo:score.tempo,version:1,warnings:[]}),parts:[p]};
  }
  function render(combine){
    const s=partScore(combine),name=score.parts[partIndex].name;
    Notation.render(sheet,s,0,null,{});
    for(const node of sheet.querySelectorAll('.measure-review,.review-voice,.playhead'))node.remove();
    const pages=[...sheet.querySelectorAll('.score-page')];
    pages.forEach((page,i)=>{
      const label=document.createElementNS('http://www.w3.org/2000/svg','text');
      Object.entries({x:70,y:i?64:132,'font-size':i?15:22,'font-weight':700,'font-family':'Georgia,serif',fill:'#1d2a22'}).forEach(([k,v])=>label.setAttribute(k,v));
      label.textContent=name+(i?' · '+score.title:'');pages[i].appendChild(label);
      if(i)pages[i].querySelector('text')?.remove();          // title only on the first page
    });
    return pages.length;
  }
  function open(){
    document.getElementById('print-part-dialog')?.remove();
    const dialog=document.createElement('dialog');dialog.id='print-part-dialog';
    const name=score.parts[partIndex].name,bars=score.parts[partIndex].measures.length;
    dialog.innerHTML=`<form method="dialog"><h3>Print part · ${M.escape(name)}</h3><p>${bars} measures. Notation prints at written pitch, as the player reads it.</p>
      <label class="check"><input id="print-combine" type="checkbox" checked> Combine empty bars into multi-bar rests</label>
      <p id="print-pages"></p>
      <div class="dialog-actions"><button value="cancel">Cancel</button><button type="button" id="print-xml">Download part (MusicXML)</button><button type="button" id="print-go" class="primary">Print or save as PDF…</button></div></form>`;
    document.body.appendChild(dialog);
    const count=()=>{const n=render($('print-combine').checked);$('print-pages').textContent=`${n} page${n===1?'':'s'}.`;};
    $('print-combine').onchange=count;count();
    $('print-go').onclick=()=>{dialog.close();document.body.classList.add('printing-part');const done=()=>{document.body.classList.remove('printing-part');window.removeEventListener('afterprint',done);};window.addEventListener('afterprint',done);setTimeout(()=>{window.print();},50);};
    $('print-xml').onclick=()=>{const s=partScore(false);for(const m of s.parts[0].measures){delete m.label;delete m.multiRest;}
      const file=`${(score.title||'score').replace(/[^\w\- ]+/g,'').trim()||'score'} - ${name.replace(/[^\w\- ]+/g,'').trim()||'part'}.musicxml`;
      const blob=new Blob([M.exportXML(s)],{type:'application/vnd.recordare.musicxml+xml'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
    dialog.showModal();
  }
  button.onclick=()=>{try{open();}catch(e){status?.(e.message,true);}};
  window.PartPrint={partScore,render,open};
})();
