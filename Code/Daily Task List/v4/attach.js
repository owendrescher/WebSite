/* The photo / video / link fields a task asks for. Whatever is added goes straight into the day's post. */
(function(){
"use strict";
const M = window.DTLMedia;
const KINDS = ["image","video","link"];
const NOUN = { image:"a photo", video:"a video", link:"a link" };
const isUrl = v => /^https?:\/\/[^\s/]+\.[^\s]+/i.test(String(v||"").trim());

/* Tasks made before kinds existed could only say "require media": they accept all three. */
function kinds(rev){
  return Array.isArray(rev.attach) ? KINDS.filter(k=>rev.attach.includes(k)) : (rev.requireMedia ? KINDS.slice() : []);
}
const has = (m, kind)=> kind==="image" ? !!m.image : kind==="video" ? !!((m.video||"").trim() || m.clip) : !!(m.link||"").trim();

/* A card under a link field that reads the page as soon as the link is there. */
function linkCard(){
  const box = el("div", { class:"link-chip" });
  let current = null, timer = 0;
  const load = async (url, force)=>{
    box.textContent = "Preparing this for your post…";
    try{
      const p = await M.preview(url, { force });
      if(url !== current) return;
      box.textContent = "";
      box.classList.toggle("music", p.kind === "music");
      if(p.image || p.shot) box.append(el("img", { src:p.image || p.shot, alt:p.kind === "music" ? "Album cover" : "" }));
      box.append(el("div", {}, el("strong", {}, p.title || url),
        el("div", { class:"muted small" }, [p.kind === "music" ? p.author : "", p.site, p.shot ? "screenshot taken" : "", "in today's post ✓"].filter(Boolean).join(" · "))),
        el("button", { class:"btn small", type:"button", onclick:()=>window.openPostStudio?.() }, "See the post"));
    }catch(err){
      if(url !== current) return;
      box.textContent = "";
      box.append(el("span", { class:"small" }, err.message), el("button", { class:"btn small", type:"button", onclick:()=>load(url, true) }, "Retry"));
    }
  };
  return { box, set(value, delay=0){
    clearTimeout(timer);
    const url = String(value||"").trim();
    if(!isUrl(url)){ current = null; box.textContent = ""; return; }
    if(url === current) return;
    timer = setTimeout(()=>{ current = url; load(url, false); }, delay);
  } };
}

function row(dateISO, task, rev, locked){
  const wanted = kinds(rev), start = getMedia(dateISO, task.id);
  const shown = KINDS.filter(k=>wanted.includes(k) || has(start, k));
  if(!shown.length) return null;

  const wrap = el("div", { class:"attach-row", "data-attach":String(task.id) });
  const status = el("div", { class:"attach-status small muted" });
  const refreshStatus = ()=>{
    const m = getMedia(dateISO, task.id);
    const done = shown.some(k=>has(m, k));
    status.textContent = done ? "✓ Added to today's post"
      : rev.requireMedia ? "Add " + wanted.map(k=>NOUN[k]).join(" or ") + " to complete this" : "Optional, goes into today's post";
    wrap.classList.toggle("needs", !done && !!rev.requireMedia);
  };
  const save = patch => { setMedia(dateISO, task.id, patch); refreshStatus(); };
  const fileButton = (label, accept, key)=>{
    const id = `file_${key}_${dateISO}_${task.id}`.replace(/[^a-zA-Z0-9_]/g,"_");
    const input = el("input", { id, class:"media-file", type:"file", accept });
    input.disabled = locked;
    input.onchange = ()=>{
      const file = input.files?.[0];
      if(!file) return;
      status.textContent = "Saving…";
      M.saveFile(file).then(r=>{ setMedia(dateISO, task.id, { [r.kind]:r.ref }); render(); }).catch(err=>{ refreshStatus(); alert(err.message); });
    };
    return [input, el("label", { class:"btn small file-btn", for:id }, label)];
  };
  const removeButton = (title, key)=> locked ? "" : el("button", { class:"btn small", type:"button", title, onclick:()=>{ setMedia(dateISO, task.id, { [key]:"" }); render(); } }, "Remove");
  const urlField = (key, placeholder)=>{
    const card = linkCard();
    const input = el("input", { class:"input media-input", "data-for":String(task.id), "data-kind":key, type:"url", placeholder });
    input.value = start[key] || "";
    input.disabled = locked;
    input.oninput = ()=>{ save({ [key]:input.value }); card.set(input.value, 700); };
    input.onpaste = ()=>setTimeout(()=>card.set(input.value), 0);
    input.onchange = ()=>card.set(input.value);
    card.set(input.value);
    return [input, card.box];
  };

  for(const kind of shown){
    const field = el("div", { class:"attach-field attach-"+kind });
    if(kind === "link"){
      field.append(...urlField("link", "Paste a link (article, song, post…)"));
    }else if(kind === "video"){
      const [input, box] = urlField("video", "Paste a video link…");
      field.append(el("div", { class:"attach-line" }, input, ...fileButton(start.clip ? "Replace video" : "Upload video", "video/*", "clip")), box);
      if(start.clip){
        const video = el("video", { class:"media-preview", controls:"", muted:"", playsinline:"" });
        M.srcFor(start.clip).then(src=>{ if(src) video.src = src; });
        field.append(el("div", { class:"attach-line" }, video, removeButton("Remove this video", "clip")));
      }
    }else{
      const line = el("div", { class:"attach-line" });
      if(start.image){
        const img = el("img", { class:"media-preview", alt:"Attached photo" });
        M.srcFor(start.image).then(src=>{ if(src) img.src = src; });
        line.append(img);
      }
      line.append(...fileButton(start.image ? "Replace photo" : "Add photo", "image/*", "image"), start.image ? removeButton("Remove this photo", "image") : "");
      field.append(line);
    }
    wrap.append(field);
  }
  wrap.append(status);
  refreshStatus();
  return wrap;
}

/* the first field to focus when a task can't be checked yet */
function focus(card, taskId){
  card.querySelector(`[data-attach="${taskId}"] :is(.media-input, .file-btn)`)?.focus();
}

window.DTLAttach = { KINDS, kinds, has, row, focus };
})();
