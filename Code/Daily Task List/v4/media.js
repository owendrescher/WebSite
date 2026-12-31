/* Media: image/video storage (IndexedDB), link previews, and task-row attachments. */
(function(){
"use strict";
const DB_NAME = "dtl_media";
let dbp = null;
function db(){
  return dbp ||= new Promise((res, rej)=>{
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = ()=>{ r.result.createObjectStore("files"); r.result.createObjectStore("previews"); };
    r.onsuccess = ()=>res(r.result);
    r.onerror = ()=>rej(r.error);
  });
}
async function idb(store, mode, fn){
  const d = await db();
  return new Promise((res, rej)=>{
    const tx = d.transaction(store, mode);
    const req = fn(tx.objectStore(store));
    tx.oncomplete = ()=>res(req.result);
    tx.onerror = ()=>rej(tx.error);
  });
}
const uid = ()=> Date.now().toString(36) + Math.random().toString(36).slice(2,8);

function readDataURL(blob){
  return new Promise((res, rej)=>{ const r = new FileReader(); r.onload = ()=>res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
}
function loadImage(src){
  return new Promise(res=>{ const i = new Image(); i.onload = ()=>res(i); i.onerror = ()=>res(null); i.src = src; });
}
/* Photos are shrunk before storing so they don't eat the browser's storage. */
async function shrink(file, max=1800){
  const url = URL.createObjectURL(file);
  const img = await loadImage(url);
  URL.revokeObjectURL(url);
  if(!img) throw new Error("That image format can't be read by the browser.");
  const k = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width*k); c.height = Math.round(img.height*k);
  const x = c.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0,0,c.width,c.height);
  x.drawImage(img, 0, 0, c.width, c.height);
  return new Promise(res=>c.toBlob(res, "image/jpeg", .86));
}
async function saveFile(file){
  const isVideo = file.type.startsWith("video/");
  if(!isVideo && !file.type.startsWith("image/")) throw new Error("Only photos and videos can be added.");
  if(isVideo && file.size > 200*1024*1024) throw new Error("Videos must be under 200 MB.");
  const key = uid();
  const blob = isVideo ? file : await shrink(file);
  await idb("files", "readwrite", s=>s.put(blob, key));
  return { ref: "idb:" + key, kind: isVideo ? "clip" : "image" };
}
const urlCache = new Map();
async function getBlob(ref){
  if(!ref || !ref.startsWith("idb:")) return null;
  return await idb("files", "readonly", s=>s.get(ref.slice(4))) || null;
}
/* Turns a stored ref (or a legacy data URL) into something <img>/<video> can show. */
async function srcFor(ref){
  if(!ref) return null;
  if(!ref.startsWith("idb:")) return ref.startsWith("data:") ? ref : null;
  if(!urlCache.has(ref)){
    const b = await getBlob(ref);
    if(!b) return null;
    urlCache.set(ref, URL.createObjectURL(b));
  }
  return urlCache.get(ref);
}

/* ---------- link previews ---------- */
let apiBase = null;
async function findApi(){
  if(apiBase !== null) return apiBase;
  const tries = [window.DTL_API, location.protocol.startsWith("http") ? new URL(".", location.href).href.replace(/\/$/, "") : null, "http://127.0.0.1:5055"].filter(Boolean);
  for(const base of tries){
    try{
      const r = await fetch(base + "/api/health", { signal: AbortSignal.timeout(2000) });
      if(r.ok && (await r.json()).ok) return apiBase = base;
    }catch(_e){}
  }
  return "";
}
const inflight = new Map();
function cachedPreview(url){ return idb("previews", "readonly", s=>s.get(url)).catch(()=>null); }
async function preview(url, { force=false }={}){
  url = String(url||"").trim();
  if(!/^https?:\/\//i.test(url)) throw new Error("Paste a full link starting with http:// or https://");
  if(!force){ const hit = await cachedPreview(url); if(hit && !(/spotify\.(com|link)|spotify\.app\.link/i.test(url) && hit.kind !== "music")) return hit; }
  if(inflight.has(url)) return inflight.get(url);
  const job = (async ()=>{
    const base = await findApi();
    if(!base){ apiBase = null; throw new Error("Link previews only work on the local version: open Start OwenTools and use Tasks from there"); }
    const r = await fetch(base + "/api/preview", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ url }) });
    const data = await r.json().catch(()=>({}));
    if(!r.ok) throw new Error(data.error || `Preview failed (${r.status})`);
    await idb("previews", "readwrite", s=>s.put(data, url)).catch(()=>{});
    return data;
  })().finally(()=>inflight.delete(url));
  inflight.set(url, job);
  return job;
}

window.DTLMedia = { saveFile, srcFor, getBlob, preview, cachedPreview, readDataURL, loadImage, uid, idb };

/* ---------- day tray: state.dayMedia[iso] = [{id, type, url|ref, note, mode, taskId}] ---------- */
window.dayMedia = function(iso){
  state.dayMedia ??= {};
  return state.dayMedia[iso] ??= [];
};

/* Everything attached to a day: the tray plus the link/video/image fields on tasks. */
window.collectDayMedia = function(iso){
  const out = [];
  for(const [tid, entry] of Object.entries(state.logs?.[iso] || {})){
    const m = entry?.media; if(!m) continue;
    const task = state.tasks.find(t=>String(t.id)===tid);
    const taskName = task ? (getRevisionForDate(task, iso)?.name || "") : "";
    const note = entry.record || "";
    for(const field of ["link","video"]){
      const url = (m[field]||"").trim();
      if(/^https?:\/\//i.test(url)) out.push({ id:`t${tid}-${field}`, type:"link", url, taskName, note, fromTask:true });
    }
    if(m.clip) out.push({ id:`t${tid}-clip`, type:"clip", ref:m.clip, taskName, note, fromTask:true });
    if(m.image) out.push({ id:`t${tid}-image`, type:"image", ref:m.image, taskName, note, fromTask:true });
  }
  return out.concat(state.dayMedia?.[iso] || []);
};

/* ---------- export / import keep the photos (videos are too large to inline) ---------- */
const baseDownloadJSON = window.downloadJSON;
window.downloadJSON = function(filename, obj){
  if(obj !== state) return baseDownloadJSON(filename, obj);
  (async ()=>{
    const refs = new Set(JSON.stringify(obj).match(/idb:[a-z0-9]+/g) || []);
    const mediaFiles = {};
    for(const ref of refs){
      const b = await getBlob(ref);
      if(b && b.type.startsWith("image/")) mediaFiles[ref] = await readDataURL(b);
    }
    baseDownloadJSON(filename, { ...obj, mediaFiles });
  })();
};
window.restoreMediaFiles = async function(files){
  for(const [ref, data] of Object.entries(files || {})){
    if(!/^idb:[a-z0-9]+$/.test(ref) || !String(data).startsWith("data:image/")) continue;
    const blob = await (await fetch(data)).blob();
    await idb("files", "readwrite", s=>s.put(blob, ref.slice(4)));
  }
};
})();
