// Window layout: library and edit panels that open and close, the review-notes
// popover, and a one-line status that expands on click. Loaded last.
(()=>{
  const $=id=>document.getElementById(id);
  const body=document.body,narrow=()=>matchMedia('(max-width:1150px)').matches;
  const KEY='score-studio-panels';
  let saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch{}

  function setPanel(name,open,remember=true){
    body.classList.toggle(name+'-closed',!open);
    $('toggle-'+name)?.setAttribute('aria-expanded',String(open));
    if(remember&&!narrow()){saved[name]=open;try{localStorage.setItem(KEY,JSON.stringify(saved));}catch{}}
    if(open&&narrow())setPanel(name==='library'?'inspector':'library',false,false);   // one drawer at a time
    placeOverlays();
  }
  function placeOverlays(){
    const bar=document.querySelector('.toolbar');if(!bar)return;
    const bottom=Math.round(bar.getBoundingClientRect().bottom);
    body.style.setProperty('--rail-top',bottom+'px');
    const pop=$('review-popover');if(pop)pop.style.top=(bottom+6)+'px';
  }
  const start=narrow();
  setPanel('library',start?false:saved.library!==false,false);
  setPanel('inspector',start?false:saved.inspector!==false,false);
  $('toggle-library').onclick=()=>setPanel('library',body.classList.contains('library-closed'));
  $('toggle-inspector').onclick=()=>setPanel('inspector',body.classList.contains('inspector-closed'));
  addEventListener('resize',placeOverlays);
  // Crossing into drawer width closes the drawers so they don't cover the score; widening restores the saved panels.
  matchMedia('(max-width:1150px)').addEventListener('change',e=>{
    if(e.matches){setPanel('library',false,false);setPanel('inspector',false,false);}
    else{setPanel('library',saved.library!==false,false);setPanel('inspector',saved.inspector!==false,false);}
  });
  // Picking a note or tool in a drawer on a small screen should not leave the drawer over the score.
  $('score').addEventListener('pointerdown',()=>{if(narrow()){setPanel('library',false,false);}});
  // Opening a score from the library: show it.
  for(const id of ['import-open','bach','demo'])$(id)?.addEventListener('click',()=>{if(narrow())setPanel('library',false,false);});

  // The scan needs the width: showing it folds the library away (not remembered) on smaller screens.
  const scan=$('scan-view');
  if(scan){let hiddenForScan=false;new MutationObserver(()=>{if(!scan.hidden&&innerWidth<1700&&!body.classList.contains('library-closed')){setPanel('library',false,false);hiddenForScan=true;}else if(scan.hidden&&hiddenForScan){hiddenForScan=false;if(innerWidth>1150)setPanel('library',true,false);}}).observe(scan,{attributes:true,attributeFilter:['hidden']});}

  // Edit-panel sections stay as the user left them.
  for(const box of document.querySelectorAll('#inspector details.panel[id]')){
    if(saved.sections?.[box.id]===false)box.open=false;
    box.addEventListener('toggle',()=>{saved.sections={...saved.sections,[box.id]:box.open};try{localStorage.setItem(KEY,JSON.stringify(saved));}catch{}});
  }

  /* Review notes: what recognition could not settle, listed once instead of in every status line. */
  const chip=$('review-notes'),pop=$('review-popover'),list=$('review-list');
  let shown=null;
  function refreshNotes(){
    const notes=(typeof score!=='undefined'&&score?.warnings)||[];
    const key=notes.join('\n');if(key===shown)return;shown=key;
    chip.hidden=!notes.length;$('review-count').textContent=notes.length;
    list.replaceChildren(...notes.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
    if(!notes.length)closeNotes();
  }
  function openNotes(){placeOverlays();pop.hidden=false;chip.setAttribute('aria-expanded','true');$('review-close').focus();}
  function closeNotes(){if(pop.hidden)return;pop.hidden=true;chip.setAttribute('aria-expanded','false');}
  chip.onclick=()=>pop.hidden?openNotes():closeNotes();
  $('review-close').onclick=()=>{closeNotes();chip.focus();};
  document.addEventListener('pointerdown',e=>{if(!pop.hidden&&!e.target.closest('#review-popover,#review-notes'))closeNotes();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pop.hidden){closeNotes();chip.focus();}});

  /* Status: one line; the full text is in its tooltip and opens on click. */
  const line=$('status');
  const sync=()=>{line.title=line.scrollWidth>line.clientWidth||line.classList.contains('expanded')?line.textContent:'';};
  new MutationObserver(()=>{line.classList.remove('expanded');sync();}).observe(line,{childList:true,characterData:true,subtree:true});
  line.addEventListener('click',()=>{if(line.classList.contains('expanded')||line.scrollWidth>line.clientWidth){line.classList.toggle('expanded');sync();}});

  window.ScoreHooks=window.ScoreHooks||{};const previous=window.ScoreHooks.afterRender;
  window.ScoreHooks.afterRender=()=>{previous?.();refreshNotes();};
  refreshNotes();placeOverlays();sync();
})();
