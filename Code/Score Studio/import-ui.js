'use strict';
// Jobs live on disk. Reopening the browser reconnects without replacing edits.
window.ScoreImports=(()=>{
  const panel=document.createElement('section');panel.className='panel import-panel';panel.hidden=true;
  panel.innerHTML='<h2>Recognition progress</h2><label>Saved import<select id="import-job"></select></label><p id="import-state" role="status" aria-live="polite"></p><progress id="import-progress" max="1" value="0"></progress><p class="hint">Processing continues while this tab is closed. Keep the computer awake. Completed pages are saved locally.</p><div class="actions"><button id="import-pause">Pause</button><button id="import-resume">Resume</button><button id="import-open" class="primary">Open score</button><button id="import-reexamine" title="Reprocess every page of the original score with the latest recognition improvements">Reexamine</button><button id="import-rebuild" title="Re-run instrument assignment and rhythm repair on the saved recognition, without reading the pages again">Rebuild with current processing</button><button id="import-delete" class="danger">Delete saved score</button><button id="import-restore" hidden>Restore deleted score</button><button id="import-log">Show log</button></div><pre id="import-log-text" hidden></pre>';
  document.querySelector('aside').prepend(panel);
  // Saved imports arrive a moment later: hold the room they took last time, so the sidebar doesn't jump.
  const tall=Number(localStorage.getItem('score-import-height'))||0;let holding=tall>0;
  if(holding){panel.hidden=false;panel.style.cssText=`box-sizing:border-box;height:${tall}px;overflow:hidden`;for(const child of panel.children)child.style.opacity=0;}
  function settle(){
    if(holding){holding=false;panel.style.cssText='';for(const child of panel.children)child.style.opacity='';}
    localStorage.setItem('score-import-height',panel.hidden?0:Math.round(panel.getBoundingClientRect().height));
  }
  const summary=document.createElement('div');summary.className='import-progress-summary';
  summary.innerHTML='<span id="import-pages">Preparing score…</span><strong id="import-percent"></strong>';
  $('import-progress').before(summary);
  $('import-progress').setAttribute('aria-label','Pages recognized');
  const resolution=document.createElement('label');resolution.textContent='Scan resolution';
  const select=document.createElement('select');select.id='import-dpi';
  for(const [value,label] of [[300,'300 DPI · standard'],[450,'450 DPI · dense notation'],[600,'600 DPI · slower']]){const o=new Option(label,value);select.add(o);}resolution.append(select);$('drop').after(resolution);
  let pipeline=null,pipelineLabel='';
  let selectedId=null,timer=null,request=0,deletedId=sessionStorage.getItem('score-deleted-import');
  $('import-restore').hidden=!deletedId;
  async function api(path,method='GET'){const r=await fetch(path,{method});const data=await r.json();if(!r.ok)throw Error(data.error||'Import service unavailable.');return data;}
  function show(job){panel.hidden=false;const long=job.status==='completed'&&job.export_warning&&(job.message||'').startsWith(job.export_warning.slice(0,40));$('import-state').textContent=(long?'Recognition complete.':job.message||job.status)+(job.failed_pages?.length?` Recognition errors on pages ${job.failed_pages.join(', ')}. Their checkpoints are retained.`:'')+(job.excluded_pages?.length?` Excluded by the recognizer: page ${job.excluded_pages.join(', ')}. Check whether these pages contain music.`:'');
    if(job.status==='completed'&&pipeline){const note=document.createElement('span');const current=job.pipeline===pipeline;note.className='import-version '+(current?'current':'older');note.textContent=current?'✓ Current processing':'◦ Older processing · rebuild to update';note.title=current?`Built with: ${pipelineLabel}.`:'Built before the latest processing changes. “Rebuild with current processing” updates instruments, rhythm and garbled bars in seconds; “Reexamine” also re-reads every page.';$('import-state').append(document.createElement('br'),note);}
    const notes=job.status==='completed'?(job.notes||(job.export_warning?job.export_warning.split(/(?<=\.)\s+(?=[A-Z])/):[])):[];
    let box=$('import-notes');if(!box){box=document.createElement('details');box.id='import-notes';box.className='import-notes';box.innerHTML='<summary></summary><ol></ol>';$('import-state').after(box);}
    box.hidden=!notes.length;box.querySelector('summary').textContent=`Review notes (${notes.length})`;box.querySelector('ol').replaceChildren(...notes.map(t=>{const li=document.createElement('li');li.textContent=t;return li;}));
    const running=['running','starting'].includes(job.status);
    $('import-reexamine').disabled=running;$('import-rebuild').hidden=job.status!=='completed';$('import-delete').disabled=running;
    const total=Number(job.total)||0,completed=Math.max(0,Math.min(total,Number(job.completed)||0));
    const excluded=job.excluded_pages?.length||0,processed=Math.min(total,completed+excluded);
    if(total){$('import-progress').max=total;$('import-progress').value=processed;}
    else{$('import-progress').max=1;$('import-progress').removeAttribute('value');}
    const label=total?`${completed} of ${total} pages recognized${excluded?` · ${excluded} excluded`:''}`:'Preparing score…';
    $('import-pages').textContent=label;
    $('import-percent').textContent=total?`${Math.floor(processed/total*100)}%`:'';
    $('import-progress').title=label;$('import-progress').setAttribute('aria-valuetext',label);
    $('import-pause').hidden=!running;$('import-resume').hidden=running||job.status==='completed';$('import-open').hidden=job.status!=='completed';
  }
  async function refresh(){const seq=++request,id=selectedId;clearTimeout(timer);try{const data=await api('api/jobs');if(seq!==request)return;
    const chosen=data.jobs.find(j=>j.id===id)||data.jobs[0];if(!chosen){panel.hidden=!deletedId;if(deletedId){$('import-job').replaceChildren();$('import-state').textContent='Saved score deleted. Restore is available.';for(const id of ['import-open','import-pause','import-resume','import-reexamine','import-delete','import-log'])$(id).hidden=true;}return;}for(const id of ['import-reexamine','import-delete','import-log'])$(id).hidden=false;selectedId=chosen.id;
    pipeline=data.pipeline;pipelineLabel=data.pipeline_label||'';
    const groups=[['In progress',j=>j.status!=='completed'],['✓ Current processing',j=>j.status==='completed'&&j.pipeline===pipeline],['Older processing · rebuild or reexamine to update',j=>j.status==='completed'&&j.pipeline!==pipeline]];
    $('import-job').replaceChildren(...groups.map(([label,test])=>{const g=document.createElement('optgroup');g.label=label;const items=data.jobs.filter(test).sort((a,b)=>a.name.localeCompare(b.name,undefined,{sensitivity:'base'}));g.append(...items.map(j=>new Option(`${j.status==='completed'?(j.pipeline===pipeline?'✓ ':'◦ '):''}${j.name}${j.status==='completed'?'':' · '+j.status}`,j.id,false,j.id===selectedId)));return g;}).filter(g=>g.children.length));show(chosen);
  }catch(e){if(seq===request){panel.hidden=false;$('import-state').textContent='Cannot reach recognition service. Start Studio again to reconnect. '+e.message;}}finally{if(seq===request)settle();}
    if(seq===request)timer=setTimeout(refresh,3000);
  }
  async function action(name){try{const job=await api(`api/jobs/${selectedId}/${name}`,'POST');show(job);await refresh();}catch(e){$('import-state').textContent=e.message;}}
  $('import-job').onchange=()=>{selectedId=$('import-job').value;$('import-log-text').hidden=true;refresh();};
  $('import-pause').onclick=()=>action('pause');$('import-resume').onclick=()=>action('resume');
  $('import-rebuild').onclick=async()=>{const id=selectedId;if(!confirm('Rebuild this import with the current processing? Instruments and rhythm are rebuilt from the saved recognition. Saved edits to this import are set aside in its folder (not deleted).'))return;$('import-rebuild').disabled=true;$('import-state').textContent='Rebuilding instruments from the saved recognition…';try{const r=await api(`api/jobs/${id}/rebuild`,'POST');status(r.instruments.length?`Rebuilt into ${r.instruments.filter(i=>i.how!=='unplaced').length} instruments. Open the score to review them.`:'Rebuilt with the current processing. Open the score to review it.');await refresh();}catch(e){$('import-state').textContent=e.message;}finally{$('import-rebuild').disabled=false;}};
  $('import-reexamine').onclick=async()=>{const id=selectedId;$('import-reexamine').disabled=true;try{const job=await api(`api/jobs/${id}/reexamine`,'POST');selectedId=job.id;show(job);status('Reexamining every page of the original score with the latest recognition improvements, including notes, rhythms, clefs, ties, fingerings and ornaments. Your edits are preserved; open the new result when it finishes.');await refresh();}catch(e){$('import-state').textContent=e.message;$('import-reexamine').disabled=false;}};
  $('import-delete').onclick=async()=>{const id=selectedId;try{await api(`api/jobs/${id}/delete`,'POST');deletedId=id;sessionStorage.setItem('score-deleted-import',id);selectedId=null;$('import-restore').hidden=false;status('Saved import removed from the list. Restore deleted score brings it back; your working copy is unchanged.');await refresh();}catch(e){$('import-state').textContent=e.message;}};
  $('import-restore').onclick=async()=>{if(!deletedId)return;try{await api(`api/jobs/${deletedId}/restore`,'POST');selectedId=deletedId;deletedId=null;sessionStorage.removeItem('score-deleted-import');$('import-restore').hidden=true;await refresh();}catch(e){$('import-state').textContent=e.message;}};
  $('import-open').onclick=async()=>{$('import-open').disabled=true;status('Opening the recognized score. Large orchestral scores can take a moment to prepare…');try{const data=await api(`api/jobs/${selectedId}/result`);await new Promise(resolve=>setTimeout(resolve,30));loadRecognized(data.scores,'Opened recognized score. Compare all parts with the original before relying on playback.');}catch(e){status(e.message,true);}finally{$('import-open').disabled=false;}};
  $('import-log').onclick=async()=>{try{const data=await api(`api/jobs/${selectedId}/log`);$('import-log-text').textContent=data.log;$('import-log-text').hidden=false;}catch(e){$('import-state').textContent=e.message;}};
  if(['http:','https:'].includes(location.protocol))refresh();
  return {watch(job){selectedId=job.id;show(job);refresh();},dpi:()=>Number(select.value)};
})();
