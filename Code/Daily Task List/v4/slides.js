/* Recap slide compositions. Every slide is a stack of blocks that shares out the whole frame,
   so a 9:16 story is as full as a 4:5 post. The day and its categories lead; no task dumps. */
(function(){
"use strict";
const S = window.DTLSkins;
const GAP = 24;

/* ---------- words ---------- */
const CATS = { stoic:"Virtues", noir:"Collections", gallery:"Rooms", blueprint:"Disciplines", northern:"Disciplines", paper:"By subject", pixel:"Worlds", terminal:"Sectors", synth:"Channels", phantom:"Confidants", desktop95:"Folders", pocket:"Pockets",
  aero:"Libraries", channel:"Channels", memcard:"Data files", vhs:"Chapters", blocks:"Inventory", hero:"Provinces", profile:"Interests", arcade:"Levels", flip:"Menu", buddy:"Groups", mixtape:"Tracks", classic:"Categories" };
const catWord = skin => CATS[skin.id] || "Categories";
const pctText = d => Math.round(d.pct*100)+"%";
const delta = d => Math.round((d.weekAvg-d.prevAvg)*100);
const catList = d => Object.entries(d.cats).sort((a,b)=>b[1].done/b[1].total-a[1].done/a[1].total || b[1].total-a[1].total);
function facts(d){
  const out = [`${d.doneCount} of ${d.total} done`, `${d.minutes} focused minutes`, `${d.dayStreak}-day streak`,
    `7-day average ${Math.round(d.weekAvg*100)}%`, `${delta(d)>=0?"up":"down"} ${Math.abs(delta(d))} points on last week`];
  if(d.streaks[0]?.n>1) out.push(`longest run: ${d.streaks[0].name}, ${d.streaks[0].n} days`);
  if(d.comeback) out.push(`comeback: ${d.comeback.name} after ${d.comeback.gap} days`);
  return out;
}
const cap = f => f[0].toUpperCase()+f.slice(1);
/* the day in a few sentences */
function story(d){
  const out = [];
  const [best] = catList(d);
  if(d.total) out.push(d.pct===1 ? "Everything on the list got done." : `${d.doneCount} of ${d.total} done, with ${d.minutes} focused minutes.`);
  if(best && best[1].done) out.push(`Best category: ${best[0]}, ${best[1].done} of ${best[1].total}.`);
  if(d.streaks[0]?.n>1) out.push(`${d.streaks[0].name}: ${d.streaks[0].n} days in a row.`);
  if(d.comeback) out.push(`First ${d.comeback.name} in ${d.comeback.gap} days.`);
  out.push(`7-day average ${Math.round(d.weekAvg*100)}%, ${delta(d)>=0?"up":"down"} ${Math.abs(delta(d))} from the week before.`);
  return out.join(" ");
}
const sentence = d => facts(d).map(cap).join(". ")+".";

/* ---------- drawing ---------- */
const rect = (ctx,x,y,w,h,color)=>{ ctx.fillStyle = color; ctx.fillRect(x,y,w,h); };
const panel = (env, x, y, w, h) => env.skin.panel(env.ctx, x, y, w, h, env.c);
/* shrink until the whole string fits rather than cutting it off */
function fit(env, t, x, y, o){
  const { ctx, pen, skin } = env; let px = o.px;
  const s = skin.caps && o.kind==="head" ? String(t).toUpperCase() : String(t);
  for(; px>14; px-=2){ pen.font(px, o.kind); if(ctx.measureText(s).width <= o.maxW) break; }
  pen.text(t, x, y, { ...o, px });
}
/* the biggest type that lets a paragraph fit its box, centred vertically */
function para(env, t, x, y, w, h, { max=54, min=16, color=env.c.text, align="left", lh=1.34 }={}){
  const { pen, skin } = env;
  let px = max, rows, step;
  for(; px>=min; px-=2){
    pen.font(px); step = px*skin.bodyScale*lh; rows = pen.lines(t, w);
    if(rows.length*step <= h) break;
  }
  px = Math.max(px,min); pen.font(px); step = Math.round(px*skin.bodyScale)*lh;
  const room = Math.max(1, Math.floor(h/step)), used = Math.min(room, pen.lines(t, w).length);
  pen.block(t, align==="center" ? x+w/2 : x, y+Math.max(0,(h-used*step)/2), w, { px, color, align, lh, maxLines:room });
}

/* a titled box, dressed the way the layout dresses its sections; returns the space inside */
function section(env, title, x, y, w, h){
  const { ctx, pen, skin, c } = env, L = skin.layout;
  panel(env, x, y, w, h);
  if(L === "poster"){ x += 12; w -= 24; y += 4; h -= 10; }
  if(!title) return { x:x+30, y:y+34, w:w-60, h:h-62 };
  if(L === "window"){
    rect(ctx, x+10, y+24, w-20, 50, c.accent);
    fit(env, title, x+26, y+59, { px:30, kind:"head", color:S.readable(c.accent), maxW:w-160 });
    ["—","▢","✕"].forEach((g,i)=>pen.text(g, x+w-102+i*30, y+58, { px:22, color:S.readable(c.accent), align:"center" }));
    return { x:x+30, y:y+94, w:w-60, h:h-118 };
  }
  if(L === "menu" || L === "score"){
    fit(env, title, x+w/2, y+62, { px:34, kind:"head", color:c.ink, align:"center", maxW:w-60 });
    /* some looks draw a short rule of a set length, so centre that length rather than the span */
    const span = skin.ruleWidth?.(w*.6) ?? w*.6;
    skin.rule(ctx, x+(w-span)/2, y+76, w*.6, c);
    return { x:x+32, y:y+100, w:w-64, h:h-128 };
  }
  fit(env, L==="terminal" ? "> "+title : title, x+30, y+68, { px:36, kind:"head", color:c.ink, maxW:w-60 });
  return { x:x+32, y:y+92, w:w-64, h:h-118 };
}

/* share the whole area between blocks by weight */
function stack(env, a, blocks){
  const list = blocks.filter(Boolean);
  const total = list.reduce((s,b)=>s+b.weight, 0), free = a.h - GAP*(list.length-1);
  let y = a.y;
  for(const b of list){ const h = free*b.weight/total; b.draw(a.x, y, a.w, h); y += h+GAP; }
}

/* ---------- blocks ---------- */
/* one row per category: name, bar, count */
function catRows(env, x, y, w, h){
  const { ctx, skin, c, data } = env;
  const b = section(env, catWord(skin), x, y, w, h);
  const all = catList(data), room = Math.max(1, Math.floor(b.h/34));
  const cats = all.slice(0, Math.min(room, 8)), row = b.h/Math.max(1,cats.length);
  const stacked = row >= 84, px = Math.max(22, Math.min(46, row*(stacked?.34:.6)));
  cats.forEach(([name,s],i)=>{
    const ry = b.y+i*row, done = `${s.done}/${s.total}`;
    if(stacked){
      const bh = Math.min(30, row*.2), base = ry+row*.46;
      fit(env, name, b.x, base, { px, color:c.text, maxW:b.w*.74 });
      env.pen.text(done, b.x+b.w, base, { px, color:c.muted, align:"right" });
      skin.bar(ctx, b.x, base+row*.14, b.w, bh, s.done/s.total, c);
    }else{
      const base = ry+row*.5+px*.34, bh = Math.min(22, row*.4);
      fit(env, name, b.x, base, { px, color:c.text, maxW:b.w*.34 });
      skin.bar(ctx, b.x+b.w*.37, ry+(row-bh)/2, b.w*.46, bh, s.done/s.total, c);
      env.pen.text(done, b.x+b.w, base, { px, color:c.muted, align:"right" });
    }
  });
}
/* seven tall bars */
function weekChart(env, x, y, w, h){
  const { ctx, pen, c, data } = env;
  const b = section(env, "Last 7 days", x, y, w, h);
  const cw = b.w/7, top = b.y+44, base = b.y+b.h-46, H = Math.max(20, base-top);
  data.last7.forEach((d,i)=>{
    const cx = b.x+cw*i+cw*.14, bw = cw*.72, bh = Math.max(6, H*d.p), today = i===6;
    rect(ctx, cx, top, bw, H, c.line+"55");
    rect(ctx, cx, base-bh, bw, bh, today ? c.accent : c.accent2);
    if(today){ ctx.strokeStyle = c.text; ctx.lineWidth = 3; ctx.strokeRect(cx, base-bh, bw, bh); }
    fit(env, Math.round(d.p*100)+"%", cx+bw/2, base-bh-12, { px:26, color:today?c.ink:c.text, align:"center", maxW:cw });
    fit(env, d.d.toLocaleDateString(undefined,{ weekday:"short" }), cx+bw/2, base+38, { px:28, color:today?c.ink:c.muted, align:"center", maxW:cw });
  });
}
function heatMap(env, x, y, w, h){
  const { ctx, c, data } = env;
  const b = section(env, "Last 5 weeks", x, y, w, h);
  const cw = b.w/7, ch = b.h/5;
  data.heat.forEach((v,i)=>{
    const cx = b.x+(i%7)*cw+3, cy = b.y+Math.floor(i/7)*ch+3;
    rect(ctx, cx, cy, cw-6, ch-6, c.line+"88");
    if(v>0){ ctx.save(); ctx.globalAlpha = .25+.75*v; rect(ctx, cx, cy, cw-6, ch-6, c.accent); ctx.restore(); }
  });
}
function runs(env, x, y, w, h){
  const { pen, c, data } = env;
  const b = section(env, "Streaks", x, y, w, h);
  const list = data.streaks.filter(s=>s.n>1).slice(0, Math.max(1, Math.min(5, Math.floor(b.h/70))));
  if(!list.length) return para(env, "No streaks over one day yet.", b.x, b.y, b.w, b.h, { max:36, color:c.muted });
  const row = b.h/list.length;
  list.forEach((s,i)=>{
    const base = b.y+i*row+row/2+12;
    fit(env, String(s.n), b.x+b.w*.14, base+4, { px:Math.min(58, row*.6), kind:"head", color:c.ink, align:"center", maxW:b.w*.24 });
    fit(env, s.name, b.x+b.w*.3, base, { px:30, color:c.text, maxW:b.w*.7 });
  });
}
/* three large figures over a written summary */
function highlights(env, x, y, w, h){
  const { c, data } = env;
  const b = section(env, null, x, y, w, h);
  const figs = [[data.dayStreak,"day streak"],[data.minutes,"minutes"],[(delta(data)>=0?"+":"")+delta(data),"on last week"]];
  const fh = Math.min(150, b.h*(b.h>300?.34:.46)), cw = b.w/3;
  figs.forEach(([v,k],i)=>{
    fit(env, String(v), b.x+cw*(i+.5), b.y+fh*.56, { px:fh*.54, kind:"head", color:c.ink, align:"center", maxW:cw-16 });
    fit(env, k, b.x+cw*(i+.5), b.y+fh*.97, { px:26, color:c.muted, align:"center", maxW:cw-16 });
  });
  if(b.h-fh > 60) para(env, data.note && env.showNote ? data.note : story(data), b.x, b.y+fh+14, b.w, b.h-fh-14, { max:44, align:"center" });
}

/* ---------- the big opening block, one per layout ---------- */
const heroes = {
  menu(env, x, y, w, h){
    const { ctx, skin, c, data } = env;
    const b = section(env, null, x, y, w, h);
    const r = Math.min(b.w*.3, b.h*.44), cx = b.x+b.w/2, cy = b.y+b.h/2;
    skin.dial(ctx, cx, cy, r, data.pct, c);
    fit(env, pctText(data), cx, cy+r*.18, { px:r*.6, kind:"head", align:"center", maxW:r*1.5 });
    fit(env, `${data.doneCount} of ${data.total}`, cx, cy+r*.52, { px:30, color:c.muted, align:"center", maxW:r*1.3 });
    const side = b.w/2-r-30;
    if(side > 110) [[b.x+side/2, data.dayStreak, "streak"],[b.x+b.w-side/2, data.minutes, "minutes"]].forEach(([sx,v,k])=>{
      fit(env, String(v), sx, cy+6, { px:80, kind:"head", color:c.ink, align:"center", maxW:side });
      fit(env, k, sx, cy+50, { px:28, color:c.muted, align:"center", maxW:side });
    });
  },
  terminal(env, x, y, w, h){
    const { ctx, pen, data, c } = env;
    const b = section(env, "STATUS REPORT", x, y, w, h);
    const rows = [["COMPLETED",`${data.doneCount}/${data.total}`],["SCORE",pctText(data)],["FOCUS MIN",data.minutes],["DAY STREAK",data.dayStreak],["7-DAY AVG",Math.round(data.weekAvg*100)+"%"]];
    const row = b.h/rows.length, px = Math.max(26, Math.min(46, row*.6));
    rows.forEach(([k,v],i)=>{
      const base = b.y+i*row+row*.66;
      pen.font(px); const kw = ctx.measureText(k+" ").width, vw = ctx.measureText(" "+v).width, dot = ctx.measureText(".").width || 8;
      pen.text(k+" "+".".repeat(Math.max(2, Math.floor((b.w-kw-vw)/dot))), b.x, base, { px, color:c.muted, maxW:b.w });
      pen.text(String(v), b.x+b.w, base, { px, align:"right" });
    });
  },
  journal(env, x, y, w, h){
    const { ctx, skin, c, data } = env;
    const b = section(env, null, x, y, w, h);
    const big = Math.min(190, b.h*.46);
    fit(env, pctText(data), b.x, b.y+big*.78, { px:big, kind:"head", color:c.ink, maxW:b.w*.55 });
    fit(env, `${data.doneCount} of ${data.total} done`, b.x+b.w, b.y+big*.4, { px:44, align:"right", maxW:b.w*.42 });
    fit(env, `${data.minutes} minutes`, b.x+b.w, b.y+big*.72, { px:34, color:c.muted, align:"right", maxW:b.w*.42 });
    skin.rule(ctx, b.x, b.y+big+6, b.w, c);
    para(env, story(data), b.x, b.y+big+36, b.w, b.h-big-36, { max:48 });
  },
  window(env, x, y, w, h){
    const { ctx, pen, skin, c, data } = env;
    const half = (w-GAP)/2;
    let b = section(env, "Properties", x, y, half, h);
    const rows = [["Done",`${data.doneCount} / ${data.total}`],["Streak",data.dayStreak+" days"],["Minutes",data.minutes],["Week",Math.round(data.weekAvg*100)+"%"],["Trend",(delta(data)>=0?"+":"")+delta(data)]];
    const row = b.h/rows.length, px = Math.max(24, Math.min(38, row*.56));
    rows.forEach(([k,v],i)=>{
      const base = b.y+i*row+row*.66;
      pen.text(k+":", b.x, base, { px, color:c.muted, maxW:b.w*.5 });
      fit(env, String(v), b.x+b.w, base, { px, align:"right", maxW:b.w*.55 });
    });
    b = section(env, "Today", x+half+GAP, y, half, h);
    const r = Math.min(b.w, b.h)*.42, cx = b.x+b.w/2, cy = b.y+b.h/2;
    skin.dial(ctx, cx, cy, r, data.pct, c);
    fit(env, pctText(data), cx, cy+r*.2, { px:r*.55, kind:"head", color:c.ink, align:"center", maxW:r*1.3 });
  },
  score(env, x, y, w, h){
    const { skin, c, data, ctx } = env;
    const b = section(env, null, x, y, w, h);
    fit(env, "SCORE", b.x+b.w/2, b.y+b.h*.14, { px:34, kind:"head", color:c.muted, align:"center", maxW:b.w });
    fit(env, String(data.doneCount*100 + data.minutes + data.dayStreak*10).padStart(6,"0"), b.x+b.w/2, b.y+b.h*.48, { px:Math.min(150, b.h*.34), kind:"head", align:"center", maxW:b.w });
    skin.bar(ctx, b.x, b.y+b.h*.57, b.w, Math.min(46, b.h*.12), data.pct, c);
    fit(env, `${pctText(data)} CLEAR`, b.x+b.w/2, b.y+b.h*.83, { px:Math.min(64, b.h*.14), kind:"head", color:c.ink, align:"center", maxW:b.w });
    fit(env, `${data.doneCount}/${data.total} cleared · ${data.minutes} min · ${data.dayStreak}-day combo`, b.x+b.w/2, b.y+b.h-6, { px:30, color:c.muted, align:"center", maxW:b.w });
  },
  poster(env, x, y, w, h){
    const { ctx, pen, c, data } = env;
    const big = Math.min(300, h*.72);
    ctx.save(); ctx.translate(x, y+h*.5+big*.3); ctx.rotate(-.06);
    pen.font(big,"head"); ctx.textAlign = "left"; ctx.lineWidth = 20; ctx.strokeStyle = "#000"; ctx.lineJoin = "round";
    const tw = ctx.measureText(pctText(data)).width, size = tw > w*.62 ? big*(w*.62)/tw : big;
    pen.font(size,"head"); ctx.strokeText(pctText(data), 0, 0);
    pen.text(pctText(data), 0, 0, { px:size, kind:"head", color:"#ffffff" });
    ctx.restore();
    const sw = w*.33, sh = (h-2*GAP)/3;
    [[`${data.doneCount}/${data.total}`,"done"],[data.dayStreak,"day streak"],[data.minutes,"minutes"]].forEach(([v,k],i)=>{
      const sy = y+i*(sh+GAP);
      panel(env, x+w-sw, sy, sw-14, sh);
      fit(env, String(v), x+w-sw+36, sy+sh*.66, { px:Math.min(50, sh*.4), kind:"head", maxW:sw*.46 });
      fit(env, k, x+w-48, sy+sh*.64, { px:24, color:c.muted, align:"right", maxW:sw*.34 });
    });
  }
};

/* ---------- headers ---------- */
function header(env){
  const { ctx, pen, skin, c, area:a, title, date } = env, L = skin.layout;
  if(L === "menu"){
    panel(env, a.x, a.y, a.w, 164);
    fit(env, title, a.x+a.w/2, a.y+90, { px:70, kind:"head", align:"center", maxW:a.w-70 });
    fit(env, date, a.x+a.w/2, a.y+136, { px:30, color:c.muted, align:"center", maxW:a.w-70 });
    return 188;
  }
  if(L === "terminal"){
    panel(env, a.x, a.y, a.w, 156);
    pen.text("> "+date, a.x+30, a.y+56, { px:30, color:c.muted, maxW:a.w-60 });
    fit(env, title+" _", a.x+30, a.y+128, { px:62, kind:"head", maxW:a.w-60 });
    return 180;
  }
  if(L === "window"){
    panel(env, a.x, a.y, a.w, 156);
    rect(ctx, a.x+10, a.y+24, a.w-20, 76, c.accent);
    fit(env, title, a.x+30, a.y+78, { px:50, kind:"head", color:S.readable(c.accent), maxW:a.w-160 });
    pen.text("✕", a.x+a.w-48, a.y+76, { px:34, color:S.readable(c.accent), align:"center" });
    pen.text("File   Edit   View   Help", a.x+30, a.y+136, { px:24, color:c.muted });
    pen.text(date, a.x+a.w-30, a.y+136, { px:26, align:"right" });
    return 180;
  }
  if(L === "poster"){
    ctx.save(); ctx.translate(a.x, a.y+74); ctx.rotate(-.045);
    pen.font(86,"head");
    const tw = Math.min(a.w-40, ctx.measureText(skin.caps?title.toUpperCase():title).width+44);
    rect(ctx, -6, -76, tw, 108, "#000000");
    fit(env, title, 16, 8, { px:86, kind:"head", color:"#ffffff", maxW:tw-44 });
    rect(ctx, 30, 40, Math.min(a.w-60, Math.max(tw,520)), 52, "#ffffff");
    pen.text(date, 50, 76, { px:30, color:"#000000", maxW:a.w-100 });
    ctx.restore();
    return 190;
  }
  panel(env, a.x, a.y, a.w, 156);
  if(L === "score"){
    fit(env, title, a.x+a.w/2, a.y+84, { px:64, kind:"head", color:c.ink, align:"center", maxW:a.w-60 });
    pen.text(date, a.x+a.w/2, a.y+126, { px:28, color:c.muted, align:"center", maxW:a.w-60 });
    return 180;
  }
  pen.text(date, a.x+a.w-34, a.y+54, { px:28, color:c.muted, align:"right", maxW:a.w-60 });
  fit(env, title, a.x+34, a.y+112, { px:66, kind:"head", color:c.text, maxW:a.w-60 });
  skin.rule(ctx, a.x+34, a.y+132, a.w-68, c);
  return 180;
}

/* ---------- slides ---------- */
const block = (weight, fn, env) => ({ weight, draw:(x,y,w,h)=>fn(env,x,y,w,h) });
/* the day's songs, as album covers with their names */
function soundtrack(env, x, y, w, h){
  const { ctx, pen, c, songs, skin } = env;
  skin.panel(ctx, x, y, w, h, c);
  const n = Math.min(songs.length, 3), pad = 34, side = Math.max(60, Math.min(h-pad*2, n===1 ? 260 : (w-pad*2)/n*.42));
  const each = (w-pad*2)/n;
  songs.slice(0,n).forEach((s,i)=>{
    const left = x+pad+each*i, top = y+(h-side)/2;
    ctx.drawImage(s.img, left, top, side, side);
    const tx = left+side+20, tw = each-side-30;
    fit(env, s.title, tx, top+side*.45, { px:Math.min(n===1?48:32, side*.3), kind:"head", color:c.ink, maxW:tw });
    pen.text(s.by, tx, top+side*.45+Math.min(44, side*.3), { px:Math.min(n===1?34:26, side*.22), color:c.text, maxW:tw });
  });
}
function cover(env, a){
  const tall = a.h > 1100, n = Math.min(8, Object.keys(env.data.cats).length), on = env.blocks || {};
  const list = [
    on.score !== false && block(tall?3.1:3, heroes[env.skin.layout], env),
    on.cats !== false && n && block(Math.max(2.2, n*(tall?.46:.55)), catRows, env),
    on.week !== false && (tall || on.score === false || on.cats === false) && block(2.4, weekChart, env),
    on.summary !== false && block(tall?2.1:2.2, highlights, env),
    env.songs?.length && block(tall?1.5:1.7, soundtrack, env)
  ].filter(Boolean);
  stack(env, a, list.length ? list : [block(1, heroes[env.skin.layout], env)]);
}

/* one tile per category */
function categories(env, a){
  const { ctx, skin, c, data } = env;
  const cats = catList(data).slice(0,8), n = cats.length;
  const cols = n > 3 || (n > 2 && a.h < 1100) ? 2 : 1, rows = Math.ceil(n/cols);
  const th = (a.h-GAP*(rows-1))/rows;
  cats.forEach(([name,s],i)=>{
    const wide = cols===1 || (i===n-1 && n%2===1);
    const w = wide ? a.w : (a.w-GAP)/2;
    const x = a.x + (wide ? 0 : (i%2)*(w+GAP)), y = a.y + Math.floor(i/cols)*(th+GAP);
    panel(env, x, y, w, th);
    const ix = x+30, iw = w-60, p = s.done/s.total;
    const extra = s.top?.n>1 ? `${s.top.name} · ${s.top.n} days running` : s.done===s.total ? "All clear" : `${s.total-s.done} left for tomorrow`;
    if(th < 190){
      fit(env, name, ix, y+th*.4, { px:Math.min(40,th*.26), kind:"head", color:c.ink, maxW:iw*.66 });
      fit(env, `${s.done}/${s.total}`, ix+iw, y+th*.4, { px:Math.min(40,th*.26), align:"right", maxW:iw*.3 });
      skin.bar(ctx, ix, y+th*.56, iw, th*.14, p, c);
      return;
    }
    const top = y+Math.max(26, th*.07), k = 1/Math.max(1, env.skin.headScale);
    fit(env, name, x+w/2, top+Math.min(48,th*.13), { px:Math.min(46,th*.13)*k, kind:"head", color:c.ink, align:"center", maxW:iw });
    fit(env, Math.round(p*100)+"%", x+w/2, y+th*.46, { px:Math.min(wide?150:118, th*.25)*k, kind:"head", align:"center", maxW:iw });
    skin.bar(ctx, ix, y+th*.53, iw, Math.min(30, th*.07), p, c);
    fit(env, `${s.done} of ${s.total} done`, x+w/2, y+th*.69, { px:Math.min(34,th*.1), color:c.muted, align:"center", maxW:iw });
    if(th > 270 && s.week){
      const cw = iw/7, base = y+th*.82, H = th*.09;
      s.week.forEach((v,k)=>{ rect(ctx, ix+k*cw+cw*.18, base-H, cw*.64, H, c.line+"55"); if(v>0) rect(ctx, ix+k*cw+cw*.18, base-H*v, cw*.64, H*v, k===6?c.accent:c.accent2); });
    }
    fit(env, extra, x+w/2, y+th-Math.max(32,th*.07), { px:Math.min(28,th*.085), color:c.text, align:"center", maxW:iw });
  });
}

/* the day against the weeks before it */
function stats(env, a){
  const tall = a.h > 1100;
  stack(env, a, [
    block(3, weekChart, env),
    { weight:tall?2.8:2.6, draw:(x,y,w,h)=>{ const half = (w-GAP)/2; heatMap(env, x, y, half, h); runs(env, x+half+GAP, y, half, h); } },
    block(tall?2.2:1.9, highlights, env)
  ]);
}

/* the day's lifting: totals, each exercise's top set, and the goals */
function training(env, a){
  const { ctx, pen, skin, c } = env, t = env.training;
  const week = [t.week, t.week===1?"workout this week":"workouts this week"];
  const cells = t.volume > 0 ? [[t.sets,"sets"],[Math.round(t.volume).toLocaleString(),t.unit+" moved"],[t.prs,t.prs===1?"new best":"new bests"]]
    : t.rows.length ? [[t.rows.length,t.rows.length===1?"lift":"lifts"], ...(t.sets ? [[t.sets,"sets"]] : []), week] : [week];
  stack(env, a, [
    { weight:1.4, draw:(x,y,w,h)=>{
      const b = section(env, null, x, y, w, h), cw = b.w/cells.length;
      cells.forEach(([v,k],i)=>{
        fit(env, String(v), b.x+cw*(i+.5), b.y+b.h*.58, { px:Math.min(84, b.h*.5), kind:"head", color:c.ink, align:"center", maxW:cw-20 });
        fit(env, k, b.x+cw*(i+.5), b.y+b.h*.92, { px:28, color:c.muted, align:"center", maxW:cw-20 });
      });
    } },
    /* only the day was logged: say which one, large */
    !t.rows.length && { weight:3.6, draw:(x,y,w,h)=>{
      const b = section(env, null, x, y, w, h);
      fit(env, t.workout, b.x+b.w/2, b.y+b.h*.52, { px:Math.min(150, b.h*.3), kind:"head", color:c.ink, align:"center", maxW:b.w-20 });
      fit(env, "Workout done", b.x+b.w/2, b.y+b.h*.52+Math.min(90, b.h*.16), { px:40, color:c.muted, align:"center", maxW:b.w-20 });
    } },
    t.rows.length && { weight:3.6, draw:(x,y,w,h)=>{
      const b = section(env, t.workout, x, y, w, h), list = t.rows.slice(0, Math.max(1, Math.floor(b.h/54))), row = Math.min(110, b.h/list.length);
      list.forEach((r,i)=>{
        const base = b.y+i*row+row*.62, px = Math.max(24, Math.min(40, row*.45));
        fit(env, r.ex, b.x, base, { px, maxW:b.w*.52 });
        const text = r.top ? `${r.sets} sets · top ${r.top.w} × ${r.top.r}${r.pr?"  ★":""}` : r.sets ? `${r.sets} ${r.sets===1?"set":"sets"}` : "done";
        fit(env, text, b.x+b.w, base, { px:px-4, color:r.pr?c.ink:c.muted, align:"right", maxW:b.w*.45 });
      });
    } },
    t.goals.length && { weight:Math.min(2.6, 1.1+t.goals.length*.55), draw:(x,y,w,h)=>{
      const b = section(env, "Goals", x, y, w, h), list = t.goals.slice(0, Math.max(1, Math.min(4, Math.floor(b.h/62)))), row = b.h/list.length;
      list.forEach((g,i)=>{
        const ry = b.y+i*row;
        fit(env, `${g.ex} ${g.weight} × ${g.reps}`, b.x, ry+row*.4, { px:Math.min(32, row*.34), maxW:b.w*.74 });
        fit(env, g.hit ? "reached" : Math.round(g.p*100)+"%", b.x+b.w, ry+row*.4, { px:Math.min(32, row*.34), color:c.ink, align:"right", maxW:b.w*.24 });
        skin.bar(ctx, b.x, ry+row*.55, b.w, Math.min(24, row*.24), g.p, c);
      });
    } }
  ]);
}

window.DTLSlides = { training, header, cover, categories, stats, sentence, story, catWord, stack, section, fit, para };
})();
