// Side-by-side source page for recognized scores: shows the scanned page that
// holds the current measure, so recognized notation can be checked against it.
(()=>{
  const $=id=>document.getElementById(id);
  const score$=$('score');if(!score$)return;
  const wrap=document.createElement('div');wrap.id='score-with-scan';
  score$.parentNode.insertBefore(wrap,score$);wrap.appendChild(score$);
  const panel=document.createElement('aside');panel.id='scan-view';panel.hidden=true;panel.setAttribute('aria-label','Original page');
  panel.innerHTML='<div class="scan-bar"><button type="button" id="scan-prev" title="Previous page">‹</button><span id="scan-label">Page</span><button type="button" id="scan-next" title="Next page">›</button><label class="check" title="Turn pages with the selected measure"><input id="scan-follow" type="checkbox" checked> Follow</label><button type="button" id="scan-zoom" title="Zoom">⤢</button><button type="button" id="scan-close" title="Hide the original page">✕</button></div><div class="scan-frame"><img id="scan-image" alt="Original page"></div><p id="scan-note"></p>';
  wrap.appendChild(panel);
  const toggle=document.createElement('button');toggle.type='button';toggle.id='scan-toggle';toggle.textContent='▤ Show scan';toggle.title='Show the original scanned page beside the notation';toggle.hidden=true;
  $('solo')?.closest('label')?.after(toggle);
  let page=1,shown=false;
  const entry=()=>{try{return importedScores[movementIndex]||null;}catch{return null;}};
  const pages=()=>entry()?.pages||null;
  const pageCount=()=>{const p=pages();return p&&p.length?Math.max(...p):0;};
  function show(n){
    const e=entry();if(!e?.sourceJob)return;
    page=Math.max(1,Math.min(pageCount()||n,n));
    const img=$('scan-image'),src=`api/jobs/${e.sourceJob}/page/${page}`;
    if(img.getAttribute('src')!==src){img.src=src;}
    $('scan-label').textContent=`Page ${page}${pageCount()?' of '+pageCount():''}`;
    const p=pages(),first=p?p.indexOf(page):-1,last=p?p.lastIndexOf(page):-1;
    $('scan-note').textContent=first>=0?`Measures ${first+1}–${last+1} of this part are on this page.`+(score.parts[0].measures.length!==p.length?' Measures were added or removed since import, so pages are approximate.':''):'';
  }
  function sync(){
    const e=entry(),available=!!(e?.sourceJob&&pages()?.length&&location.protocol!=='file:');
    toggle.hidden=!available;
    if(!available){panel.hidden=true;wrap.classList.remove('with-scan');return;}
    panel.hidden=!shown;wrap.classList.toggle('with-scan',shown);
    if(shown&&$('scan-follow').checked){const p=pages();show(p[Math.min(measureIndex,p.length-1)]||1);}
  }
  toggle.onclick=()=>{shown=!shown;toggle.textContent=shown?'▤ Hide scan':'▤ Show scan';sync();if(shown&&!$('scan-follow').checked)show(page);};
  $('scan-close').onclick=()=>{shown=false;toggle.textContent='▤ Show scan';sync();};
  $('scan-prev').onclick=()=>{$('scan-follow').checked=false;show(page-1);};
  $('scan-next').onclick=()=>{$('scan-follow').checked=false;show(page+1);};
  $('scan-follow').onchange=()=>sync();
  $('scan-zoom').onclick=()=>panel.classList.toggle('zoomed');
  $('scan-image').onerror=()=>{$('scan-note').textContent='The original page could not be loaded. Start the studio with Start Studio.cmd to view scans.';};
  window.ScoreHooks=window.ScoreHooks||{};const previous=window.ScoreHooks.afterRender;
  window.ScoreHooks.afterRender=()=>{previous?.();sync();};
  window.ScanView={show,sync,get page(){return page;}};
  sync();
})();
