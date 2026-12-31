/* Recap posts for the last 7 or 30 days: the numbers, then the slides. */
window.DTLRecap = (function(){
"use strict";
const SPANS = { week:7, month:30 };
const short = d => d.toLocaleDateString(undefined,{ month:"short", day:"numeric" });
const datesFor = (iso, n) => Array.from({length:n},(_,i)=>toISODate(addDays(fromISODate(iso), i-n+1)));
const pct = v => Math.round(v*100)+"%";

/* per task: days done out of days it was due (or done) */
function tally(dates){
  const tasks = new Map();
  let done = 0, total = 0, minutes = 0, active = 0;
  const daily = dates.map(d=>{
    const present = DTLPlan.counted(d);
    let n = 0;
    for(const x of present){
      const t = tasks.get(x.task.id) || { id:x.task.id, name:x.rev.name, done:0, due:0 };
      const entry = getLogEntry(d, x.task.id), ok = !!entry?.completed;
      t.name = x.rev.name; t.due++; if(ok){ t.done++; n++; }
      tasks.set(x.task.id, t);
      minutes += Number(entry?.spent) || (ok ? Number(x.rev.minutes)||0 : 0);
    }
    done += n; total += present.length; if(n) active++;
    return { iso:d, date:fromISODate(d), done:n, p: present.length ? n/present.length : 0 };
  });
  return { tasks:[...tasks.values()], done, total, minutes, active, daily, avg: total ? done/total : 0 };
}

function lifting(dates){
  const best = new Map(), records = [];
  let workouts = 0, unit = "";
  for(const d of dates){
    const day = window.DTLTraining?.summary(d);
    if(!day) continue;
    workouts++; unit = day.unit;
    for(const r of day.rows){
      if(!r.top) continue;
      if(r.pr) records.push({ ex:r.ex, top:r.top, d });
      const had = best.get(r.ex);
      if(!had || r.top.w > had.w || (r.top.w === had.w && r.top.r > had.r)) best.set(r.ex, r.top);
    }
  }
  return { workouts, unit, records, best:[...best].map(([ex,top])=>({ ex, top })).sort((a,b)=>b.top.w-a.top.w) };
}

function gather(iso, span){
  const n = SPANS[span], dates = datesFor(iso, n);
  const now = tally(dates), before = tally(datesFor(toISODate(addDays(fromISODate(iso), -n)), n));
  const rate = t => t.done / t.due, enough = span === "week" ? 3 : 8;
  const ranked_ = now.tasks.filter(t=>t.done);
  const steady = ranked_.filter(t=>t.due >= enough);   // one-off 1 of 1 days shouldn't lead
  const top = (steady.length ? steady : ranked_).sort((a,b)=>rate(b)-rate(a) || b.done-a.done);
  const gains = now.tasks.map(t=>{
    const was = before.tasks.find(x=>x.id===t.id);
    return was && was.due >= enough && t.due >= enough ? { name:t.name, from:rate(was), to:rate(t), gain:rate(t)-rate(was) } : null;
  }).filter(g=>g && g.gain > 0).sort((a,b)=>b.gain-a.gain);
  const best = now.daily.reduce((a,b)=>b.p > a.p ? b : a, now.daily[0]);
  return { ...now, span, dates, n, title:`Last ${n} days`, range:`${short(now.daily[0].date)} to ${short(now.daily.at(-1).date)}`,
    top, gains, best, previous: before.total ? before.avg : null, lifting:lifting(dates),
    goals: (window.DTLGoals?.list() || []).map(g=>({ title:g.title, unit:g.unit, target:g.target, ...DTLGoals.progress(g) })) };
}

/* ---------- slides ---------- */
function bars(env, x, y, w, h, r){
  const L = window.DTLSlides, { ctx, c } = env;
  const b = L.section(env, "Each day", x, y, w, h);
  const step = b.w/r.daily.length, H = Math.max(20, b.h-44);
  r.daily.forEach((d,i)=>{
    const bw = Math.max(4, step*.7), left = b.x+i*step+(step-bw)/2, bh = Math.max(4, H*d.p);
    ctx.fillStyle = c.line+"55"; ctx.fillRect(left, b.y, bw, H);
    ctx.fillStyle = d.iso === r.best.iso ? c.accent : c.accent2; ctx.fillRect(left, b.y+H-bh, bw, bh);
  });
  env.pen.text(short(r.daily[0].date), b.x, b.y+H+34, { px:26, color:c.muted });
  env.pen.text(short(r.daily.at(-1).date), b.x+b.w, b.y+H+34, { px:26, color:c.muted, align:"right" });
}
function figures(env, x, y, w, h, list){
  const L = window.DTLSlides, { c } = env;
  const b = L.section(env, null, x, y, w, h), cw = b.w/list.length;
  list.forEach(([v,k],i)=>{
    L.fit(env, String(v), b.x+cw*(i+.5), b.y+b.h*.58, { px:Math.min(92, b.h*.52), kind:"head", color:c.ink, align:"center", maxW:cw-20 });
    L.fit(env, k, b.x+cw*(i+.5), b.y+b.h*.92, { px:28, color:c.muted, align:"center", maxW:cw-20 });
  });
}
/* name on the left, a figure on the right, a bar under both */
function ranked(env, title, x, y, w, h, rows){
  const L = window.DTLSlides, { ctx, c, skin } = env;
  const b = L.section(env, title, x, y, w, h);
  const list = rows.slice(0, Math.max(1, Math.floor(b.h/70))), row = Math.min(130, b.h/list.length);
  list.forEach((r,i)=>{
    const ry = b.y+i*row, px = Math.max(24, Math.min(40, row*.34));
    L.fit(env, r.name, b.x, ry+row*.42, { px, color:c.text, maxW:b.w*.66 });
    L.fit(env, r.value, b.x+b.w, ry+row*.42, { px, color:c.ink, align:"right", maxW:b.w*.3 });
    skin.bar(ctx, b.x, ry+row*.56, b.w, Math.min(22, row*.2), r.p, c);
  });
}
/* a grid of square pictures, as large as the box allows */
function grid(env, x, y, w, h, items, captions){
  const L = window.DTLSlides, { ctx, c, skin } = env;
  skin.panel(ctx, x, y, w, h, c);
  const pad = 30, gap = 14, iw = w-pad*2, ih = h-pad*2, n = items.length, label = captions && n <= 6 ? 74 : 0;
  let cols = 1, side = 0;
  for(let k=1;k<=n;k++){
    const rows = Math.ceil(n/k), s = Math.min((iw-gap*(k-1))/k, (ih-gap*(rows-1))/rows-label);
    if(s > side){ side = s; cols = k; }
  }
  const rows = Math.ceil(n/cols), top = y+(h-(rows*(side+label)+(rows-1)*gap))/2;
  items.forEach((item,i)=>{
    const inRow = i >= (rows-1)*cols ? n-(rows-1)*cols : cols;
    const left = x+(w-(inRow*side+(inRow-1)*gap))/2 + (i%cols)*(side+gap), at = top+Math.floor(i/cols)*(side+label+gap);
    const img = item.img, k = Math.min(img.width, img.height);
    ctx.drawImage(img, (img.width-k)/2, (img.height-k)/2, k, k, left, at, side, side);
    if(label){
      L.fit(env, item.title, left+side/2, at+side+34, { px:28, color:c.text, align:"center", maxW:side });
      L.fit(env, item.by, left+side/2, at+side+64, { px:22, color:c.muted, align:"center", maxW:side });
    }
  });
}

/* one entry per album or song, however many days it was added */
function covers(media){
  const seen = new Map();
  for(const m of media) if(m.data?.kind === "music" && m.img) seen.set(m.url, { img:m.img, title:m.data.title, by:m.data.author || m.data.what || "" });
  return [...seen.values()].slice(0, 25);
}
const photos = media => media.filter(m=>m.type === "image" && m.img).map(m=>({ img:m.img })).slice(-16);

function slides(r, media, add, envFor){
  const L = window.DTLSlides;
  const slide = (label, title, blocks) => add(label, title, (ctx, pen, a)=>{
    const env = envFor(ctx, pen, title);
    L.stack(env, a, blocks.map(([weight, draw])=>({ weight, draw:(x,y,w,h)=>draw(env,x,y,w,h) })));
  });
  const songs = covers(media), pics = photos(media);
  const change = r.previous === null ? null : Math.round((r.avg-r.previous)*100);

  slide("Overview", r.title, [
    [1.5, (e,x,y,w,h)=>figures(e,x,y,w,h, [[pct(r.avg),"completed"], [r.done,"tasks done"], [`${r.active}/${r.n}`,"active days"]])],
    [3, (e,x,y,w,h)=>bars(e,x,y,w,h,r)],
    [1.3, (e,x,y,w,h)=>figures(e,x,y,w,h, [[r.minutes.toLocaleString(),"minutes"], [pct(r.best.p),"best: "+short(r.best.date)],
      ...(change === null ? [] : [[(change>=0?"+":"")+change, `points vs previous ${r.n}`]])])]
  ]);
  if(r.top.length) slide("Top habits", "Top habits", [[1, (e,x,y,w,h)=>ranked(e, null, x,y,w,h,
    r.top.slice(0,8).map(t=>({ name:t.name, value:`${t.done} of ${t.due}`, p:t.done/t.due })))]]);
  if(r.gains.length) slide("Improved", "Most improved", [[1, (e,x,y,w,h)=>ranked(e, `Compared with the ${r.n} days before`, x,y,w,h,
    r.gains.slice(0,6).map(g=>({ name:g.name, value:`${pct(g.from)} to ${pct(g.to)}`, p:g.to })))]]);
  const lift = r.lifting;
  if(lift.workouts) slide("Lifting", "Lifting", [
    [1.2, (e,x,y,w,h)=>figures(e,x,y,w,h, [[lift.workouts, lift.workouts===1?"workout":"workouts"], [lift.records.length, lift.records.length===1?"new best":"new bests"]])],
    ...(lift.best.length ? [[3.4, (e,x,y,w,h)=>{
      const b = L.section(e, lift.records.length ? "New bests" : "Heaviest sets", x, y, w, h);
      const rows = (lift.records.length ? lift.records : lift.best).slice(0, Math.max(1, Math.floor(b.h/60))), row = Math.min(100, b.h/rows.length);
      rows.forEach((s,i)=>{
        const base = b.y+i*row+row*.62, px = Math.max(24, Math.min(40, row*.45));
        L.fit(e, s.ex, b.x, base, { px, color:e.c.text, maxW:b.w*.6 });
        L.fit(e, s.top.w > 0 ? `${s.top.w} ${lift.unit} × ${s.top.r}` : `${s.top.r} reps`, b.x+b.w, base, { px, color:e.c.ink, align:"right", maxW:b.w*.36 });
      });
    }]] : [])
  ]);
  if(r.goals.length) slide("Goals", "Goals", [[1, (e,x,y,w,h)=>ranked(e, null, x,y,w,h,
    r.goals.map(g=>({ name:g.title, value:`${g.value} of ${g.target}`, p:g.frac })))]]);
  if(songs.length) slide("Music", "Listened to", [[1, (e,x,y,w,h)=>grid(e,x,y,w,h,songs,true)]]);
  if(pics.length) slide("Photos", "Photos", [[1, (e,x,y,w,h)=>grid(e,x,y,w,h,pics,false)]]);
}

function caption(r, media, platform, tags){
  const music = [...new Map(media.filter(m=>m.data?.kind==="music").map(m=>[m.url, `Listening: ${m.data.title}${m.data.author ? " by "+m.data.author : ""}`])).values()];
  const head = `${r.title}: ${r.done} tasks done, ${pct(r.avg)} of the list, ${r.active} active days.`;
  const top = r.top.slice(0, platform==="tiktok"?3:5).map(t=>`• ${t.name}: ${t.done} of ${t.due}`).join("\n");
  const gain = r.gains[0] ? `Most improved: ${r.gains[0].name}, ${pct(r.gains[0].from)} to ${pct(r.gains[0].to)}.` : "";
  return [head, top, gain, platform==="tiktok" ? "" : music.slice(0,8).join("\n"), tags.slice(0, platform==="tiktok"?5:30).join(" ")]
    .filter(Boolean).join("\n\n").slice(0, 2200);
}

return { SPANS, datesFor, gather, slides, caption };
})();
