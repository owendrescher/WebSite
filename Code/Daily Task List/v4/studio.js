/* Post Studio: gathers a day, draws themed slides, writes captions, exports images and video. */
(function(){
"use strict";
const M = window.DTLMedia, S = window.DTLSkins, L = window.DTLSlides;

const FORMATS = {
  post:   { label:"Instagram post 4:5", W:1080, H:1350, top:64,  bottom:76,  left:60, right:60,  platform:"instagram" },
  tiktok: { label:"TikTok 9:16",        W:1080, H:1920, top:150, bottom:250, left:60, right:120, platform:"tiktok" },
  story:  { label:"IG story 9:16",      W:1080, H:1920, top:130, bottom:150, left:60, right:60,  platform:"instagram" }
};
const PARTS = [["cover","Cover"],["categories","Categories"],["stats","Day stats"],["training","Lifting"],["quests","Quests & week"],["journal","Journal (private notes)"],["media","Links, photos & videos"]];

function prefs(){
  const p = state.studio ??= {};
  p.format ||= "post"; p.handle ??= ""; p.tags ??= "#dailyrecap #productivity #habits #selfimprovement";
  p.parts = { cover:true, categories:true, training:true, stats:true, quests:true, journal:false, media:true, ...p.parts };
  p.blocks ??= {}; p.modes ??= {}; p.hidden ??= {}; p.captions ??= {};
  return p;
}

/* ================= data ================= */
function gather(iso){
  const day = fromISODate(iso);
  const present = DTLPlan.counted(iso);
  const done = present.filter(x=>getStatus(iso, x.task.id));
  const pctOf = i => { const s = computeScore(i); return s.totalAll ? s.doneAll/s.totalAll : 0; };
  const back = n => toISODate(addDays(day, -n));
  const cats = {};
  for(const x of present){
    const c = cats[x.rev.category || "Other"] ??= { done:0, total:0, names:[], open:[] };
    c.total++; if(getStatus(iso, x.task.id)){ c.done++; c.names.push(DTLPlan.label(iso, x)); } else c.open.push(x.rev.name);
  }
  const streaks = done.map(x=>({ name:x.rev.name, n:DTLPlan.streak(x.task.id, iso) })).sort((a,b)=>b.n-a.n);
  let comeback = null;
  for(const x of done){
    for(let i=1;i<=120;i++){
      if(getStatus(back(i), x.task.id)){ if(i>=4 && i>(comeback?.gap||0)) comeback = { name:x.rev.name, gap:i }; break; }
    }
  }
  const avg = (from) => Array.from({length:7},(_,i)=>pctOf(back(from+i))).reduce((a,b)=>a+b,0)/7;
  const week = isoWeekKeyFromDate(day);
  for(const [name,cat] of Object.entries(cats)){
    cat.week = Array.from({length:7},(_,i)=>{
      const d = back(6-i), there = DTLPlan.counted(d).filter(x=>(x.rev.category || "Other")===name);
      return there.length ? there.filter(x=>getStatus(d, x.task.id)).length/there.length : 0;
    });
    cat.top = present.filter(x=>(x.rev.category || "Other")===name && getStatus(iso, x.task.id))
      .map(x=>({ name:x.rev.name, n:DTLPlan.streak(x.task.id, iso) })).sort((a,b)=>b.n-a.n)[0] || null;
  }
  const quests = (state.quests?.items || []).filter(q=>{
    if(q.completedAt) return toISODate(new Date(q.completedAt)) === iso;
    return !q.failedAt && toISODate(new Date(q.createdAt)) <= iso;
  }).map(q=>({ title:q.title, ...questProgress(q), complete:!!q.completedAt }));
  const weekly = (state.weeklyBoard?.templates || []).map(t=>({ title:t.title, done:!!state.weeklyBoard.weeks?.[week]?.done?.[t.id] }));
  return {
    iso, day,
    total:present.length, doneCount:done.length, pct: present.length ? done.length/present.length : 0,
    minutes: present.reduce((a,x)=>a+(Number(getLogEntry(iso,x.task.id)?.spent) || (getStatus(iso,x.task.id) ? Number(x.rev.minutes)||0 : 0)), 0),
    cats, streaks, comeback,
    dayStreak: DTLPlan.dayStreak(iso),
    last7: Array.from({length:7},(_,i)=>({ d:addDays(day,i-6), p:pctOf(back(6-i)) })),
    heat: Array.from({length:35},(_,i)=>pctOf(back(34-i))),
    weekAvg: avg(0), prevAvg: avg(7),
    quests, weekly,
    note: (state.notes?.[iso] || "").trim(),
    flag: state.flags?.[iso] || null,
    records: done.concat(present.filter(x=>!getStatus(iso,x.task.id)))
      .map(x=>({ name:x.rev.name, text:(getLogEntry(iso,x.task.id)?.record || "").trim() })).filter(r=>r.text)
  };
}

/* Loads every attachment into drawable form. */
/* the period the post covers: "day", "week" or "month", ending on the shown date */
let period = "day";
const periodDates = iso => period === "day" ? [iso] : window.DTLRecap.datesFor(iso, window.DTLRecap.SPANS[period]);
const periodItems = iso => periodDates(iso).flatMap(day=>collectDayMedia(day).map(m=>({ ...m, day })));

async function resolveMedia(iso, { fetchLinks=true }={}){
  const p = prefs();
  const items = periodItems(iso).filter(m=>!p.hidden[m.day+"|"+m.id]);
  return Promise.all(items.map(async m=>{
    const out = { ...m, mode: p.modes[m.day+"|"+m.id] || "card" };
    try{
      if(m.type === "link"){
        out.data = fetchLinks ? await M.preview(m.url) : await M.cachedPreview(m.url);
        if(out.data?.image) out.img = await M.loadImage(out.data.image);
        if(out.data?.shot) out.shot = await M.loadImage(out.data.shot);
      }else if(m.type === "image"){
        const src = await M.srcFor(m.ref);
        if(src) out.img = await M.loadImage(src);
        if(!out.img) out.error = "This photo is not stored on this device.";
      }else if(m.type === "clip"){
        const src = await M.srcFor(m.ref);
        if(!src) out.error = "This video is not stored on this device.";
        else out.video = await new Promise(res=>{
          const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.preload = "auto";
          v.onloadeddata = ()=>res(v); v.onerror = ()=>res(null); v.src = src;
        });
      }
    }catch(err){ out.error = err.message; }
    return out;
  }));
}

/* ================= drawing helpers ================= */
function makePen(ctx, skin, c){
  const size = (px, kind) => Math.round(px * (kind==="head" ? skin.headScale : skin.bodyScale));
  const font = (px, kind="body", weight) => { ctx.font = `${weight || (kind==="head" ? skin.weightHead : skin.weightBody)} ${size(px,kind)}px ${kind==="head" ? skin.head : skin.body}`; };
  const up = (t, kind) => skin.caps && kind==="head" ? String(t).toUpperCase() : String(t);
  function lines(t, maxW, maxLines=99){
    const out = [];
    for(const para of String(t||"").split(/\n+/)){
      let line = "";
      for(let word of para.split(/\s+/).filter(Boolean)){
        const next = line ? line+" "+word : word;
        if(ctx.measureText(next).width <= maxW){ line = next; continue; }
        if(line) out.push(line);
        while(ctx.measureText(word).width > maxW){ let i = word.length-1; while(i>1 && ctx.measureText(word.slice(0,i)).width > maxW) i--; out.push(word.slice(0,i)); word = word.slice(i); }
        line = word;
      }
      if(line) out.push(line);
    }
    if(out.length > maxLines){ out.length = maxLines; let l = out[maxLines-1]; while(l && ctx.measureText(l+"…").width > maxW) l = l.slice(0,-1); out[maxLines-1] = l+"…"; }
    return out;
  }
  function text(t, x, y, { px=36, kind="body", color=c.text, align="left", maxW=2000, weight }={}){
    font(px, kind, weight); ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "alphabetic";
    ctx.fillText(lines(up(t,kind), maxW, 1)[0] || "", x, y);
  }
  /* returns the y just below the block */
  function block(t, x, y, maxW, { px=36, kind="body", color=c.text, maxLines=99, lh=1.3, align="left", bottom=Infinity }={}){
    font(px, kind); ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "alphabetic";
    const step = size(px,kind)*lh;
    const fit = Math.min(maxLines, Math.max(0, Math.floor((bottom-y)/step)));
    for(const l of fit ? lines(up(t,kind), maxW, fit) : []){ y += step; ctx.fillText(l, x, y - step*.25); }
    return y;
  }
  return { text, block, font, lines };
}
function cover(ctx, img, x, y, w, h, alignTop=false){
  const iw = img.videoWidth || img.width, ih = img.videoHeight || img.height;
  if(!iw || !ih) return;
  const k = Math.max(w/iw, h/ih), sw = w/k, sh = h/k;
  ctx.drawImage(img, (iw-sw)/2, alignTop ? 0 : (ih-sh)/2, sw, sh, x, y, w, h);
}
function contain(ctx, img, x, y, w, h){
  const iw = img.videoWidth || img.width, ih = img.videoHeight || img.height;
  if(!iw || !ih) return;
  const k = Math.min(w/iw, h/ih);
  ctx.drawImage(img, x+(w-iw*k)/2, y+(h-ih*k)/2, iw*k, ih*k);
}
function clipped(ctx, x, y, w, h, fn){ ctx.save(); ctx.beginPath(); ctx.rect(x,y,w,h); ctx.clip(); fn(); ctx.restore(); }

/* ================= slides ================= */
function buildSlides(data, media, fmtId){
  const p = prefs(), skin = S.current(), c = S.palette(skin), fmt = FORMATS[fmtId], w = skin.words;
  const dateLong = data.day.toLocaleDateString(undefined, { weekday:"long", month:"long", day:"numeric" });
  const slides = [];
  const add = (label, title, body, video) => slides.push({ label, title, body, video });
  const songs = media.filter(m=>m.data?.kind==="music" && m.img).map(m=>({ img:m.img, title:m.data.title, by:m.data.author || m.data.what || "Spotify" }));
  const envFor = (ctx, pen, title) => ({ ctx, pen, skin, c, data, fmt, title, songs:p.parts.media ? songs : [], date:dateLong, words:w, showNote:p.parts.journal, blocks:p.blocks });
  const frame = { x:fmt.left, y:fmt.top+skin.headOffset, w:fmt.W-fmt.left-fmt.right };

  const recap = period === "day" ? null : window.DTLRecap.gather(data.iso, period);
  if(recap) window.DTLRecap.slides(recap, media, add, envFor);
  else{
  if(p.parts.cover) add("Cover", w.recap, (ctx, pen, a)=>L.cover(envFor(ctx, pen, w.recap), a));
  if(p.parts.categories && data.total) add("Categories", L.catWord(skin), (ctx, pen, a)=>L.categories(envFor(ctx, pen, L.catWord(skin)), a));
  if(p.parts.stats && data.total) add("Day stats", w.stats, (ctx, pen, a)=>L.stats(envFor(ctx, pen, w.stats), a));

  const lift = window.DTLTraining?.summary(data.iso);
  if(p.parts.training && lift) add("Lifting", "Lifting", (ctx, pen, a)=>L.training({ ...envFor(ctx, pen, "Lifting"), training:lift }, a));

  if(p.parts.quests && (data.quests.length || data.weekly.length)) add("Quests", w.quests, (ctx, pen, a)=>{
    const env = envFor(ctx, pen, w.quests);
    const quests = data.quests.slice(0, a.h>1100?4:3), weekly = data.weekly;
    const blocks = quests.map(q=>({ weight:1, draw:(x,y,bw,h)=>{
      skin.panel(ctx, x, y, bw, h, c);
      L.para(env, (q.complete?"✓ ":"")+q.title, x+36, y+h*.08, bw-72, h*.4, { max:52, color:q.complete?c.ink:c.text });
      L.fit(env, `${q.progress} of ${q.target}`, x+bw/2, y+h*.66, { px:Math.min(56,h*.2), kind:"head", color:c.ink, align:"center", maxW:bw-72 });
      skin.bar(ctx, x+36, y+h*.74, bw-72, Math.min(34,h*.12), Math.min(1, q.progress/q.target), c);
    } }));
    if(weekly.length) blocks.push({ weight:Math.max(1.4, 3-quests.length*.4), draw:(x,y,bw,h)=>{
      const b = L.section(env, `This week: ${weekly.filter(t=>t.done).length} of ${weekly.length}`, x, y, bw, h);
      const n = Math.min(weekly.length, Math.max(1, Math.floor(b.h/56))), row = b.h/n, s = Math.min(40,row*.5);
      weekly.slice(0,n).forEach((t,i)=>{
        const ry = b.y+i*row+row/2;
        skin.box(ctx, b.x+4, ry-s/2, s, t.done, c);
        pen.text(t.title, b.x+s+30, ry+12, { px:Math.min(40,row*.46), maxW:b.w-s-40, color:t.done?c.text:c.muted });
      });
    } });
    L.stack(env, a, blocks);
  });

  if(p.parts.journal && (data.note || data.flag || data.records.length)) add("Journal", w.journal, (ctx, pen, a)=>{
    const env = envFor(ctx, pen, w.journal);
    skin.panel(ctx, a.x, a.y, a.w, a.h, c);
    const text = [data.flag?.happened ? `Day rated ${data.flag.rating}/10. ${data.flag.happened} ${data.flag.blocker||""}` : "", data.note, ...data.records.slice(0,6).map(r=>`${r.name}: ${r.text}`)].filter(Boolean).join("\n");
    L.para(env, text, a.x+48, a.y+44, a.w-96, a.h-88, { max:60 });
  });

  if(p.parts.media) for(const m of media){
    const d = m.data || {};
    const label = m.type==="link" ? (d.kind==="music"?(d.what||"Music"):d.kind==="video"?"Video":"Link") : (m.type==="clip"?"Clip":"Photo");
    add(label, w.media, (ctx, pen, a, live)=>{
      const x = a.x+34, mw = a.w-68, bottom = a.y+a.h-30;
      skin.panel(ctx, a.x, a.y, a.w, a.h, c);
      if(m.type === "link"){
        if(m.mode==="shot" && m.shot){ contain(ctx, m.shot, a.x+24, a.y+24, a.w-48, a.h-48); return; }
        if(d.kind === "music"){ musicSlide({ ctx, pen, c }, d, m, x, a.y+34, mw, bottom); return; }
        let y = a.y+30;
        const host = (()=>{ try{ return new URL(m.url).hostname.replace(/^www\./,""); }catch(_e){ return ""; } })();
        pen.text([d.site||host, /^https?:/i.test(d.author||"") ? "" : d.author].filter(Boolean).join(" · "), x, y+34, { px:30, color:c.accent, maxW:mw });
        y = pen.block(d.title || m.url, x, y+58, mw, { px:54, kind:"head", maxLines:4, lh:1.18 })+22;
        if(m.img){
          const ih = Math.min(Math.round(mw*.62), bottom-y-(d.kind==="video"?20:200));
          if(ih > 150){
            clipped(ctx, x, y, mw, ih, ()=>cover(ctx, m.img, x, y, mw, ih));
            if(d.kind==="video"){
              const cx = x+mw/2, cy = y+ih/2;
              ctx.beginPath(); ctx.arc(cx,cy,62,0,Math.PI*2); ctx.fillStyle="#000a"; ctx.fill();
              ctx.beginPath(); ctx.moveTo(cx-18,cy-32); ctx.lineTo(cx+34,cy); ctx.lineTo(cx-18,cy+32); ctx.fillStyle="#fff"; ctx.fill();
            }
            y += ih+26;
          }
        }
        const lede = (d.paragraphs?.length ? d.paragraphs.join("\n") : d.description) || m.error || "";
        pen.block(m.note ? `“${m.note}”\n${lede}` : lede, x, y, mw, { px:m.img ? 34 : 42, lh:1.36, bottom });
      }else{
        const caption = m.note || (m.taskName ? m.taskName : "");
        const capH = caption ? 190 : 0;
        const bx = a.x+24, by = a.y+24, bw = a.w-48, bh = a.h-48-capH;
        const source = m.type==="clip" ? (live || m.video) : m.img;
        if(source){
          clipped(ctx, bx, by, bw, bh, ()=>{
            ctx.save(); ctx.globalAlpha = .28; cover(ctx, source, bx, by, bw, bh); ctx.restore();
            contain(ctx, source, bx, by, bw, bh);
          });
        }else pen.block(m.error || "Loading…", x, by+40, mw, { color:c.muted });
        if(caption) pen.block(caption, x, a.y+a.h-capH-10, mw, { px:36, maxLines:3, bottom });
      }
    }, m.type==="clip" ? m.video : null);
  }

  }
  const headDate = recap ? recap.range : dateLong;
  slides.forEach((s,i)=>{
    s.draw = (ctx, live)=>{
      const pen = makePen(ctx, skin, c), { W, H, top, bottom, left, right } = fmt;
      ctx.save();
      ctx.clearRect(0,0,W,H);
      skin.bg(ctx, W, H, c);
      const head = { x:left, y:top+skin.headOffset, w:W-left-right };
      const used = L.header({ ctx, pen, skin, c, area:head, title:s.title, date:headDate });
      const y = head.y+used;
      s.body(ctx, pen, { x:left, y, w:head.w, h:H-bottom-y-52 }, live);
      const foot = H-bottom-4;
      ctx.save(); ctx.globalAlpha = .93; ctx.fillStyle = c.panel; ctx.fillRect(left-18, foot-30, W-left-right+36, 42); ctx.restore();
      if(p.handle) pen.text(p.handle, left, foot, { px:28, color:c.muted });
      pen.text(`${i+1} / ${slides.length}`, W-right, foot, { px:28, color:c.muted, align:"right" });
      ctx.restore();
    };
  });
  return slides;
}

/* A song gets its cover as the whole point: big and square, then who made it. */
function musicSlide({ ctx, pen, c }, d, m, x, top, w, bottom){
  const note = m.note ? `“${m.note}”` : "";
  const textH = 270 + (note ? 110 : 0);
  const side = Math.max(160, Math.min(w, bottom-top-textH));
  const cx = x+w/2, sx = cx-side/2;
  const free = Math.max(0, bottom-top-side-textH);
  let y = top + Math.min(free/2, 140);
  if(m.img){
    ctx.save(); ctx.shadowColor = "#0006"; ctx.shadowBlur = 34; ctx.shadowOffsetY = 14; ctx.fillStyle = "#000"; ctx.fillRect(sx, y, side, side); ctx.restore();
    clipped(ctx, sx, y, side, side, ()=>cover(ctx, m.img, sx, y, side, side));
  }
  y += side+22;
  y = pen.block(d.title || m.url, cx, y, w, { px:56, kind:"head", align:"center", maxLines:2, lh:1.16 })+4;
  const by = [d.author, d.album && d.album !== d.title ? d.album : "", d.date].filter(Boolean).join("  ·  ");
  if(by) y = pen.block(by, cx, y, w, { px:34, align:"center", maxLines:2, lh:1.3 })+4;
  y = pen.block(`${d.what ? d.what+" on " : ""}Spotify`, cx, y, w, { px:28, color:c.accent, align:"center", maxLines:1 })+8;
  if(note) pen.block(note, cx, y, w, { px:34, align:"center", maxLines:2, bottom });
}

/* ================= captions ================= */
function writeCaption(data, media, platform){
  const p = prefs();
  if(period !== "day") return window.DTLRecap.caption(window.DTLRecap.gather(data.iso, period), media, platform,
    p.tags.split(/\s+/).filter(Boolean).map(t=>t.startsWith("#")?t:"#"+t));
  const day = data.day.toLocaleDateString(undefined, { weekday:"long" });
  const pct = Math.round(data.pct*100);
  const hook = !data.total ? `${day} recap` : pct===100 ? `${day}: all ${data.total} done.` : `${day}: ${data.doneCount} of ${data.total} done.`;
  const wins = data.streaks.slice(0, platform==="tiktok"?3:6).map(s=>`• ${s.name}${s.n>2?` (${s.n} days running)`:""}`);
  const reads = media.filter(m=>m.data?.title).map(m=> m.data.kind==="music" ? `Listening: ${m.data.title}${m.data.author ? " by "+m.data.author : ""}` : `${m.data.kind==="video"?"Watching":"Reading"}: ${m.data.title} (${m.data.site})`);
  const tags = p.tags.split(/\s+/).filter(Boolean).map(t=>t.startsWith("#")?t:"#"+t);
  if(platform === "tiktok") return [hook, wins.join("\n"), tags.slice(0,5).join(" ")].filter(Boolean).join("\n\n").slice(0, 2200);
  const stats = [data.minutes?`${data.minutes} focused minutes`:"", data.dayStreak>1?`${data.dayStreak}-day streak`:""].filter(Boolean).join(" · ");
  return [hook, stats, wins.join("\n"), reads.join("\n"), tags.slice(0,30).join(" ")].filter(Boolean).join("\n\n").slice(0, 2200);
}

/* ================= export ================= */
function render(slide, fmt, live){
  const cv = document.createElement("canvas"); cv.width = fmt.W; cv.height = fmt.H;
  slide.draw(cv.getContext("2d"), live);
  return cv;
}
const toBlob = cv => new Promise(res=>cv.toBlob(res, "image/png"));
function save(blob, name){
  const a = el("a", { href:URL.createObjectURL(blob), download:name });
  document.body.append(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 4000);
}
async function recordVideo(slides, fmt, onProgress, seconds=3.2){
  const type = ["video/mp4;codecs=avc1.42E01E","video/mp4","video/webm;codecs=vp9","video/webm"].find(t=>window.MediaRecorder?.isTypeSupported(t));
  if(!type) throw new Error("This browser can't record video. Use Chrome or Edge.");
  const cv = document.createElement("canvas"); cv.width = fmt.W; cv.height = fmt.H;
  const ctx = cv.getContext("2d");
  const still = document.createElement("canvas"); still.width = fmt.W; still.height = fmt.H;
  const sctx = still.getContext("2d");
  slides[0].draw(ctx);
  const rec = new MediaRecorder(cv.captureStream(30), { mimeType:type, videoBitsPerSecond:8e6 });
  const chunks = []; rec.ondataavailable = e=>e.data.size && chunks.push(e.data);
  const stopped = new Promise(res=>rec.onstop = res);
  rec.start(250);
  for(let i=0;i<slides.length;i++){
    const s = slides[i], clip = s.video;
    const dur = clip ? Math.min(8, Math.max(2, clip.duration||3)) : seconds;
    if(clip){ clip.currentTime = 0; await clip.play().catch(()=>{}); } else s.draw(sctx);
    const start = performance.now();
    for(let t=0; t<dur; t=(performance.now()-start)/1000){
      if(clip) s.draw(sctx, clip);
      const k = 1 + .025*(t/dur);              // slow push-in so stills don't feel frozen
      ctx.globalAlpha = Math.min(1, .15 + t/.35);
      ctx.drawImage(still, -(fmt.W*(k-1))/2, -(fmt.H*(k-1))/2, fmt.W*k, fmt.H*k);
      ctx.globalAlpha = 1;
      await new Promise(res=>setTimeout(res, 33));
    }
    clip?.pause();
    onProgress((i+1)/slides.length);
  }
  rec.stop(); await stopped;
  return { blob:new Blob(chunks, { type:type.split(";")[0] }), ext:type.startsWith("video/mp4")?"mp4":"webm" };
}

/* ================= UI ================= */
let dlg, ui = {}, slides = [], media = [], seq = 0, at = 0;
const TITLES = { stoic:"Set It in Stone", noir:"Compose the Edit", gallery:"Hang the Show", blueprint:"Issue the Drawing", northern:"Chronicle the Day", paper:"Write it Up", pixel:"Save & Share", terminal:"Compose Transmission", synth:"Cut the Record", phantom:"Send the Calling Card",
  desktop95:"Post Wizard", pocket:"Link Cable Trade", aero:"Publish", channel:"Post Channel", memcard:"Copy to Memory Card", vhs:"Record to Tape", blocks:"Crafting Table",
  hero:"Tell the Tale", profile:"Edit My Profile", arcade:"Enter Your Initials", flip:"Create Message", buddy:"Set Away Message", mixtape:"Dub a Copy", classic:"Create post" };

function build(){
  dlg = el("dialog", { id:"studioDialog", class:"dtl-dialog" });
  dlg.innerHTML = `
  <div class="dlg-head"><span data-r="title"></span> <span class="muted small" data-r="date"></span><button class="dlg-close" type="button" data-close-dialog aria-label="Close">✕</button></div>
  <div class="st">
    <nav class="st-nav">
      <div class="st-label">Covers</div><div class="st-formats" data-r="periods"></div>
      <div class="st-label">Size</div><div class="st-formats" data-r="formats"></div>
      <div class="st-label">Slides</div><div class="st-list" data-r="list"></div>
      <div class="st-label">Include</div><div class="st-parts" data-r="parts"></div>
      <div class="st-label">On the cover</div><div class="st-parts" data-r="blocks"></div>
      <button class="btn" data-r="style" type="button">Change look</button>
    </nav>
    <section class="st-stage">
      <div class="st-preview" data-r="preview"></div>
      <div class="st-step"><button class="btn icon" data-r="prev" type="button" aria-label="Previous slide">‹</button><span data-r="where"></span><button class="btn icon" data-r="next" type="button" aria-label="Next slide">›</button><button class="btn" data-r="one" type="button">Save this slide</button></div>
    </section>
    <section class="st-side">
      <div class="st-label">Add to the post</div>
      <div class="studio-row st-add"><input class="input" data-r="url" type="url" placeholder="Paste an article or video link"><button class="btn" data-r="addUrl" type="button">Add</button></div>
      <label class="studio-drop" data-r="drop">Drop, paste or browse for photos and videos<input data-r="file" type="file" accept="image/*,video/*" multiple></label>
      <div class="muted small" data-r="msg" role="status"></div>
      <div class="st-tray" data-r="tray"></div>
      <div class="st-label">Caption <span class="muted" data-r="count"></span></div>
      <textarea class="input studio-caption" data-r="caption" rows="8"></textarea>
      <div class="studio-row"><button class="btn" data-r="copy" type="button">Copy</button><button class="btn" data-r="rewrite" type="button">Rewrite</button></div>
      <div class="st-fields"><label>Handle <input class="input" data-r="handle" placeholder="@yourname"></label><label>Hashtags <input class="input" data-r="tags"></label></div>
      <div data-r="videoOut"></div>
    </section>
  </div>
  <div class="st-actions">
    <button class="btn primary" data-r="images" type="button">Download all images</button>
    <button class="btn" data-r="video" type="button">Make video</button>
    <button class="btn" data-r="share" type="button">Share…</button>
  </div>`;
  document.body.appendChild(dlg);
  dlg.querySelectorAll("[data-r]").forEach(n=>ui[n.dataset.r] = n);

  ui.addUrl.onclick = addUrl;
  ui.url.onkeydown = e=>{ if(e.key==="Enter"){ e.preventDefault(); addUrl(); } };
  ui.file.onchange = ()=>{ addFiles(ui.file.files); };
  ui.drop.ondragover = e=>{ e.preventDefault(); ui.drop.classList.add("over"); };
  ui.drop.ondragleave = ()=>ui.drop.classList.remove("over");
  ui.drop.ondrop = e=>{ e.preventDefault(); ui.drop.classList.remove("over"); addFiles(e.dataTransfer.files); };
  dlg.addEventListener("paste", e=>{ if(e.clipboardData.files.length){ e.preventDefault(); addFiles(e.clipboardData.files); } });
  ui.handle.onchange = ()=>{ prefs().handle = ui.handle.value.trim(); saveState(); refresh(); };
  ui.tags.onchange = ()=>{ prefs().tags = ui.tags.value.trim(); saveState(); refresh(); };
  ui.style.onclick = ()=>S.openSkinPicker();
  ui.prev.onclick = ()=>show(at-1);
  ui.next.onclick = ()=>show(at+1);
  ui.one.onclick = async ()=>{ const cv = ui.preview.querySelector("canvas"); if(cv) save(await toBlob(cv), `${fileName()}-${at+1}.png`); };
  ui.caption.oninput = ()=>{ prefs().captions[capKey()] = ui.caption.value; saveState(); countCaption(); };
  ui.rewrite.onclick = ()=>{ delete prefs().captions[capKey()]; saveState(); fillCaption(); };
  ui.copy.onclick = async ()=>{ try{ await navigator.clipboard.writeText(ui.caption.value); ui.copy.textContent = "Copied"; }catch(_e){ ui.caption.select(); document.execCommand("copy"); } setTimeout(()=>ui.copy.textContent="Copy caption", 1500); };
  ui.images.onclick = ()=>busy(ui.images, async ()=>{
    const fmt = FORMATS[prefs().format];
    for(let i=0;i<slides.length;i++){ save(await toBlob(render(slides[i], fmt)), `${fileName()}-${String(i+1).padStart(2,"0")}.png`); await new Promise(r=>setTimeout(r,250)); }
    say(`Saved ${slides.length} images.`);
  });
  ui.video.onclick = ()=>busy(ui.video, async ()=>{
    if(!slides.length) return;
    const fmt = FORMATS[prefs().format];
    say("Recording in real time. Keep this tab in front…");
    const { blob, ext } = await recordVideo(slides, fmt, f=>{ ui.video.textContent = `Recording ${Math.round(f*100)}%`; });
    const url = URL.createObjectURL(blob);
    ui.videoOut.textContent = "";
    ui.videoOut.append(el("video", { src:url, controls:"", class:"studio-video" }),
      el("button", { class:"btn primary", type:"button", onclick:()=>save(blob, `${fileName()}.${ext}`) }, `Download ${ext.toUpperCase()}`));
    say("Video ready. It has no sound; add music inside TikTok or Instagram.");
  });
  ui.share.onclick = ()=>busy(ui.share, async ()=>{
    const fmt = FORMATS[prefs().format];
    const files = [];
    for(let i=0;i<slides.length;i++) files.push(new File([await toBlob(render(slides[i], fmt))], `recap-${i+1}.png`, { type:"image/png" }));
    if(!navigator.canShare?.({ files })){ say("Sharing straight to apps works on phones. Here, use Download."); return; }
    await navigator.share({ files, text:ui.caption.value }).catch(()=>{});
  });
  window.addEventListener("skinchange", ()=>{ if(dlg.open) refresh(); });
}

async function busy(btn, fn){
  const label = btn.textContent; btn.disabled = true;
  try{ await fn(); }catch(err){ say(err.message); }
  finally{ btn.disabled = false; btn.textContent = label; }
}
const say = t => ui.msg.textContent = t || "";
const capKey = ()=> toISODate(curDate)+"|"+FORMATS[prefs().format].platform+(period === "day" ? "" : "|"+period);
const fileName = ()=> (period === "day" ? "recap-" : period+"-recap-")+toISODate(curDate);
function countCaption(){ ui.count.textContent = `${ui.caption.value.length}/2200`; }
function fillCaption(){
  ui.caption.value = prefs().captions[capKey()] ?? writeCaption(gather(toISODate(curDate)), media, FORMATS[prefs().format].platform);
  countCaption();
}

function addItem(item){
  dayMedia(toISODate(curDate)).push({ id:M.uid(), note:"", ...item });
}
function addUrl(){
  const url = ui.url.value.trim();
  if(!/^https?:\/\//i.test(url)){ say("Paste a full link starting with http:// or https://"); return; }
  addItem({ type:"link", url }); ui.url.value = ""; say(""); saveState(); refresh();
}
async function addFiles(files){
  say("Adding…");
  let error = "";
  for(const f of Array.from(files)){
    try{ const s = await M.saveFile(f); addItem({ type:s.kind, ref:s.ref }); }
    catch(err){ error = err.message || "Could not store that file."; }
  }
  ui.file.value = ""; say(error); saveState(); refresh();
}

function renderTray(){
  const iso = toISODate(curDate), p = prefs();
  ui.tray.textContent = "";
  const all = periodItems(iso);
  if(!all.length) ui.tray.append(el("div", { class:"muted small" }, "Nothing added yet. Attachments on your tasks show up here too."));
  const own = state.dayMedia?.[iso] || [];
  for(const item of all){
    const key = item.day+"|"+item.id, r = media.find(m=>m.day===item.day && m.id===item.id), hidden = !!p.hidden[key];
    const name = item.type==="link" ? (r?.data?.kind==="music" && r.data.author ? `${r.data.title}, ${r.data.author}` : r?.data?.title || item.url) : item.type==="clip" ? "Video clip" : "Photo";
    const thumb = r?.data?.image || r?.img?.src;
    const card = el("div", { class:"tray-item"+(hidden?" off":"") },
      thumb ? el("img", { src:thumb, alt:"" }) : el("div", { class:"tray-icon" }, item.type==="link"?"🔗":item.type==="clip"?"🎞":"🖼"),
      el("div", { class:"tray-info" }, el("strong", {}, name), el("span", { class:"muted small" }, [item.taskName, r?.error, ...(r?.data?.warnings||[])].filter(Boolean).join(" · "))));
    const tools = el("div", { class:"tray-tools" });
    tools.append(el("label", { class:"small" }, el("input", { type:"checkbox", ...(hidden?{}:{checked:""}), onchange:()=>{ hidden ? delete p.hidden[key] : p.hidden[key] = true; saveState(); refresh(); } }), " include"));
    if(item.type==="link" && r?.data?.kind!=="music"){
      const sel = el("select", { class:"select", "aria-label":"Slide style", onchange:()=>{ p.modes[key] = sel.value; saveState(); refresh(); } },
        el("option", { value:"card" }, "Clean card"), el("option", { value:"shot" }, "Page screenshot"));
      sel.value = p.modes[key] || "card";
      tools.append(sel, el("button", { class:"btn small", type:"button", title:"Capture again", onclick:async ()=>{ say("Capturing again…"); try{ await M.preview(item.url, { force:true }); say(""); }catch(e){ say(e.message); } refresh(); } }, "↻"));
    }
    if(!item.fromTask && item.day === iso){
      const i = own.findIndex(o=>o.id===item.id);
      if(i>0) tools.append(el("button", { class:"btn small", type:"button", title:"Move up", onclick:()=>{ [own[i-1],own[i]] = [own[i],own[i-1]]; saveState(); refresh(); } }, "↑"));
      tools.append(el("button", { class:"btn small", type:"button", title:"Remove", onclick:()=>{ own.splice(i,1); saveState(); refresh(); } }, "✕"));
      const note = el("input", { class:"input", placeholder:"Your take (shown on the slide)", onchange:()=>{ own[i].note = note.value; saveState(); refresh(); } });
      note.value = item.note || "";
      card.append(note);
    }
    card.append(tools);
    ui.tray.append(card);
  }
}

function show(i){
  if(!slides.length){ ui.preview.textContent = "Turn on at least one slide, or add tasks and media."; ui.where.textContent = ""; return; }
  at = (i+slides.length) % slides.length;
  const cv = render(slides[at], FORMATS[prefs().format]);
  cv.title = slides[at].label;
  ui.preview.textContent = ""; ui.preview.append(cv);
  ui.where.textContent = `${at+1} of ${slides.length}`;
  [...ui.list.children].forEach((b,k)=>b.classList.toggle("on", k===at));
}
function paint(){
  ui.list.textContent = "";
  slides.forEach((s,i)=>ui.list.append(el("button", { type:"button", class:"st-item", onclick:()=>show(i) },
    el("b", {}, String(i+1).padStart(2,"0")), el("span", {}, s.label), el("small", {}, s.title))));
  show(Math.min(at, Math.max(0, slides.length-1)));
}

async function refresh(){
  const mine = ++seq;
  const iso = toISODate(curDate), p = prefs();
  const skinNow = S.current();
  dlg.dataset.layout = skinNow.layout;
  ui.title.textContent = TITLES[skinNow.id] || "Create post";
  ui.date.textContent = curDate.toLocaleDateString(undefined, { weekday:"long", month:"short", day:"numeric" });
  ui.handle.value = p.handle; ui.tags.value = p.tags;
  ui.periods.textContent = "";
  for(const [id,label] of [["day","This day"],["week","7 days"],["month","30 days"]])
    ui.periods.append(el("button", { class:"btn"+(period===id?" primary":""), type:"button", "aria-pressed":String(period===id), onclick:()=>{ period = id; at = 0; ui.videoOut.textContent = ""; refresh(); } }, label));
  dlg.dataset.period = period;
  ui.formats.textContent = "";
  for(const [id,f] of Object.entries(FORMATS)) ui.formats.append(el("button", { class:"btn"+(p.format===id?" primary":""), type:"button", onclick:()=>{ p.format = id; saveState(); refresh(); } }, f.label));
  ui.parts.textContent = "";
  for(const [id,label] of PARTS) ui.parts.append(el("label", {}, el("input", { type:"checkbox", ...(p.parts[id]?{checked:""}:{}), onchange:e=>{ p.parts[id] = e.target.checked; saveState(); refresh(); } }), " "+label));

  ui.blocks.textContent = "";
  for(const [id,label] of [["score","Day score"],["cats","Categories"],["week","Last 7 days"],["summary","Highlights"]])
    ui.blocks.append(el("label", {}, el("input", { type:"checkbox", ...(p.blocks[id]!==false?{checked:""}:{}), onchange:e=>{ p.blocks[id] = e.target.checked; saveState(); refresh(); } }), " "+label));

  await S.loadFonts(S.current());
  // draw at once with what is cached, then again when links have been captured
  for(const fetchLinks of [false, true]){
    const resolved = await resolveMedia(iso, { fetchLinks });
    if(mine !== seq) return;
    media = resolved;
    slides = buildSlides(gather(iso), media, p.format);
    renderTray(); paint(); fillCaption();
    if(!media.some(m=>m.type==="link" && !m.data)) break;
    if(!fetchLinks) say("Capturing links…");
  }
  if(ui.msg.textContent === "Capturing links…") say("");
}

window.openPostStudio = function(){
  if(!dlg) build();
  ui.videoOut.textContent = ""; say(""); period = "day";
  if(!dlg.open) dlg.showModal();
  refresh();
};
window.DTLStudio = { gather, buildSlides, writeCaption, FORMATS };
})();
