'use strict';
const $=id=>document.getElementById(id),M=Music;
let score=M.demo(),partIndex=0,measureIndex=0,selected=null,history=[],redoHistory=[],audio=null,master=null,playing=false,timer=null,started=0,schedule=null,eventIndex=0,clickIndex=0,sourceURL=null,active=[];
const part=()=>score.parts[partIndex],measure=()=>part().measures[measureIndex],current=()=>measure().notes.find(n=>n.id===selected);
function status(message,error=false){$('status').textContent=message;$('status').className=error?'error':'';}
const storageNotice=document.createElement('p');storageNotice.className='hint';storageNotice.hidden=true;storageNotice.setAttribute('role','status');$('status').after(storageNotice);
// The working movement's collection entry shares the live score object; opening a
// movement always clones it (replaceScore), so other entries are never mutated.
// Browser storage writes are deferred and coalesced: a large score is
// serialized once after edits pause instead of on every change.
const STORAGE_LIMIT=4.5e6;let persistTimer=null;
function writeStorage(){clearTimeout(persistTimer);persistTimer=null;try{const text=JSON.stringify(score);if(text.length>STORAGE_LIMIT)throw Error('quota');localStorage.setItem('score-studio-v1',text);if(importedScores.length){const collection='{"entries":['+importedScores.map(e=>JSON.stringify({name:e.name,sourceJob:e.sourceJob,sourceIndex:e.sourceIndex}).slice(0,-1)+',"score":'+(e.score===score?text:scoreJSON(e.score))+'}').join(',')+'],"index":'+movementIndex+'}';if(collection.length>STORAGE_LIMIT)throw Error('quota');localStorage.setItem('score-studio-movements',collection);}storageNotice.hidden=true;}catch{storageNotice.textContent='This score exceeds available browser storage. Use Save project to keep your edits before closing or refreshing. The original recognition result remains saved locally.';storageNotice.hidden=false;}}
function persist(){if(movementIndex>=0&&importedScores[movementIndex])importedScores[movementIndex].score=score;clearTimeout(persistTimer);persistTimer=setTimeout(writeStorage,500);}
function flushPersist(){if(persistTimer)writeStorage();}
addEventListener('pagehide',flushPersist);document.addEventListener('visibilitychange',()=>{if(document.hidden)flushPersist();});
const jsonCache=new WeakMap();
function scoreJSON(s){if(s===score)return JSON.stringify(s);let text=jsonCache.get(s);if(text===undefined){text=JSON.stringify(s);jsonCache.set(s,text);}return text;}
// Undo snapshots reuse cached text for movements that are not being edited and
// store the working movement once. History is bounded by size as well as count.
function snapshot(){const current=JSON.stringify(score);const collection='['+importedScores.map((e,i)=>{const {score:entryScore,...rest}=e;const head=JSON.stringify(rest);return head.slice(0,-1)+(head.length>2?',':'')+'"score":'+(i===movementIndex&&entryScore===score?'null':scoreJSON(entryScore))+'}';}).join(',')+']';
  return '{"score":'+current+',"collection":'+collection+','+JSON.stringify({partIndex,measureIndex,selected,movementIndex,rangeAnchor,rangeIds}).slice(1);}
const HISTORY_CHARS=250e6;
function trimHistory(list){let total=list.reduce((a,v)=>a+v.length,0);while(list.length>60||list.length>3&&total>HISTORY_CHARS)total-=list.shift().length;}
function checkpoint(){stop();history.push(snapshot());redoHistory=[];trimHistory(history);}
function commit(){persist();render();}
function options(el,items,value){el.replaceChildren(...items.map(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;return o;}));el.value=value;}
function svg(tag,attrs={},text){const el=document.createElementNS('http://www.w3.org/2000/svg',tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));if(text!==undefined)el.textContent=text;return el;}
let pageLayout={positions:new Map(),nodes:new Map()},playheadFrame=null;
let shiftGuides=false;
function drawBeatGuides(mi=measureIndex,onset=current()?.start){
  document.querySelectorAll('.beat-guides').forEach(g=>g.remove());
  if(!shiftGuides||!current())return;
  const pos=pageLayout.positions.get(mi);if(!pos)return;
  const m=measureAt(mi),unit=4/m.beatType,g=svg('g',{class:'beat-guides','data-measure':mi,'pointer-events':'none','aria-hidden':'true'});
  for(let i=0;i<m.beats&&i*unit<pos.span-1e-6;i++){const x=pos.startX+i*unit*pos.beatWidth;g.append(svg('line',{class:'beat-major',x1:x,x2:x,y1:pos.top-10,y2:pos.bottom+12,stroke:'#398fbc','stroke-width':1.2,'stroke-dasharray':'4 4',opacity:.75}),svg('text',{x:x+3,y:pos.top-13,fill:'#24779f','font-size':10},i+1));}
  const interval=Math.floor((onset+1e-6)/unit),fractions=[[.25,'.25'],[.5,'.5'],[.75,'.75']];
  if(m.notes.some(n=>M.tuplet(n)?.actual===3))fractions.push([1/3,'.33'],[2/3,'.66']);
  if(interval>=0&&interval<m.beats)for(const [fraction,label] of fractions){const time=(interval+fraction)*unit;if(time>=Math.min(pos.span,M.capacity(m))-1e-6)continue;const x=pos.startX+time*pos.beatWidth,triplet=label==='.33'||label==='.66',color=triplet?'#9560ae':'#6799ae';g.append(svg('line',{class:'beat-subdivision','data-fraction':fraction,'data-beat':interval+1,x1:x,x2:x,y1:pos.top-6,y2:pos.bottom+10,stroke:color,'stroke-width':.8,'stroke-dasharray':'2 4',opacity:.7}),svg('text',{class:'beat-subdivision-label',x,y:pos.bottom+(triplet?36:23),'text-anchor':'middle',fill:color,'font-size':9},label));}
  pos.svg.append(g);
}
document.addEventListener('keydown',e=>{if(e.key==='Shift'&&!e.target.closest('input,select,textarea,[contenteditable="true"],dialog')){shiftGuides=true;drawBeatGuides();}});
document.addEventListener('keyup',e=>{if(e.key==='Shift'){shiftGuides=false;drawBeatGuides();}});
window.addEventListener('blur',()=>{shiftGuides=false;drawBeatGuides();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){shiftGuides=false;drawBeatGuides();}});
let rangeAnchor=null,rangeIds=[];
let noteClipboard=null,measurePasteTarget=false;
function navigationNotes(){return part().measures.flatMap((m,mi)=>m.notes.map((note,index)=>({note,mi,index})).sort((a,b)=>a.note.start-b.note.start||Number(a.note.staff)-Number(b.note.staff)||Number(!!b.note.grace)-Number(!!a.note.grace)||Notation.degree(b.note)-Notation.degree(a.note)||a.index-b.index));}
function selectWholeMeasure(mi){stop();clearPlacement();clearRange();measureIndex=mi;const notes=navigationNotes().filter(v=>v.mi===mi);rangeIds=notes.map(v=>v.note.id);selected=rangeIds[0]||null;rangeAnchor=selected?{id:selected,measure:mi,part:partIndex}:null;measurePasteTarget=true;render();pageLayout.nodes.get(selected)?.focus({preventScroll:true});status(`Measure ${mi+1} selected, including all staves and rests. Ctrl+C to copy; Ctrl+V pastes at its beginning.`);}
function copyNotes(){const entries=selectedEntries();if(!entries.length)return;const offsets=[];let time=0;for(const m of part().measures){offsets.push(time);time+=M.span(m);}const wholeMeasure=entries.every(v=>v.mi===entries[0].mi)&&entries.length===part().measures[entries[0].mi].notes.length;const start=wholeMeasure?offsets[entries[0].mi]:Math.min(...entries.map(v=>offsets[v.mi]+v.note.start)),staff=wholeMeasure?1:Math.min(...entries.map(v=>Number(v.note.staff)||1));noteClipboard=entries.map(v=>({note:structuredClone(v.note),offset:offsets[v.mi]+v.note.start-start,staffOffset:(Number(v.note.staff)||1)-staff}));noteClipboard.wholeMeasure=wholeMeasure;status(`Copied ${entries.length} notes/rests. Select a destination note or Shift-click a measure, then Ctrl+V.`);}
function pasteNotes(overlay=false){if(!noteClipboard?.length)return;const atHead=measurePasteTarget||!measure().notes.length||navigationNotes().find(v=>v.mi===measureIndex)?.note.id===selected;const wholeAtHead=noteClipboard.wholeMeasure&&atHead,replace=wholeAtHead&&!overlay;const offsets=[];let total=0;for(const m of part().measures){offsets.push(total);total+=M.span(m);}const start=offsets[measureIndex]+(measurePasteTarget||wholeAtHead?0:current()?.start||0),staff=measurePasteTarget||wholeAtHead?1:Number(current()?.staff)||1,staves=M.staffIds(part());
  if(noteClipboard.some(v=>!staves.includes(String(staff+v.staffOffset)))){status('The copied selection needs more staves at this destination.',true);return;}
  if(!wholeAtHead&&noteClipboard.some(v=>start+v.offset+M.metricDuration(v.note)>total+1e-6)){status('Add measures before pasting beyond the end of the score.',true);return;}
  checkpoint();if(replace)measure().notes=[];const pasted=[];for(const v of noteClipboard){const time=start+v.offset;let mi=offsets.length-1;while(mi>0&&offsets[mi]>time+1e-6)mi--;if(wholeAtHead)mi=measureIndex;const n={...structuredClone(v.note),id:M.uid(),start:time-offsets[mi],staff:String(staff+v.staffOffset)};part().measures[mi].notes.push(n);pasted.push({note:n,mi});}
  rangeIds=pasted.map(v=>v.note.id);selected=rangeIds[0];measureIndex=pasted[0].mi;rangeAnchor={id:selected,measure:measureIndex,part:partIndex};measurePasteTarget=false;commit();pageLayout.nodes.get(selected)?.focus({preventScroll:true});status(`Pasted ${pasted.length} notes/rests. ${replace?'Replaced the destination measure notes.':'Existing notes stayed in place.'} Ctrl+Z to undo.`);
}
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,button,[contenteditable="true"],dialog'))return;
  if((e.ctrlKey||e.metaKey)&&['c','v'].includes(e.key.toLowerCase())){if(e.key.toLowerCase()==='c'&&!current()||e.key.toLowerCase()==='v'&&!noteClipboard)return;e.preventDefault();if(e.key.toLowerCase()==='c')copyNotes();else pasteNotes(e.shiftKey);return;}
  if(e.key!=='Tab'||e.ctrlKey||e.metaKey||e.altKey||!current())return;const notes=navigationNotes(),index=notes.findIndex(v=>v.note.id===selected),next=notes[index+(e.shiftKey?-1:1)];if(!next)return;e.preventDefault();clearRange();measureIndex=next.mi;selected=next.note.id;rangeIds=[selected];rangeAnchor={id:selected,measure:measureIndex,part:partIndex};render();const node=pageLayout.nodes.get(selected);node?.focus({preventScroll:true});node?.scrollIntoView({block:'nearest'});
});
function chooseRange(n,mi,extend,toggle=false){
  if(toggle){if(rangeAnchor&&(rangeAnchor.measure!==mi||rangeAnchor.part!==partIndex))clearRange();rangeAnchor||={id:n.id,measure:mi,part:partIndex};rangeIds=rangeIds.includes(n.id)?rangeIds.filter(id=>id!==n.id):[...rangeIds,n.id];selected=n.id;measureIndex=mi;render();status(`${rangeIds.length} notes selected. Ctrl-click toggles individual notes; Selection → triplet converts three regular notes.`);return;}
  if(!extend&&rangeIds.includes(n.id)&&rangeIds.length>1){selected=n.id;measureIndex=mi;render();return;}
  if(!extend||!rangeAnchor||!part().measures[rangeAnchor.measure]?.notes.some(v=>v.id===rangeAnchor.id)){rangeAnchor={id:n.id,measure:mi,part:partIndex};rangeIds=[n.id];}
  else {const anchor=part().measures[rangeAnchor.measure].notes.find(v=>v.id===rangeAnchor.id);
    if(rangeAnchor.part!==partIndex||rangeAnchor.measure!==mi||anchor.staff!==n.staff||anchor.voice!==n.voice){status('Choose both endpoints in the same measure, staff and voice for a grace group.',true);return;}
    const lane=measureAt(mi).notes.filter(v=>v.staff===n.staff&&v.voice===n.voice).sort((a,b)=>a.start-b.start),a=lane.findIndex(v=>v.id===anchor.id),b=lane.findIndex(v=>v.id===n.id);rangeIds=[...new Set([...rangeIds,...lane.slice(Math.min(a,b),Math.max(a,b)+1).map(v=>v.id)])];
  }
  selected=n.id;measureIndex=mi;render();status(`${rangeIds.length} note${rangeIds.length===1?'':'s'} selected. Shift-click the other endpoint, then click Selection → grace notes.`);
}
function chooseStaffBeat(n,mi,extend=false){
  const anchor=rangeAnchor?.part===partIndex?part().measures[rangeAnchor.measure]?.notes.find(v=>v.id===rangeAnchor.id):null;
  if(extend&&anchor&&(anchor.staff||'1')!==(n.staff||'1')){status('Choose the other endpoint on the same staff.',true);return;}
  if(!extend||!anchor){rangeAnchor={id:n.id,measure:mi,part:partIndex};rangeIds=[];}
  const startNote=extend&&anchor?anchor:n,startMeasure=rangeAnchor.measure;
  const forward=startMeasure<mi||startMeasure===mi&&startNote.start<=n.start;
  const low=forward?{measure:startMeasure,start:startNote.start}:{measure:mi,start:n.start},high=forward?{measure:mi,start:n.start}:{measure:startMeasure,start:startNote.start};
  const ids=[];for(let i=low.measure;i<=high.measure;i++)for(const v of measureAt(i).notes)if((v.staff||'1')===(n.staff||'1')&&(i>low.measure||v.start>=low.start-1e-6)&&(i<high.measure||v.start<=high.start+1e-6))ids.push(v.id);
  rangeIds=[...new Set([...rangeIds,...ids])];
  selected=n.id;measureIndex=mi;render();
  status(`${rangeIds.length} notes selected on staff ${n.staff||'1'}. Alt+Shift-click extends across beats and measures. Click away to clear.`);
}
const measureAt=mi=>part().measures[mi];
function render(){
  $('title').value=score.title;$('tempo').value=score.tempo;
  options($('part'),score.parts.map((p,i)=>[i,score.parts.length>1?`${M.voiceLabel(score,i)}${/^voice(?:\s*\d+)?$/i.test(p.name)?'':' · '+p.name}`:p.name]),partIndex);options($('measure'),part().measures.map((m,i)=>[i,`Measure ${i+1}${M.isFree(m)?' · cadenza':M.isShort(m)?m.pickup?' · pickup':' · short':''}`]),measureIndex);
  $('part-wave').value=part().wave||'';{const t=$('part-transpose'),v=String(part().transpose||0);if(![...t.options].some(o=>o.value===v))t.add(new Option(`${v>0?'+':''}${v} semitones`,v));t.value=v;}$('measure-length').value=measure().timing||'auto';
  $('meter-warning').hidden=!score.meterUncertain;
  $('clef').value=M.staffClef(measure(),current()?.staff||'1',current()?.start||0);$('clef').title='Change clef from the selected note onward (measure opening when no note is selected)';const meter=`${measure().beats}/${measure().beatType}`;
  if(![...$('meter').options].some(o=>o.value===meter))$('meter').add(new Option(meter,meter));$('meter').value=meter;$('repeat').value=measure().repeat;
  $('count').textContent=`${part().measures.length} measures · ${part().measures.reduce((sum,m)=>sum+m.notes.length,0)} notes/rests`;
  $('undo').disabled=!history.length;$('redo').disabled=!redoHistory.length;
  const scroll=$('score').scrollTop;
  pageLayout=Notation.render($('score'),score,partIndex,selected,{select:(n,mi)=>{measurePasteTarget=false;selected=n.id;measureIndex=mi;render();},drag:dragNote,review:reviewMeasure,editRepeat:editRepeat,editMeter:editMeter,editText:editScoreText,selectMeasure:selectWholeMeasure,playMeasure:mi=>{stop();measureIndex=mi;selected=null;clearRange();render();play(mi);}});
  const cursor=pageLayout.positions.get(measureIndex);if(cursor)cursor.svg.append(svg('rect',{class:'measure-cursor','data-measure':measureIndex,x:cursor.left+1,y:cursor.top-9,width:cursor.width-2,height:cursor.bottom-cursor.top+18,fill:'none',stroke:'#709889','stroke-width':1,'stroke-dasharray':'5 4','pointer-events':'none'}));
  $('score').scrollTop=scroll;fillForm();
  rangeIds=rangeIds.filter(id=>pageLayout.nodes.has(id));for(const id of rangeIds)pageLayout.nodes.get(id)?.classList.add('range-selected');$('grace-range').disabled=!rangeIds.length;
  drawSelection();
  drawBeatGuides();
  const tripletSelection=selectedEntries().filter(v=>rangeIds.includes(v.note.id)&&!v.note.grace),removeTriplets=tripletSelection.length>0&&tripletSelection.every(v=>M.tuplet(v.note));
  $('triplet-range').textContent=removeTriplets?'Selection → regular notes':'Selection → triplet';
  $('triplet-range').title=(removeTriplets?'Restore written durations':'Make triplets, preserving each written length and dots')+'. Right-click for tuplets from 2 to 12.';
  $('triplet-range').disabled=!tripletSelection.length;
  window.ScoreHooks?.afterRender?.();
}
function selectedEntries(n=current()){
  const ids=new Set(n&&rangeIds.includes(n.id)?rangeIds:n?[n.id]:[]);
  return part().measures.flatMap((m,mi)=>m.notes.filter(v=>ids.has(v.id)).map(note=>({note,mi})));
}
document.addEventListener('keydown',e=>{
  if(e.key!=='Delete'||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,select,button,[contenteditable="true"],dialog'))return;
  const entries=selectedEntries();if(!entries.length)return;
  e.preventDefault();checkpoint();const ids=new Set(entries.map(v=>v.note.id));
  for(const mi of new Set(entries.map(v=>v.mi))){const m=part().measures[mi];m.notes=m.notes.filter(n=>!ids.has(n.id));}
  clearRange();selected=null;commit();status(`Deleted ${ids.size} selected notes/rests. Remaining notes stayed in place. Ctrl+Z to undo.`);
});
function nudgeSelection(direction){
  const entries=selectedEntries();if(!entries.length)return;
  const step=entries.some(v=>M.tuplet(v.note))?1/24:1/8,delta=direction*step,offsets=[];let total=0;
  for(const m of part().measures){offsets.push(total);total+=M.span(m);}
  const targets=entries.map(v=>{const time=offsets[v.mi]+v.note.start+delta;let dest=offsets.length-1;while(dest>0&&offsets[dest]>time+1e-6)dest--;return {...v,time,dest};});
  if(targets.some(v=>v.time< -1e-6||v.time+M.metricDuration(v.note)>total+1e-6)){status('The selection cannot move past the start or end of the score.');return;}
  checkpoint();for(const v of targets){if(v.dest!==v.mi){part().measures[v.mi].notes=part().measures[v.mi].notes.filter(n=>n.id!==v.note.id);part().measures[v.dest].notes.push(v.note);}v.note.start=Math.max(0,v.time-offsets[v.dest]);M.resetBeams(part().measures[v.mi]);M.resetBeams(part().measures[v.dest]);if(v.note.id===selected)measureIndex=v.dest;if(v.note.id===rangeAnchor?.id)rangeAnchor.measure=v.dest;}
  commit();pageLayout.nodes.get(selected)?.focus({preventScroll:true});status(`Selection moved ${direction>0?'right':'left'} by ${step===1/8?'1/8':'1/24'} quarter-note beat. Ctrl+Z to undo.`);
}
function drawSelection(){
  document.querySelectorAll('.selection-outline').forEach(el=>el.remove());
  const pages=new Map();for(const id of rangeIds){const node=pageLayout.nodes.get(id);if(!node)continue;const sheet=node.ownerSVGElement,b=node.getBBox(),matrix=sheet.getScreenCTM().inverse().multiply(node.getScreenCTM()),a=new DOMPoint(b.x,b.y).matrixTransform(matrix),z=new DOMPoint(b.x+b.width,b.y+b.height).matrixTransform(matrix);if(!pages.has(sheet))pages.set(sheet,[]);pages.get(sheet).push({x:a.x,y:a.y,width:z.x-a.x,height:z.y-a.y});}
  for(const [sheet,boxes] of pages){const x=Math.min(...boxes.map(b=>b.x))-7,y=Math.min(...boxes.map(b=>b.y))-7,right=Math.max(...boxes.map(b=>b.x+b.width))+7,bottom=Math.max(...boxes.map(b=>b.y+b.height))+7;sheet.append(svg('rect',{class:'selection-outline',x,y,width:right-x,height:bottom-y,rx:2,fill:'none',stroke:'#b28629','stroke-width':1.5,'pointer-events':'none'}));}
}
$('insert-measure').onclick=()=>{checkpoint();const mi=measureIndex;for(const p of score.parts){const template=p.measures[Math.min(mi,p.measures.length-1)];const blank=()=>({...M.measure(),clef:template.clef,staffClefs:{...template.staffClefs},beats:template.beats,beatType:template.beatType,fifths:template.fifths});while(p.measures.length<mi)p.measures.push(blank());p.measures.splice(mi,0,blank());}clearRange();selected=null;clearPlacement();commit();pageLayout.positions.get(mi)?.svg.querySelector('.measure-cursor')?.scrollIntoView({block:'center'});status(`Inserted empty measure ${mi+1} before the current measure in all parts. Ctrl+Z to undo.`);};
$('mark-fermata').onclick=()=>{const entries=selectedEntries();if(!entries.length){status('Select a note or chord first.');return;}checkpoint();const value=!entries.every(v=>v.note.fermata);for(const v of entries)v.note.fermata=value;commit();status(value?'Fermata added: playback doubles the written span, keeping all parts synchronized. Ctrl+Z to undo.':'Fermata removed. Ctrl+Z to undo.');};
$('add-dynamic').onclick=()=>{
  const chosen=selectedEntries().sort((a,b)=>a.mi-b.mi||a.note.start-b.note.start),mi=chosen[0]?.mi??measureIndex,m=part().measures[mi],start=chosen[0]?.note.start||0,staff=$('dynamic-scope').value==='staff'?(chosen[0]?.note.staff||'1'):'',label=$('dynamic-level').value;
  if(['crescendo','diminuendo'].includes(label)){
    const last=chosen.length>1?chosen.reduce((a,b)=>b.mi>a.mi||b.mi===a.mi&&b.note.start+M.metricDuration(b.note)>a.note.start+M.metricDuration(a.note)?b:a):null;
    const endMeasure=last?.mi??mi,end=last?last.note.start+M.metricDuration(last.note):M.span(m);
    if(endMeasure===mi&&end<=start){status('Choose a position before the end of the measure.',true);return;}checkpoint();
    const number=M.uid();m.wedges||=[];m.wedges.push({start,type:label,staff,number});const target=part().measures[endMeasure];target.wedges||=[];target.wedges.push({start:end,type:'stop',staff,number});
  }else{checkpoint();m.dynamics||=[];m.dynamics=m.dynamics.filter(d=>!(Math.abs(d.start-start)<1e-6&&(d.staff||'')===staff));m.dynamics.push({start,staff,label,velocity:M.dynamicLevels[label]});}
  M.applyImportedDynamics({parts:[part()],warnings:score.warnings},true);commit();status(`${label} added. Applies to following notes ${staff?'on this staff':'throughout this part'} until the next dynamic change. Crescendo/diminuendo follows the selected range, or the rest of this measure. Ctrl+Z to undo.`);
};
function editScoreText(mi=measureIndex,index=null){
  stop();clearPlacement();const m=part().measures[mi],existing=index===null?null:m.words?.[index],dialog=document.createElement('dialog');dialog.id='expression-dialog';
  dialog.innerHTML='<form><h2>Score text / tempo</h2><label>Text<input id="expression-text" required maxlength="500"></label><p>rit. / ritardando slows by 30% through the rest of this measure; accel. / accelerando speeds up by 30%. A tempo restores the main tempo. Other text is displayed for review.</p><button type="button" id="expression-cancel">Cancel</button> <button type="submit" class="primary">Apply</button></form>';
  document.body.append(dialog);$('expression-text').value=existing?.text||'';$('expression-cancel').onclick=()=>dialog.close();dialog.addEventListener('close',()=>dialog.remove());
  dialog.querySelector('form').onsubmit=e=>{e.preventDefault();const text=$('expression-text').value.trim();if(!text)return;checkpoint();if(existing)existing.text=text;else{m.words||=[];m.words.push({text,start:current()?.start||0,staff:current()?.staff||''});}dialog.close();commit();status('Score text saved. Unknown words remain visible without changing playback. Ctrl+Z to undo.');};dialog.showModal();$('expression-text').focus();
}
$('mark-text').onclick=()=>editScoreText();
function editMeter(mi){
  stop();clearPlacement();document.getElementById('meter-dialog')?.remove();
  const m=part().measures[mi],dialog=document.createElement('dialog');dialog.id='meter-dialog';dialog.setAttribute('aria-labelledby','meter-dialog-title');
  dialog.innerHTML='<form><h2 id="meter-dialog-title">Edit time signature</h2><div class="meter-inputs"><label>Top · beats per measure<input id="meter-top" type="number" min="1" max="32" step="1" required></label><label>Bottom · note value<input id="meter-bottom" type="number" min="1" max="32" step="1" required></label></div><p>Bottom: 1, 2, 4, 8, 16 or 32. Applies to all parts from this measure until the next time-signature change. Notes keep their pitches, lengths and positions.</p><p id="meter-error" role="alert"></p><button type="button" id="meter-cancel">Cancel</button> <button type="submit" class="primary">Apply time signature</button></form>';
  document.body.append(dialog);$('meter-top').value=m.beats;$('meter-bottom').value=m.beatType;
  $('meter-cancel').onclick=()=>dialog.close();dialog.addEventListener('close',()=>dialog.remove());
  dialog.querySelector('form').onsubmit=e=>{e.preventDefault();const beats=Number($('meter-top').value),beatType=Number($('meter-bottom').value);if(!Number.isInteger(beats)||beats<1||beats>32||![1,2,4,8,16,32].includes(beatType)){$('meter-error').textContent='Use a top number from 1 to 32 and a bottom of 1, 2, 4, 8, 16 or 32.';return;}
    let end=mi+1;while(end<part().measures.length&&part().measures[end].beats===m.beats&&part().measures[end].beatType===m.beatType)end++;
    checkpoint();for(const p of score.parts)for(let i=mi;i<end;i++){const bar=p.measures[i];if(bar){bar.beats=beats;bar.beatType=beatType;}}
    if(mi===0){score.meterUncertain=false;score.warnings=(score.warnings||[]).filter(w=>!w.startsWith('No opening time signature was recognized.'));}
    dialog.close();commit();status(`Applied ${beats}/${beatType} to measures ${mi+1}–${end} in all parts. Notes unchanged. Ctrl+Z to undo.`);
  };dialog.showModal();$('meter-top').focus();
}
function editRepeat(mi,side){
  stop();clearPlacement();document.getElementById('repeat-dialog')?.remove();
  const dialog=document.createElement('dialog');dialog.id='repeat-dialog';
  const title=document.createElement('h2');title.textContent=`Repeat marks · measure ${mi+1}`;dialog.append(title);
  const help=document.createElement('p');help.textContent='Applies to this measure in all voices. Playback follows these repeat marks.';dialog.append(help);
  const choices=side==='start'?[['forward','Start repeat'],['backward','End repeat'],['both','Start and end repeat'],['','Remove repeat marks']]:[['backward','End repeat'],['forward','Start repeat'],['both','Start and end repeat'],['','Remove repeat marks']];
  const actions=document.createElement('div');actions.className='actions';
  for(const [value,label] of choices){const button=document.createElement('button');button.type='button';button.textContent=label;button.dataset.repeat=value;button.onclick=()=>{checkpoint();for(const p of score.parts)if(p.measures[mi])p.measures[mi].repeat=value;measureIndex=mi;selected=null;clearRange();dialog.close();commit();status(`${label}: measure ${mi+1}, all voices. Ctrl+Z to undo.`);};actions.append(button);}
  const cancel=document.createElement('button');cancel.textContent='Cancel';cancel.onclick=()=>dialog.close();actions.append(cancel);dialog.append(actions);dialog.addEventListener('close',()=>dialog.remove());document.body.append(dialog);dialog.showModal();
}
function svgPoint(svg,event){const point=new DOMPoint(event.clientX,event.clientY);return point.matrixTransform(svg.getScreenCTM().inverse());}
function reviewMeasure(mi,reviewPart=partIndex){
  stop();clearPlacement();document.getElementById('beat-review')?.remove();
  const m=score.parts[reviewPart].measures[mi],unit=4/m.beatType,limit=M.capacity(m),extent=M.extent(m),fmt=v=>Number(v.toFixed(3)),dialog=document.createElement('dialog');dialog.id='beat-review';dialog.setAttribute('aria-labelledby','beat-review-title');
  const heading=document.createElement('h2');heading.id='beat-review-title';heading.textContent=`Measure ${mi+1} · beat review · ${M.voiceLabel(score,reviewPart)}`;
  const summary=document.createElement('p');summary.textContent=`${m.beats}/${m.beatType}: expected ${fmt(limit)} quarter-note beats; written span ${fmt(extent)} (${fmt(Math.abs(extent-limit))} ${extent>limit?'extra':'short'}).`;
  const help=document.createElement('p');help.className='hint';help.textContent=`Each row is one ${m.beatType===8?'eighth':m.beatType===4?'quarter':m.beatType===2?'half':`1/${m.beatType}`} note (${fmt(unit)} quarter-note beats). Staves and voices run simultaneously, not added together. Red rows are past the barline; red notes cross or exceed it. Click a note or rest to select it for editing. “Continues” means it started in an earlier row.`;
  help.textContent+=' Also check the PDF for an unrecognized mid-measure clef, or a fingering digit mistaken for a triplet number.';
  if(m.clefChanges?.length)help.textContent+=' Check the mid-measure clef changes at quarter-beat offsets '+m.clefChanges.map(c=>Number(c.start.toFixed(3))).join(', ')+': a misread clef can become a false note/rest or obscure a tuplet. Compare that location with the PDF before changing durations.';
  const close=document.createElement('button');close.textContent='Close';close.onclick=()=>dialog.close();
  const table=document.createElement('table');table.className='beat-table';const head=table.createTHead().insertRow(),lanes=[...new Set(m.notes.map(n=>n.staff+'/'+n.voice))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
  for(const label of ['Beat',...lanes.map(l=>{const [staff,voice]=l.split('/');return `Staff ${staff} · voice ${voice}`;})]){const th=document.createElement('th');th.scope='col';th.textContent=label;head.append(th);}
  const body=table.createTBody(),count=Math.ceil(Math.max(limit,extent)/unit-1e-6);
  for(let i=0;i<count;i++){const start=i*unit,end=start+unit,row=body.insertRow();if(start>=limit-1e-6)row.className='beat-overflow';const label=document.createElement('th');label.scope='row';label.textContent=`${i+1}${start>=limit-1e-6?' · EXTRA':''}`;for(const c of (m.clefChanges||[]).filter(c=>c.start>=start-1e-6&&c.start<end-1e-6)){const marker=document.createElement('small');marker.style.display='block';marker.textContent=`${c.clef} clef (staff ${c.staff})`;label.append(marker);}row.append(label);
    for(const lane of lanes){const cell=row.insertCell(),notes=m.notes.filter(n=>n.staff+'/'+n.voice===lane&&n.start<end-1e-6&&(n.grace?n.start>=start-1e-6:n.start+n.duration>start+1e-6)).sort((a,b)=>a.start-b.start);
      if(!notes.length){cell.textContent='— empty';cell.className='beat-empty';}
      for(const n of notes){const button=document.createElement('button');button.type='button';button.dataset.noteId=n.id;const over=!n.grace&&n.start+n.duration>limit+1e-6;button.className=over?'beat-note over':'beat-note';
        const pitch=M.pitchName(n);
        button.textContent=`${pitch} · ${n.start<start-1e-6?'continues':`starts ${fmt((n.start-start)/unit)} into beat`} · ${n.grace?'grace · 0 beats':`length ${fmt(n.duration)} quarter beats`}${over?' · past barline':''}`;
        button.onclick=()=>{dialog.close();partIndex=reviewPart;clearRange();measureIndex=mi;selected=n.id;render();const node=pageLayout.nodes.get(n.id);node?.scrollIntoView({block:'center'});node?.focus({preventScroll:true});status(`Selected ${pitch} in measure ${mi+1}. Edit its duration or Shift-drag its timing; click the review notice to check again.`);};if(n.fingerings?.length)button.textContent+='; fingering '+n.fingerings.map(f=>f.text).join(', ');if(M.tuplet(n))button.textContent+=`; tuplet ${M.tuplet(n).actual}:${M.tuplet(n).normal}`;cell.append(button);
      }
    }
  }
  const scroll=document.createElement('div');scroll.className='beat-table-scroll';scroll.append(table);dialog.append(heading,summary,help,close,scroll);document.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove());dialog.showModal();
}
let placement=null,placementGhost=null;
function clearPlacement(){placement=null;placementGhost?.remove();placementGhost=null;$('score').classList.remove('placing');$('placement-menu').hidden=true;for(const id of ['place-note','place-rest']){$(id).setAttribute('aria-pressed','false');$(id).setAttribute('aria-expanded','false');}$('placement-hint').textContent='Click a bar number to play from there · drag a note ↑↓ for pitch · Shift-drag ↔ for timing · Ctrl+Z undo';}
function placementMenu(rest){const menu=$('placement-menu');clearPlacement();menu.replaceChildren();menu.hidden=false;$(rest?'place-rest':'place-note').setAttribute('aria-expanded','true');
  for(const [duration,name] of [[4,'Whole'],[2,'Half'],[1,'Quarter'],[.5,'Eighth'],[.25,'Sixteenth'],[.125,'32nd']]){const button=document.createElement('button');button.type='button';button.textContent=name;button.dataset.duration=duration;button.onclick=()=>{placement={rest,duration};menu.hidden=true;$(rest?'place-rest':'place-note').setAttribute('aria-expanded','false');$(rest?'place-rest':'place-note').setAttribute('aria-pressed','true');$('score').classList.add('placing');$('placement-hint').textContent=`Place ${name.toLowerCase()} ${rest?'rests':'notes'}: click the staff. Click outside the score or press Esc to finish.`;};menu.append(button);}
}
$('place-note').onclick=()=>placementMenu(false);$('place-rest').onclick=()=>placementMenu(true);
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#score,#placement-tools'))clearPlacement();});
function clearRange(){measurePasteTarget=false;rangeAnchor=null;rangeIds=[];document.querySelectorAll('.selection-outline').forEach(n=>n.remove());document.querySelectorAll('.range-selected').forEach(n=>n.classList.remove('range-selected'));$('grace-range').disabled=true;$('triplet-range').disabled=true;}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.note,button,input,select,label,#note-form,#placement-tools,[role="dialog"],dialog'))clearRange();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')clearRange();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')clearPlacement();});
function placementTarget(e){const sheet=e.target.closest('.score-page');if(!sheet)return null;const point=svgPoint(sheet,e),staves=M.staffIds(part());
  for(const pos of pageLayout.positions.values()){if(pos.svg!==sheet||point.x<pos.startX-10||point.x>pos.endX+10)continue;
    const index=Math.max(0,Math.min(staves.length-1,Math.round((point.y-pos.top-20)/135))),top=pos.top+index*135;
    if(point.y<top-55||point.y>top+95)continue;
    const start=Math.max(0,Math.round((point.x-pos.startX)/pos.beatWidth*8)/8);
    const m=part().measures[pos.measure],staff=staves[index],clef=M.staffClef(m,staff,start),degree=Math.max(0,Math.min(62,({treble:30,bass:18,alto:24,tenor:22}[clef])+Math.round((top+40-point.y)/5)));
    return {pos,m,staff,clef,degree,start,top};
  }return null;
}
$('score').addEventListener('pointermove',e=>{placementGhost?.remove();if(!placement)return;const target=placementTarget(e);if(!target)return;const {pos,degree,start,top}=target;placementGhost=svg('text',{x:pos.startX+start*pos.beatWidth,y:placement.rest?top+27:top+40-(degree-({treble:30,bass:18,alto:24,tenor:22}[target.clef]))*5+5,'font-size':24,fill:'#269779','pointer-events':'none','text-anchor':'middle'},placement.rest?'𝄽':'♪');pos.svg.append(placementGhost);});
$('score').addEventListener('pointerleave',()=>placementGhost?.remove());
$('score').addEventListener('click',e=>{
  if(placement||e.target.closest('.note,.measure-number,.measure-review,.time-signature,.score-direction,.repeat-boundary'))return;
  const sheet=e.target.closest('.score-page');if(!sheet)return;const point=svgPoint(sheet,e);
  const pos=[...pageLayout.positions.values()].find(v=>v.svg===sheet&&point.x>=v.left&&point.x<v.left+v.width&&point.y>=v.top-12&&point.y<=v.bottom+25);
  if(!pos)return;stop();clearRange();measureIndex=pos.measure;selected=null;measurePasteTarget=true;render();status(`Measure ${measureIndex+1} is active. Insert measure adds an empty measure here and shifts this measure forward.`);
});
$('score').addEventListener('pointerdown',e=>{if(!placement||e.button!==0||e.target.closest('.measure-number,.measure-review,.time-signature,.repeat-boundary'))return;e.preventDefault();e.stopImmediatePropagation();const target=placementTarget(e);if(!target)return;
  const {pos,m,staff,degree,start}=target,duration=placement.duration;if(start+duration>M.span(m)+1e-6){status('That duration does not fit here. Choose a shorter value or an earlier beat.',true);return;}
  const n=M.note(placement.rest?'Rest':'CDEFGAB'[degree%7],Math.floor(degree/7),duration,start);n.staff=staff;n.voice=current()?.staff===staff?current().voice:m.notes.find(n=>n.staff===staff)?.voice||staff;
  if(!placement.rest){const order=m.fifths>0?'FCGDAEB':'BEADGCF';if(order.slice(0,Math.abs(m.fifths)).includes(n.step))n.alter=m.fifths>0?1:-1;}
  checkpoint();m.notes.push(n);M.resetBeams(m);measureIndex=pos.measure;selected=n.id;commit();previewPitch(n);status(`${placement.rest?'Rest':'Note'} placed. Click again to place another; click outside the score to finish. Ctrl+Z to undo.`);
},true);
function dragNote(event,n,mi,pos,node){
  if(event.button!==0)return;event.preventDefault();stop();
  shiftGuides=event.shiftKey;
  measurePasteTarget=false;
  if(event.altKey){chooseStaffBeat(n,mi,event.shiftKey);return;}
  if(!event.shiftKey&&!event.ctrlKey&&!event.metaKey&&!rangeIds.includes(n.id))clearRange();selected=n.id;measureIndex=mi;fillForm();$('clef').value=M.staffClef(measure(),n.staff,n.start);
  drawBeatGuides();
  const start=svgPoint(pos.svg,event),originalDegree=Notation.degree(n),originalStart=n.start,timing=event.shiftKey;
  const entries=selectedEntries(n),pitched=entries.filter(v=>v.note.step!=='Rest'),offsets=[];let total=0;for(const m of part().measures){offsets.push(total);total+=M.span(m);}
  const originalTimes=entries.map(v=>offsets[v.mi]+v.note.start);
  let changed=false,nextDegree=originalDegree,nextStart=originalStart,targetMeasure=mi;
  node.setPointerCapture(event.pointerId);node.classList.add('dragging');
  const move=e=>{const p=svgPoint(pos.svg,e),dx=p.x-start.x,dy=p.y-start.y;
    if(Math.abs(dx)+Math.abs(dy)<3&&!changed)return;changed=true;
    if(timing){const target=[...pageLayout.positions.values()].find(v=>v.svg===pos.svg&&v.top===pos.top&&p.x>=v.left&&p.x<=v.left+v.width)||pos;targetMeasure=target.measure;nextStart=Math.max(0,Math.min(Math.max(0,target.span-n.duration),Math.round((p.x-target.startX)/target.beatWidth*(M.tuplet(n)?24:8))/(M.tuplet(n)?24:8)));const translated=target.startX+nextStart*target.beatWidth-(pos.startX+originalStart*pos.beatWidth);node.setAttribute('transform',`translate(${translated} 0)`);status(`Move to measure ${targetMeasure+1}, beat ${Number((nextStart+1).toFixed(3))}`);}
    else if(n.step!=='Rest'){const degrees=pitched.map(v=>Notation.degree(v.note)),delta=Math.max(-Math.min(...degrees),Math.min(62-Math.max(...degrees),-Math.round(dy/5)));nextDegree=originalDegree+delta;for(const v of pitched)pageLayout.nodes.get(v.note.id)?.setAttribute('transform',`translate(0 ${-delta*5})`);status(`Move ${pitched.length} selected notes by ${delta} staff steps.`);}
    if(timing)for(const v of entries){const layout=pageLayout.positions.get(v.mi),delta=offsets[targetMeasure]+nextStart-offsets[mi]-originalStart;pageLayout.nodes.get(v.note.id)?.setAttribute('transform',`translate(${delta*layout.beatWidth} 0)`);}
    drawSelection();
    if(timing)drawBeatGuides(targetMeasure,nextStart);
  };
  const finish=e=>{node.removeEventListener('pointermove',move);node.removeEventListener('pointerup',finish);node.removeEventListener('pointercancel',cancel);node.classList.remove('dragging');
    if(!changed){chooseRange(n,mi,timing,event.ctrlKey||event.metaKey);return;}
    if(changed&&((timing&&(nextStart!==originalStart||targetMeasure!==mi))||(!timing&&nextDegree!==originalDegree&&n.step!=='Rest'))){
      const delta=timing?offsets[targetMeasure]+nextStart-offsets[mi]-originalStart:nextDegree-originalDegree;
      if(timing&&entries.some((v,i)=>originalTimes[i]+delta<0||originalTimes[i]+delta+M.metricDuration(v.note)>total+1e-6)){render();status('The selection would extend past the start or end of the score. Nothing moved.',true);return;}
      checkpoint();if(timing){for(const [i,v] of entries.entries()){const time=Math.max(0,originalTimes[i]+delta);let dest=offsets.length-1;while(dest>0&&offsets[dest]>time+1e-6)dest--;if(dest!==v.mi){part().measures[v.mi].notes=part().measures[v.mi].notes.filter(other=>other.id!==v.note.id);part().measures[dest].notes.push(v.note);}v.note.start=time-offsets[dest];M.resetBeams(part().measures[v.mi]);M.resetBeams(part().measures[dest]);if(v.note.id===n.id)measureIndex=dest;if(v.note.id===rangeAnchor?.id)rangeAnchor.measure=dest;}}
      else for(const v of pitched){const degree=Notation.degree(v.note)+delta;v.note.step='CDEFGAB'[degree%7];v.note.octave=Math.floor(degree/7);}
      commit();if(!timing)previewPitch(n);status('Selection moved together. Ctrl+Z to undo.');
    }else render();
  };
  const cancel=()=>{node.removeEventListener('pointermove',move);node.removeEventListener('pointerup',finish);node.removeEventListener('pointercancel',cancel);render();};
  node.addEventListener('pointermove',move);node.addEventListener('pointerup',finish);node.addEventListener('pointercancel',cancel);
}
let quickPitchChanged=false,quickLengthChanged=false;
function fillQuickNote(n){
  quickPitchChanged=false;quickLengthChanged=false;
  $('quick-apply').textContent=selectedEntries(n).length>1?'Apply to selection':'Apply to note';
  $('quick-note-label').textContent=n?`Measure ${measureIndex+1} · ${n.step==='Rest'?'Rest':n.step+n.octave}`:'Select a note';
  for(const id of ['quick-length','quick-dots','quick-apply'])$(id).disabled=!n;
  $('quick-alter').disabled=!n||n.step==='Rest';
  $('quick-alter').value=n?String(n.alter):'0';
  const written=n?M.notation(n):{base:1,dots:0};
  $('quick-length').value=[4,2,1,.5,.25,.125].includes(written.base)?String(written.base):'custom';
  $('quick-dots').value=String(written.dots);
}
$('quick-alter').onchange=()=>{quickPitchChanged=true;};
for(const id of ['quick-length','quick-dots'])$(id).onchange=()=>{quickLengthChanged=true;};
$('quick-apply').onclick=()=>{
  const n=current();if(!n||!quickPitchChanged&&!quickLengthChanged)return;
  const base=Number($('quick-length').value),dots=Number($('quick-dots').value),entries=selectedEntries(n);
  if(quickLengthChanged&&!Number.isFinite(base)){status('Choose a length before changing dots on a custom duration.',true);return;}
  checkpoint();
  if(quickPitchChanged&&n.step!=='Rest')n.alter=Number($('quick-alter').value);
  if(quickLengthChanged)for(const {note:v} of entries){const ratio=M.tuplet(v);v.type=({4:'whole',2:'half',1:'quarter',0.5:'eighth',0.25:'16th',0.125:'32nd'})[base];v.dots=dots;v.duration=base*(2-2**-dots)*(ratio?ratio.normal/ratio.actual:1);if(ratio)v.tuplet={...ratio};delete v.beams;}
  const preview=quickPitchChanged;commit();if(preview)previewPitch(n);
  status(`${entries.length>1?'Selection':'Selected note'} updated. All note start times and unselected notes are unchanged. Ctrl+Z to undo.`);
};
function fillForm(){const n=current();fillQuickNote(n);$('apply').disabled=!n;$('delete').disabled=!n;$('beam-mode').disabled=!n;$('beam-mode').value=n?.beamMode||'auto';if(!n)return;
  $('pitch').value=n.step;$('alter').value=n.alter;$('octave').value=n.octave;$('beats').value=n.duration;$('velocity').value=Math.round(n.velocity);$('articulation').value=n.articulation||'';$('tie').checked=n.tie;$('grace-note').checked=!!n.grace;$('trill-note').checked=!!n.trill;$('trill-alter').value=n.trillAlter??'';
  const durations=[4,2,1,.5,.25,.125],written=M.notation(n),ratio=M.tuplet(n);$('triplet').checked=ratio?.actual===3&&ratio?.normal===2;$('dotted').checked=written.dots===1;$('duration').value=durations.includes(written.base)?String(written.base):'custom';
}
function formNote(){const n=M.note($('pitch').value,Number($('octave').value),Number($('beats').value));Object.assign(n,{alter:Number($('alter').value),velocity:Number($('velocity').value),articulation:$('articulation').value,tie:$('tie').checked});if(!Number.isFinite(n.duration)||n.duration<=0||n.duration>32||!Number.isInteger(n.octave)||n.octave<0||n.octave>8||!Number.isFinite(n.velocity)||n.velocity<1||n.velocity>127)throw Error('Check the octave, duration, and velocity values.');if($('duration').value!=='custom'){n.type=({4:'whole',2:'half',1:'quarter',0.5:'eighth',0.25:'16th',0.125:'32nd'})[$('duration').value];n.dots=$('dotted').checked?1:0;}n.tuplet=$('triplet').checked?{actual:3,normal:2}:null;n.grace=$('grace-note').checked;n.trill=$('trill-note').checked;n.trillAlter=$('trill-alter').value===''?null:Number($('trill-alter').value);return n;}
function edited(fn){try{fn();commit();status('Changes saved in this browser.');}catch(e){status(e.message,true);}}
$('note-form').onsubmit=e=>{e.preventDefault();edited(()=>{const n=current();if(!n)return;const next=formNote(),pitchChanged=M.midi(next)!==M.midi(n),entries=selectedEntries(n);if(entries.length>1&&(Math.abs(next.duration-n.duration)>1e-6||next.type!==n.type||next.dots!==(n.dots||0))){checkpoint();for(const {note:v} of entries){v.duration=next.duration;delete v.type;delete v.dots;if(next.type)v.type=next.type;v.dots=next.dots||0;v.tuplet=next.tuplet;delete v.tupletStart;delete v.tupletStop;delete v.beams;}return;}checkpoint();const delta=M.metricDuration(next)-M.metricDuration(n);if(Math.abs(delta)>.000001){delete n.type;delete n.dots;M.resetBeams(measure());}for(const later of measure().notes)if(later.voice===n.voice&&later.staff===n.staff&&later.start>n.start)later.start=Math.max(0,later.start+delta);if(Math.abs(delta)>.000001){delete n.tupletStart;delete n.tupletStop;}else if(!next.tuplet&&M.tuplet(n)?.actual!==3)next.tuplet=n.tuplet;Object.assign(n,next,{id:n.id,start:n.start,voice:n.voice,staff:n.staff});if(pitchChanged)previewPitch(n);});};
$('add-note').onclick=()=>edited(()=>{const n=formNote();checkpoint();const selectedNote=current();n.voice=selectedNote?.voice||'1';n.staff=selectedNote?.staff||'1';n.start=Math.max(0,...measure().notes.filter(v=>v.voice===n.voice&&v.staff===n.staff).map(v=>v.start+M.metricDuration(v)));measure().notes.push(n);selected=n.id;});
$('delete').onclick=()=>edited(()=>{if(!current())return;checkpoint();measure().notes=measure().notes.filter(n=>n.id!==selected);M.resetBeams(measure());selected=null;});
$('beam-mode').onchange=()=>{const n=current();if(!n)return;const value=$('beam-mode').value;checkpoint();n.beamMode=value;delete n.beams;commit();};
$('rebeam').onclick=()=>{checkpoint();M.resetBeams(measure());for(const n of measure().notes)delete n.beamMode;commit();status('Beams regrouped using this measure’s time signature.');};
$('grace-group').onclick=()=>{const n=current();if(!n){status('Select a note in the beamed group first.',true);return;}const group=M.beamPlan(measure()).groups.find(g=>g.some(slot=>slot.notes.some(v=>v.id===n.id)))?.flatMap(slot=>slot.notes);if(!group||group.some((v,i)=>v.step==='Rest'||i&&v.start===group[i-1].start)){status('Select a beamed group of successive notes, rather than a chord or rest.',true);return;}checkpoint();M.makeGraceGroup(measure(),group);commit();status(`Converted ${group.length} notes into one grace group: zero measure beats. Undo restores the original rhythm.`);};
$('grace-range').onclick=()=>{const group=measure().notes.filter(n=>rangeIds.includes(n.id)).sort((a,b)=>a.start-b.start);if(!group.length)return;if(group.some((n,i)=>n.step==='Rest'||n.staff!==group[0].staff||n.voice!==group[0].voice||i&&n.start===group[i-1].start&&!n.grace)){status('Select successive pitched notes in one voice; chords and rests cannot become this grace group.',true);return;}checkpoint();M.makeGraceGroup(measure(),group);const count=group.length;commit();status(`Converted ${count} selected notes to grace notes. Ctrl+Z to undo.`);};
function convertSelectionTuplet(actual=3,force=false){
  const normal=actual===2?3:2**Math.floor(Math.log2(actual-1));
  const entries=selectedEntries().filter(v=>rangeIds.includes(v.note.id)&&!v.note.grace);
  if(!force&&entries.length&&entries.every(v=>M.tuplet(v.note))){
    checkpoint();const lanes=new Map();for(const v of entries){const key=`${v.mi}/${v.note.staff}/${v.note.voice}`;if(!lanes.has(key))lanes.set(key,[]);lanes.get(key).push(v.note);}
    for(const notes of lanes.values()){
      const slots=[];for(const n of notes.sort((a,b)=>a.start-b.start)){if(!slots.length||Math.abs(slots.at(-1).start-n.start)>1e-6)slots.push({start:n.start,notes:[]});slots.at(-1).notes.push(n);}
      let oldEnd=-1,newEnd=0;for(const slot of slots){const start=Math.abs(slot.start-oldEnd)<1e-6?newEnd:slot.start;oldEnd=slot.start+Math.max(...slot.notes.map(n=>n.duration));
        for(const n of slot.notes){const ratio=M.tuplet(n);n.start=start;n.duration*=ratio.actual/ratio.normal;delete n.tuplet;delete n.tupletStart;delete n.tupletStop;delete n.beams;delete n.beamMode;}
        newEnd=start+Math.max(...slot.notes.map(n=>n.duration));
      }
    }
    commit();status(`Converted ${entries.length} tuplet notes to regular durations. Ctrl+Z to undo.`);return;
  }
  if(!entries.length)return;
  const lanes=new Map();for(const v of entries){const key=`${v.mi}/${v.note.staff}/${v.note.voice}`;if(!lanes.has(key))lanes.set(key,[]);lanes.get(key).push(v.note);}
  const plan=[];let groups=0;
  for(const notes of lanes.values()){
    const slots=[];for(const n of notes.sort((a,b)=>a.start-b.start)){if(!slots.length||Math.abs(slots.at(-1).start-n.start)>1e-6)slots.push({start:n.start,notes:[]});slots.at(-1).notes.push(n);}
    let cursor=slots[0].start;
    for(let i=0;i<slots.length;i+=actual){const batch=slots.slice(i,i+actual);
      batch.forEach((slot,j)=>{let length=0;for(const n of slot.notes){const written=M.notation(n),prior=M.tuplet(n),duration=n.duration*(prior?prior.actual/prior.normal:1)*normal/actual,type=({4:'whole',2:'half',1:'quarter',0.5:'eighth',0.25:'16th',0.125:'32nd',0.0625:'64th',0.03125:'128th'})[written.base];plan.push({n,start:cursor,duration,type,dots:written.dots,first:j===0,last:j===batch.length-1});length=Math.max(length,duration);}cursor+=length;});groups++;
    }
  }
  checkpoint();for(const v of plan){const n=v.n;n.start=v.start;n.duration=v.duration;if(v.type)n.type=v.type;n.dots=v.dots;n.tuplet={actual,normal};delete n.beams;delete n.beamMode;delete n.tupletStart;delete n.tupletStop;if(v.first)n.tupletStart=true;if(v.last)n.tupletStop=true;}
  commit();status(`Converted ${plan.length} selected notes/rests into ${groups} tuplet groups (${actual}:${normal}), preserving written lengths and dots. Unselected notes and grace notes stayed in place. Ctrl+Z to undo.`);
}
$('triplet-range').onclick=()=>convertSelectionTuplet();
$('triplet-range').oncontextmenu=e=>{e.preventDefault();const value=prompt('Tuplet number (2–12). Examples: 2 = duplet, 3 = triplet, 5 = quintuplet.');if(value===null)return;const actual=Number(value);if(!Number.isInteger(actual)||actual<2||actual>12){status('Enter a whole number from 2 to 12.',true);return;}convertSelectionTuplet(actual,true);};
$('repair-timing').onclick=()=>{
  const fixed=structuredClone(score);let count=0,checked=0;const remaining=[];
  for(const p of fixed.parts)for(const [i,m] of p.measures.entries()){
    checked++;if(M.repairVoiceTiming(m,true))count++;
    if(!M.isShort(m)&&Math.abs(M.extent(m)-M.capacity(m))>1e-6)remaining.push(`${p.name}, measure ${i+1}`);
  }
  if(count){checkpoint();score=fixed;commit();}
  status(`Checked all ${checked} measures; removed proven gaps in ${count}. Partial voices and overlapping rhythms were left in place. No notes added, removed, or changed; pitches and durations are unchanged.`+(remaining.length?` ${remaining.length} unresolved: ${remaining.slice(0,8).join('; ')}${remaining.length>8?'; …':''}. Their written durations or voice assignments need review; moving alone cannot safely resolve them.`:'')+(count?' Ctrl+Z to undo.':''));
};
$('duration').onchange=$('dotted').onchange=$('triplet').onchange=()=>{if($('duration').value!=='custom')$('beats').value=Number($('duration').value)*($('dotted').checked?1.5:1)*($('triplet').checked?2/3:1);};
$('beats').oninput=()=>{$('duration').value='custom';$('dotted').checked=false;$('triplet').checked=false;};
$('part').onchange=()=>{stop();partIndex=Number($('part').value);measureIndex=0;selected=null;render();};
$('part-transpose').onchange=()=>{const value=Number($('part-transpose').value);checkpoint();if(value)part().transpose=value;else delete part().transpose;commit();status(`${part().name} ${value?'sounds '+Math.abs(value)+' semitone'+(Math.abs(value)===1?'':'s')+(value>0?' higher':' lower')+' than written':'sounds as written'}. Notation is unchanged.`);};
$('part-wave').onchange=()=>{const value=$('part-wave').value;checkpoint();if(value)part().wave=value;else delete part().wave;commit();status('Tone updated for '+part().name+'. Playback and audio export use this setting.');};
$('measure-length').onchange=()=>{const value=$('measure-length').value;checkpoint();for(const p of score.parts){const m=p.measures[measureIndex];if(m)m.timing=value;}commit();status('Measure length updated across all parts. Short measures play only their written notes and rests.');};
$('apply-meter-all').onclick=()=>{const [beats,beatType]=$('meter').value.split('/').map(Number);checkpoint();for(const p of score.parts)for(const m of p.measures){m.beats=beats;m.beatType=beatType;M.resetBeams(m);}score.meterUncertain=false;score.warnings=score.warnings.filter(w=>!w.startsWith('No opening time signature was recognized.'));M.validate(score);commit();status(`Applied ${beats}/${beatType} to every measure and part in this movement. Undo restores previous meter changes.`);};
$('measure').onchange=()=>{measureIndex=Number($('measure').value);selected=null;render();};
for(const id of ['clef','meter','repeat'])$(id).onchange=()=>{const value=$(id).value;checkpoint();if(id==='meter'){[measure().beats,measure().beatType]=value.split('/').map(Number);measure().pickup=false;M.resetBeams(measure());}else if(id==='clef'){const staff=current()?.staff||'1',start=current()?.start||0;if(start>1e-6){measure().clefChanges=(measure().clefChanges||[]).filter(c=>c.staff!==staff||Math.abs(c.start-start)>1e-6);measure().clefChanges.push({staff,start,clef:value});}else{measure().staffClefs={...measure().staffClefs,[staff]:value};if(staff==='1')measure().clef=value;}}else measure()[id]=value;commit();};
$('title').onchange=()=>{checkpoint();score.title=$('title').value.trim()||'Untitled score';commit();};
$('tempo').onchange=()=>{const value=Number($('tempo').value);if(value<20||value>300||!Number.isFinite(value)){status('Tempo must be 20–300 BPM.',true);$('tempo').value=score.tempo;return;}checkpoint();score.tempo=value;commit();};
$('add-measure').onclick=()=>{checkpoint();const last=part().measures.at(-1);part().measures.push({...M.measure(),clef:last.clef,staffClefs:{...last.staffClefs},beats:last.beats,beatType:last.beatType,fifths:last.fifths});measureIndex=part().measures.length-1;selected=null;commit();};
function restore(snapshotText){const state=JSON.parse(snapshotText);score=state.score;partIndex=state.partIndex;measureIndex=state.measureIndex;selected=state.selected;movementIndex=state.movementIndex;rangeAnchor=state.rangeAnchor||null;rangeIds=state.rangeIds||[];importedScores=state.collection||[];if(importedScores[movementIndex]&&importedScores[movementIndex].score===null)importedScores[movementIndex].score=score;options($('movement'),importedScores.map((e,i)=>[i,e.name]),movementIndex);$('movement-label').hidden=importedScores.length<2;commit();}
$('undo').onclick=()=>{if(!history.length)return;stop();redoHistory.push(snapshot());trimHistory(redoHistory);restore(history.pop());status('Undone. Ctrl+Shift+Z to redo.');};
$('redo').onclick=()=>{if(!redoHistory.length)return;stop();history.push(snapshot());restore(redoHistory.pop());status('Redone.');};
function replaceScore(s,message,index=-1,collection=null){const valid=M.validate(structuredClone(s));checkpoint();score=valid;if(collection)importedScores=collection;movementIndex=index;partIndex=0;measureIndex=0;selected=null;options($('movement'),importedScores.map((e,i)=>[i,e.name]),movementIndex);$('movement-label').hidden=importedScores.length<2;$('subtitle').textContent='Editable notation · simple synthesized playback';commit();status(message+(score.warnings.length?` ${score.warnings.length} review note${score.warnings.length>1?'s':''} · open Review notes in the toolbar.`:''));}
$('demo').onclick=()=>replaceScore(M.demo(),'Practice melody loaded. This is an original example, not a Bach transcription.');
$('delete-score').onclick=()=>{checkpoint();if(movementIndex>=0)importedScores.splice(movementIndex,1);movementIndex=importedScores.length?Math.min(Math.max(0,movementIndex),importedScores.length-1):-1;score=movementIndex>=0?structuredClone(importedScores[movementIndex].score):{version:1,title:'Untitled score',tempo:100,parts:[{id:'P1',name:'Melody',measures:[M.measure()]}],warnings:[]};partIndex=0;measureIndex=0;selected=null;options($('movement'),importedScores.map((e,i)=>[i,e.name]),movementIndex);$('movement-label').hidden=importedScores.length<2;if(!importedScores.length)localStorage.removeItem('score-studio-movements');commit();status('Score removed from your working collection. Undo restores it. Saved original imports remain in the import panel.');};
$('new').onclick=()=>replaceScore({version:1,title:'Untitled score',tempo:100,parts:[{id:'P1',name:'Melody',measures:[M.measure()]}],warnings:[]},'New score ready. Use Add note / rest to begin. Previous score is available with Undo.');
function download(data,name,type){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
const filename=()=>score.title.replace(/[^a-z0-9 _-]/gi,'').trim()||'score';
$('save').onclick=()=>download(JSON.stringify(score,null,2),filename()+'.json','application/json');
let savingTranscript=false;
async function saveTranscript(){
  if(savingTranscript)return;
  persist();let entry=importedScores[movementIndex];
  if(!entry?.sourceJob){
    const picker=$('import-job');
    if(!picker?.value){$('save').click();status('No saved import is linked. Downloaded your edited project instead.');return;}
    document.getElementById('save-transcript-dialog')?.remove();const dialog=document.createElement('dialog');dialog.id='save-transcript-dialog';
    dialog.innerHTML='<h2>Save edits to an import</h2><p>This working copy predates import linking. Choose its original saved import. Its recognition result will be preserved.</p><select id="save-import-target"></select><p><button id="save-import-cancel">Cancel</button> <button id="save-import-confirm" class="primary">Save changes</button></p>';
    document.body.append(dialog);$('save-import-target').replaceChildren(...[...picker.options].map(o=>o.cloneNode(true)));$('save-import-target').value=picker.value;
    $('save-import-cancel').onclick=()=>dialog.close();dialog.onclose=()=>dialog.remove();
    $('save-import-confirm').onclick=()=>{const job=$('save-import-target').value;if(!job)return;if(!entry){entry={name:score.title,score:structuredClone(score)};importedScores=[entry];movementIndex=0;}for(const [i,e] of importedScores.entries()){e.sourceJob=job;e.sourceIndex=i;}dialog.close();saveTranscript();};dialog.showModal();return;
  }
  savingTranscript=true;status('Saving edited transcription to disk…');
  try{const entries=importedScores.filter(e=>e.sourceJob===entry.sourceJob);const response=await fetch(`api/jobs/${entry.sourceJob}/save`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({scores:entries.map(e=>({index:e.sourceIndex,name:e.score.title,score:e.score,xml:M.exportXML(e.score)}))})});const result=await response.json();if(!response.ok)throw Error(result.error||'Save failed.');persist();status('Saved all edited movements to the original import. Reopening it will keep your changes. Original recognition retained as a backup.');}catch(e){status('Could not save to disk: '+e.message,true);}finally{savingTranscript=false;}
}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();saveTranscript();}});
$('export').onclick=()=>download(M.exportXML(score),filename()+'.musicxml','application/vnd.recordare.musicxml+xml');
let exportingAudio=false;
async function exportAudio(all=false){if(exportingAudio)return;exportingAudio=true;stop();persist();$('export-audio').disabled=true;$('export-all').disabled=true;$('export-progress').hidden=false;
  try{const format=$('audio-format').value,entries=(all&&importedScores.length?importedScores:[{name:score.title,score}]).map(e=>({name:e.name,score:structuredClone(e.score)})),wave=$('wave').value,volume=Number($('volume').value)/100,files=[];
    for(let i=0;i<entries.length;i++){const entry=entries[i],name=entry.score.title||entry.name;status(`Rendering ${i+1}/${entries.length}: ${name}…`);$('export-progress').value=i/entries.length;const wav=await AudioExport.renderWav(entry.score,{wave,volume}),data=format==='ogg'?await AudioExport.encodeOgg(wav):wav;const clean=name.replace(/[<>:"/\\|?*\x00-\x1f]/g,'').trim()||`Movement ${i+1}`;files.push({name:`${all?String(i+1).padStart(2,'0')+' - ':''}${clean}.${format}`,data});await new Promise(resolve=>setTimeout(resolve,0));}
    if(all)download(AudioExport.zip(files),'Score soundtrack - movements.zip','application/zip');else download(files[0].data,files[0].name,format==='ogg'?'audio/ogg':'audio/wav');$('export-progress').value=1;status(`Exported ${files.length} ${files.length===1?'movement':'movements'} as ${format.toUpperCase()}${all?' in a ZIP file':''}.`);
  }catch(e){status('Audio export failed: '+e.message,true);}finally{exportingAudio=false;$('export-audio').disabled=false;$('export-all').disabled=false;$('export-progress').hidden=true;}
}
$('export-audio').onclick=()=>exportAudio(false);$('export-all').onclick=()=>exportAudio(true);
function stop(){window.ScoreHooks?.onStop?.();playing=false;clearInterval(timer);cancelAnimationFrame(playheadFrame);timer=null;for(const osc of active){try{osc.stop();}catch{}}active=[];$('play').textContent='▶ Play';$('position').textContent='Ready to play';document.querySelectorAll('.playhead').forEach(el=>el.setAttribute('visibility','hidden'));document.querySelectorAll('.playing').forEach(el=>{el.classList.remove('playing');el.style.color=el.classList.contains('selected')?'#b28629':'#28372c';});}
let lastFollowRow='';
function animatePlayhead(){if(!playing)return;const seconds=Math.max(0,audio.currentTime-started),mark=schedule.marks.filter(m=>m.time<=seconds).at(-1),pos=mark&&pageLayout.positions.get(mark.measure);
  document.querySelectorAll('.playhead').forEach(el=>el.setAttribute('visibility','hidden'));
  if(pos){const beat=schedule.beatAt(seconds)-mark.beat,x=Math.min(pos.endX,pos.startX+Math.max(0,beat)*pos.beatWidth),line=pos.svg.querySelector('.playhead');line.setAttribute('x1',x);line.setAttribute('x2',x);line.setAttribute('y1',pos.top-50);line.setAttribute('y2',(pos.bottom??pos.top+40)+35);line.setAttribute('visibility','visible');
    const key=pos.page+'/'+pos.top;if($('follow').checked&&lastFollowRow!==key){const rect=line.getBoundingClientRect(),viewport=$('score').getBoundingClientRect();if(rect.top<viewport.top+25||rect.bottom>viewport.bottom-25)$('score').scrollTop+=rect.top-viewport.top-70;lastFollowRow=key;}
  }playheadFrame=requestAnimationFrame(animatePlayhead);
}
function tone(freq,time,duration,velocity,type){const osc=Synth.note(audio,master,{freq,time,duration,velocity,wave:type});active.push(osc);osc.onended=()=>{active=active.filter(o=>o!==osc);};}
let previewOsc=null,previewSerial=0;
async function previewPitch(n){if(!n||n.step==='Rest')return;const serial=++previewSerial,freq=440*2**((M.midi(n)+(part()?.transpose||0)-69)/12),wave=M.partWave(part(),$('wave').value);try{audio ||= new(window.AudioContext||window.webkitAudioContext)();await audio.resume();if(serial!==previewSerial)return;master ||= Synth.master(audio,Number($('volume').value)/100);master.gain.value=Number($('volume').value)/100;try{previewOsc?.stop();}catch{}previewOsc=Synth.note(audio,master,{freq,time:audio.currentTime,duration:.22,velocity:n.velocity,wave});}catch(e){status('Pitch preview unavailable: '+e.message,true);}}
async function play(fromMeasure=0){if(playing){stop();return;}try{audio ||= new(window.AudioContext||window.webkitAudioContext)();await audio.resume();master ||= Synth.master(audio,Number($('volume').value)/100);master.gain.value=Number($('volume').value)/100;
  schedule=M.timeline(score,$('solo').checked?partIndex:null);if(!schedule.events.length){status('Add some notes before playing.',true);return;}const offset=schedule.marks.find(m=>m.measure===fromMeasure)?.time||0;
  schedule.events=schedule.events.filter(n=>n.time+n.seconds>offset+1e-6).map(n=>n.time<offset?{...n,seconds:n.seconds-(offset-n.time),time:offset}:n);
  playing=true;eventIndex=0;clickIndex=schedule.clicks.findIndex(c=>c.time>=offset-1e-6);if(clickIndex<0)clickIndex=schedule.clicks.length;started=audio.currentTime+.08-offset;$('play').textContent='■ Stop';window.ScoreHooks?.onPlay?.({audio,started,offset,schedule});
  const tick=()=>{if(!playing)return;const now=audio.currentTime-started,horizon=now+.15;
    while(eventIndex<schedule.events.length&&schedule.events[eventIndex].time<horizon){const n=schedule.events[eventIndex++];const length=Math.max(.018,n.seconds*(n.ids.length>1?1:n.articulation==='staccato'?.45:n.articulation==='tenuto'?1:.92));tone(440*2**((M.midi(n)+(n.sounding||0)-69)/12),Math.max(audio.currentTime,started+n.time),length,n.velocity*(n.articulation==='accent'?1.3:1),M.partWave(score.parts[n.part],$('wave').value));}
    while(clickIndex<schedule.clicks.length&&schedule.clicks[clickIndex].time<horizon){const c=schedule.clicks[clickIndex++];if($('metronome').checked)tone(c.strong?1400:1000,Math.max(audio.currentTime,started+c.time),.025,50,'sine');}
    const ids=new Set(schedule.highlights.filter(n=>n.part===partIndex&&n.time<=now&&n.end>now).map(n=>n.id));document.querySelectorAll('[data-id]').forEach(el=>{const on=ids.has(el.dataset.id);el.classList.toggle('playing',on);el.style.color=on?'#308c6c':el.classList.contains('selected')?'#b28629':'#344333';});
    const mark=schedule.marks.filter(m=>m.time<=now).at(-1);$('position').textContent=`${mark?'Measure '+(mark.measure+1)+' · ':''}${Math.max(0,now).toFixed(1)}s / ${schedule.duration.toFixed(1)}s`;
    if(now>schedule.duration+.1){const loop=$('loop').checked;stop();if(loop)play();}
  };tick();timer=setInterval(tick,25);lastFollowRow='';playheadFrame=requestAnimationFrame(animatePlayhead);
  }catch(e){stop();status('Playback unavailable: '+e.message,true);}}
$('play').onclick=()=>play();$('stop').onclick=stop;$('solo').onchange=stop;$('volume').oninput=()=>{if(master)master.gain.setTargetAtTime(Number($('volume').value)/100,audio.currentTime,.02);};
document.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.target.matches('input,textarea'))return;if(e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click();}else if(e.key.toLowerCase()==='y'){e.preventDefault();$('redo').click();}});
document.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.target.closest('input,select,textarea,[contenteditable="true"],dialog')||e.ctrlKey||e.metaKey||e.altKey||!current())return;e.preventDefault();nudgeSelection(e.key==='ArrowRight'?1:-1);});
document.addEventListener('keydown',e=>{if(e.target.closest('input,select,textarea,[contenteditable="true"],dialog')||e.ctrlKey||e.metaKey||e.altKey)return;if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();play();}if(['ArrowUp','ArrowDown'].includes(e.key)&&current()){e.preventDefault();const n=current(),notes=selectedEntries(n).map(v=>v.note).filter(v=>v.step!=='Rest'),delta=e.key==='ArrowUp'?1:-1;if(!notes.length||notes.some(v=>M.midi(v)+delta<12||M.midi(v)+delta>119))return;checkpoint();const names=['C','C','D','D','E','F','F','G','G','A','A','B'];for(const v of notes){const value=M.midi(v)+delta;v.step=names[value%12];v.alter=[1,3,6,8,10].includes(value%12)?1:0;v.octave=Math.floor(value/12)-1;}commit();previewPitch(notes[0]);}});
let importing=false,importedScores=[],movementIndex=-1;
function loadRecognized(entries,message){
  if(!entries.length)throw Error('No recognized scores are available yet.');
  const parsed=entries.map(e=>({...e,score:e.score?M.validate(e.score):M.parseXML(e.xml)}));for(const e of parsed){if(e.name&&!/mvt\d|input|bach-cello-suite-1/i.test(e.name))e.score.title=e.name;delete e.xml;}const first=parsed[0].score;
  replaceScore(first,message+(entries.length>1?` ${entries.length} movements found; choose one in the movement selector.`:''),0,parsed);
}
$('movement').onchange=()=>{try{const index=Number($('movement').value),entry=importedScores[index];replaceScore(entry.score,'Opened '+entry.name+'. Your edits are kept when switching movements.',index);}catch(e){status(e.message,true);}};
$('bach').onclick=async()=>{try{if(location.protocol==='file:'){location.href='http://127.0.0.1:8765/?bach=1';return;}status('Opening the recognized Bach PDF…');const response=await fetch('api/library'),result=await response.json();if(!response.ok)throw Error(result.error||'Could not load the transcription.');loadRecognized(result.scores,'Opened your Bach Suite I scan. Review the transcription against the original.');const el=document.createElement('iframe');el.src='/bach-cello-suite-1.pdf';el.title='Original Bach Suite I PDF';$('source').replaceChildren(el);$('source-panel').hidden=false;}catch(e){status(e.message,true);}};
async function importFile(file){if(!file||importing)return;const limit=/\.(json|xml|musicxml)$/i.test(file.name)?128:200;if(file.size>limit*1024*1024){status(`Please choose a file smaller than ${limit} MB.`,true);return;}importing=true;$('file').disabled=true;stop();
  try{const ext=file.name.split('.').pop().toLowerCase();let imported;
    // Let the status paint before a large file blocks the page while it is read.
    if(['json','xml','musicxml'].includes(ext)){status(`Reading ${file.name}${file.size>4e6?' (large score; this can take a few seconds)':''}…`);await new Promise(r=>requestAnimationFrame(()=>setTimeout(r)));}
    if(ext==='json')imported=M.validate(JSON.parse(await file.text()));
    else if(['xml','musicxml'].includes(ext))imported=M.parseXML(await file.text());
    else{
      if(!['pdf','png','jpg','jpeg','tif','tiff','bmp','mxl'].includes(ext))throw Error('Choose a PDF, image, MusicXML, MXL, or Score project.');
      if(ext!=='mxl'){if(sourceURL)URL.revokeObjectURL(sourceURL);sourceURL=URL.createObjectURL(file);const el=document.createElement(ext==='pdf'?'iframe':'img');el.src=sourceURL;el.title='Original sheet music';el.alt='Original sheet music';$('source').replaceChildren(el);$('source-panel').hidden=false;$('source-panel').open=true;}
      if(!['http:','https:'].includes(location.protocol))throw Error('PDF/image recognition and MXL import require the local service. Run python server.py, then open http://127.0.0.1:8765.');
      status(ext==='mxl'?'Opening compressed MusicXML…':'Recognizing your score… This may take several minutes.');
      const query=new URLSearchParams({ext,name:file.name,dpi:window.ScoreImports?.dpi()||300});
      const response=await fetch('api/import?'+query,{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:file});const result=await response.json().catch(()=>({error:'Local recognition service unavailable. Double-click Start Studio.cmd.'}));if(!response.ok)throw Error(result.error||'Import failed.');if(result.job){window.ScoreImports.watch(result.job);status('Recognition started. Follow its progress in the import panel; open the score when it finishes.');return;}if(result.scores){loadRecognized(result.scores,`Imported ${file.name}${result.cached?' from the local transcription cache':''}. Review the notes against the original.`);return;}imported=M.parseXML(result.xml);
    }
    replaceScore(imported,'Imported '+file.name+'. Compare pitches and rhythms with the original before relying on playback.');
  }catch(e){status(e.message,true);}finally{importing=false;$('file').disabled=false;$('file').value='';}
}
$('file').onchange=e=>importFile(e.target.files[0]);$('drop').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('file').click();}};
for(const name of ['dragenter','dragover'])$('drop').addEventListener(name,e=>{e.preventDefault();$('drop').classList.add('drag');});
for(const name of ['dragleave','drop'])$('drop').addEventListener(name,e=>{e.preventDefault();$('drop').classList.remove('drag');if(name==='drop')importFile(e.dataTransfer.files[0]);});
try{const saved=localStorage.getItem('score-studio-v1');if(saved){score=M.validate(JSON.parse(saved));$('subtitle').textContent='Restored from this browser';}const collection=JSON.parse(localStorage.getItem('score-studio-movements')||'null');if(collection?.entries?.length){importedScores=collection.entries.map(e=>({name:String(e.name),score:M.validate(e.score),sourceJob:e.sourceJob,sourceIndex:e.sourceIndex}));movementIndex=Number.isInteger(collection.index)&&collection.index>=0&&collection.index<importedScores.length?collection.index:-1;options($('movement'),importedScores.map((e,i)=>[i,e.name]),movementIndex);$('movement-label').hidden=importedScores.length<2;}}catch{status('Could not restore all saved movements. Use your saved project files if needed.',true);}
render();
if(new URLSearchParams(location.search).has('bach'))$('bach').click();
if(['http:','https:'].includes(location.protocol))fetch('api/health').then(r=>{if(!r.ok)throw Error('no service');return r.json();}).then(h=>{$('engine').textContent=h.omr?'● Local recognition ready':'Recognition needs Audiveris. MusicXML and project editing are ready.';}).catch(()=>{$('engine').textContent='Scan recognition only works in the local version. MusicXML editing works here.';});else $('engine').textContent='MusicXML editing is ready. For scans, start the local server (see README).';
