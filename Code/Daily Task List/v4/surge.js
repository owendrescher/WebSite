/* Going past a target: each look has its own way of showing it. Nothing at 100%, everything at 300%. */
window.DTLSurge = (function(){
"use strict";
const TAU = Math.PI*2;
/* 0 at the target, 1 at three times the target */
const level = ratio => Math.max(0, Math.min(1, (ratio - 1)/2));

/* ---------- small drawn things ---------- */
const poly = (g, pts) => { g.beginPath(); pts.forEach(([x,y],i)=>i ? g.lineTo(x,y) : g.moveTo(x,y)); g.closePath(); g.fill(); };
const disc = (g, x, y, r) => { g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); };
const star = (g, s) => poly(g, Array.from({length:10},(_,i)=>{ const a = i*TAU/10 - TAU/4, r = i%2 ? s*.45 : s; return [Math.cos(a)*r, Math.sin(a)*r]; }));
const MARKS = {
  leaf:(g,s)=>{ g.beginPath(); g.moveTo(-s,0); g.quadraticCurveTo(0,-s*.75,s,0); g.quadraticCurveTo(0,s*.75,-s,0); g.fill(); },
  fleck:(g,s)=>poly(g,[[-s*.7,-s*.2],[s*.1,-s*.6],[s*.8,s*.1],[-s*.2,s*.5]]),
  dot:(g,s)=>disc(g,0,0,s*.7),
  tick:(g,s)=>{ g.lineWidth = Math.max(1,s*.25); g.beginPath(); g.moveTo(-s*.7,0); g.lineTo(-s*.2,s*.5); g.lineTo(s*.8,-s*.7); g.stroke(); },
  ember:(g,s)=>{ disc(g,0,0,s*.4); g.globalAlpha *= .3; disc(g,0,0,s); },
  gem:(g,s)=>{ poly(g,[[0,-s],[s*.6,-s*.45],[s*.6,s*.45],[0,s],[-s*.6,s*.45],[-s*.6,-s*.45]]); g.fillStyle = "#ffffff66"; poly(g,[[0,-s*.7],[s*.25,0],[0,s*.2],[-s*.35,-s*.3]]); },
  block:(g,s)=>{ g.fillRect(-s*.6,-s*.6,s*1.2,s*1.2); g.fillStyle = "#ffffff55"; g.fillRect(-s*.6,-s*.6,s*.5,s*.5); g.fillStyle = "#00000044"; g.fillRect(0,0,s*.6,s*.6); },
  coin:(g,s)=>{ g.fillRect(-s*.4,-s*.8,s*.8,s*1.6); g.fillRect(-s*.7,-s*.5,s*1.4,s); g.fillStyle = "#ffffffaa"; g.fillRect(-s*.15,-s*.45,s*.3,s*.9); },
  star:(g,s)=>star(g,s),
  outline:(g,s)=>{ g.lineWidth = Math.max(1,s*.18); g.beginPath(); for(let i=0;i<=5;i++){ const a = i*TAU*2/5 - TAU/4; g[i?"lineTo":"moveTo"](Math.cos(a)*s, Math.sin(a)*s); } g.stroke(); },
  confetti:(g,s)=>g.fillRect(-s*.7,-s*.3,s*1.4,s*.6),
  bubble:(g,s)=>{ g.lineWidth = Math.max(1,s*.18); g.beginPath(); g.arc(0,0,s*.8,0,TAU); g.stroke(); disc(g,-s*.3,-s*.3,s*.18); },
  heart:(g,s)=>{ g.beginPath(); g.moveTo(0,s*.7); g.bezierCurveTo(-s*1.4,-s*.2,-s*.5,-s*1.1,0,-s*.35); g.bezierCurveTo(s*.5,-s*1.1,s*1.4,-s*.2,0,s*.7); g.fill(); },
  note:(g,s)=>{ disc(g,-s*.2,s*.5,s*.35); g.fillRect(s*.08,-s*.8,s*.14,s*1.3); g.fillRect(s*.08,-s*.8,s*.6,s*.22); },
  chevron:(g,s)=>{ g.lineWidth = Math.max(1,s*.3); g.beginPath(); g.moveTo(-s*.4,-s*.6); g.lineTo(s*.3,0); g.lineTo(-s*.4,s*.6); g.stroke(); },
  window:(g,s)=>{ g.fillStyle = "#c0c0c0"; g.fillRect(-s,-s*.7,s*2,s*1.4); g.fillStyle = "#000080"; g.fillRect(-s*.85,-s*.55,s*1.7,s*.4); g.fillStyle = "#ffffff"; g.fillRect(-s*.85,-s*.1,s*1.7,s*.65); },
};
function mark(g, kind, x, y, s, color, rot=0){
  g.save(); g.translate(x,y); g.rotate(rot); g.fillStyle = color; g.strokeStyle = color; g.lineCap = "round";
  MARKS[kind](g,s); g.restore();
}

/* ---------- what "exciting" means in each look ---------- */
/* mark: the thing that collects on the row and flies out. move: how it flies. colors: null = the look's accents.
   row: an extra drawn across the row itself. */
const STYLES = {
  classic:  { mark:"confetti", move:"pop" },
  stoic:    { mark:"leaf",     move:"fall", colors:["#6f7d4f","#8c9a62","#a8894a"], row:"laurel" },
  noir:     { mark:"fleck",    move:"fall", colors:["#d8b25a","#f1d68c","#a8853a"], row:"glint" },
  gallery:  { mark:"dot",      move:"fall", colors:["#c0392b"], row:"sold" },
  blueprint:{ mark:"tick",     move:"pop",  colors:["#ffffff","#bfe0ff"], row:"dimension" },
  northern: { mark:"ember",    move:"rise", colors:["#ffb15a","#ffd9a0","#8fe3c0"], row:"aurora" },
  hero:     { mark:"gem",      move:"pop",  colors:["#35c46a","#3f8fe0","#d9493f"] },
  blocks:   { mark:"block",    move:"pop",  colors:["#7ed957","#b6f36a","#63d6e0","#f2c94c"] },
  pixel:    { mark:"coin",     move:"pop",  colors:["#ffd23f","#ffb000"] },
  phantom:  { mark:"star",     move:"pop",  colors:["#ffffff","#0b0b0b","#e60023"], row:"slash" },
  terminal: { mark:"chevron",  move:"fall", colors:["#4dff88","#b6ffcf"], row:"prompt" },
  memcard:  { mark:"ember",    move:"rise", colors:["#8fb6ff","#c9a8ff","#ffffff"] },
  channel:  { mark:"confetti", move:"pop",  colors:["#39b6e8","#8ccf4d","#ffb020","#ee5a7a"] },
  arcade:   { mark:"star",     move:"pop",  colors:["#ffe600","#ff2bd6","#00e5ff"], row:"marquee" },
  pocket:   { mark:"block",    move:"pop",  colors:["#0f380f","#306230","#8bac0f"] },
  flip:     { mark:"heart",    move:"rise", colors:["#e5537a","#ff9ab5","#ffffff"] },
  desktop95:{ mark:"window",   move:"pop",  row:"chunks" },
  aero:     { mark:"bubble",   move:"rise", colors:["#ffffff","#2f9fe8","#5fc96b"] },
  profile:  { mark:"star",     move:"fall", colors:["#ff4fa3","#ffd23f","#5aa9ff","#ffffff"] },
  buddy:    { mark:"note",     move:"rise", colors:["#ffd23f","#ffffff","#7ce07c"] },
  paper:    { mark:"outline",  move:"fall", colors:["#2b4aa0","#c0392b","#333333"], row:"pencil" },
  mixtape:  { mark:"note",     move:"rise", colors:["#e8542f","#f2a93b","#f4e6c8"], row:"vu" },
  vhs:      { mark:"confetti", move:"fall", colors:["#ffffff","#ff5a7a","#5ae0ff"], row:"tracking" },
  synth:    { mark:"star",     move:"rise", colors:["#ff4fd8","#4ff0ff","#ffd27a"], row:"neon" },
};

const seeded = seed => () => (seed = (seed*16807) % 2147483647) / 2147483647;
function theme(){
  const skin = window.DTLSkins.current(), css = getComputedStyle(document.documentElement);
  const style = STYLES[skin.id] || STYLES.classic;
  const accent = css.getPropertyValue("--accent").trim() || "#316aff", accent2 = css.getPropertyValue("--accent2").trim() || "#13d9a2";
  const ink = css.getPropertyValue("--text").trim() || "#111316";
  return { ...style, colors:style.colors || [accent, accent2], accent, accent2, ink };
}

/* extras drawn across a row; w,h in CSS pixels, t from 0 to 1 */
const ROWS = {
  laurel(g,w,h,t,r,s){
    const reach = w/2*(.15 + .85*t);
    for(const dir of [1,-1]){
      const from = dir > 0 ? 6 : w-6;
      g.strokeStyle = s.colors[0]; g.lineWidth = 1.2; g.beginPath(); g.moveTo(from,h-7); g.lineTo(from+dir*reach,h-7); g.stroke();
      for(let d=8, i=0; d<reach; d+=11, i++) mark(g,"leaf",from+dir*d,h-7+(i%2 ? -3.5 : 3.5),5.5,s.colors[i%3], (i%2 ? -.55 : .55)*dir + (dir<0 ? Math.PI : 0));
    }
  },
  glint(g,w,h,t,r,s){
    const band = g.createLinearGradient(0,0,w,0);
    band.addColorStop(0,"#d8b25a00"); band.addColorStop(.5,"#f1d68c"); band.addColorStop(1,"#d8b25a00");
    g.fillStyle = band;
    g.fillRect(w*(.5-.5*t), h-3, w*t || 2, 1.5);
    if(t > .5) g.fillRect(w*(.5-.5*t), 2, w*t, 1);
  },
  sold(g,w,h,t,r,s){
    const n = 1 + Math.floor(t*4);
    for(let i=0;i<n;i++) mark(g,"dot",w-12-i*13,h-9,6,s.colors[0]);
  },
  dimension(g,w,h,t,r,s){
    const len = (w-24)*(.2+.8*t), y = h-6;
    g.strokeStyle = "#ffffffaa"; g.lineWidth = 1; g.beginPath(); g.moveTo(12,y); g.lineTo(12+len,y);
    for(const x of [12, 12+len]){ g.moveTo(x,y-5); g.lineTo(x,y+4); }
    g.stroke();
    g.strokeStyle = "#ffffff30"; g.beginPath(); for(let x=12;x<12+len;x+=9){ g.moveTo(x,y); g.lineTo(x+5,y-6); } g.stroke();
  },
  aurora(g,w,h,t,r,s){
    for(const [col,off] of [["#4fe3b0",0],["#7aa8ff",w*.33],["#b98cff",w*.66]]){
      const gr = g.createLinearGradient(0,h,0,0); gr.addColorStop(0,col+"00"); gr.addColorStop(.5,col+"55"); gr.addColorStop(1,col+"00");
      g.save(); g.globalAlpha = .15+.45*t; g.fillStyle = gr;
      for(let x=off; x<off+w*.34; x+=6) g.fillRect(x, Math.sin(x/37)*h*.18, 3, h*(.7+.3*Math.sin(x/19)));
      g.restore();
    }
  },
  slash(g,w,h,t,r){
    const n = 1 + Math.floor(t*5);
    for(let i=0;i<n;i++){ g.fillStyle = i%2 ? "#ffffff" : "#0b0b0b"; const x = w - 16 - i*17; poly(g,[[x,h],[x+9,h],[x+21,h-14],[x+12,h-14]]); }
  },
  prompt(g,w,h,t,r,s){
    g.fillStyle = s.colors[0]; g.font = "10px monospace"; g.textBaseline = "alphabetic";
    g.fillText(">".repeat(Math.max(2, Math.floor((w-16)/6*t))), 8, h-3);
  },
  marquee(g,w,h,t,r,s){
    const gap = 26 - t*15;
    for(let x=6, i=0; x<w-4; x+=gap, i++) for(const y of [3,h-3]){ g.fillStyle = s.colors[(i + (y>3))%3]; disc(g,x,y,1.8+t); }
  },
  chunks(g,w,h,t){
    g.fillStyle = "#000080";
    for(let x=6;x<6+(w-12)*t;x+=10) g.fillRect(x,h-8,8,6);
  },
  pencil(g,w,h,t,r){
    g.strokeStyle = "#c0392bcc"; g.lineWidth = 1.3;
    for(let pass=0; pass<1+Math.floor(t*2); pass++){
      g.beginPath();
      for(let x=10;x<=10+(w-20)*(.25+.75*t);x+=24) g[x===10 ? "moveTo" : "lineTo"](x, h-5-pass*3+(r()-.5)*2.5);
      g.stroke();
    }
  },
  vu(g,w,h,t){
    const n = Math.floor((w-16)/7), lit = Math.floor(n*(.15+.85*t));
    for(let i=0;i<n;i++){ g.fillStyle = i>=lit ? "#ffffff18" : i>n*.82 ? "#e0392f" : i>n*.6 ? "#f2a93b" : "#8fbf4f"; g.fillRect(8+i*7,h-8,5,5); }
  },
  tracking(g,w,h,t,r){
    for(let i=0;i<20+t*140;i++){ g.fillStyle = ["#ffffff77","#ff5a7a88","#5ae0ff88"][i%3]; g.fillRect(r()*w, (i%2 ? h-7 : 1) + r()*5, 4+r()*30, 1+r()*1.5); }
  },
  neon(g,w,h,t,r,s){
    for(const [y,col] of [[h-3,"#ff4fd8"],[2,"#4ff0ff"]]){
      g.save(); g.shadowColor = col; g.shadowBlur = 4+10*t; g.fillStyle = col; g.fillRect(w*(.5-.5*(.3+.7*t)), y-1, w*(.3+.7*t), 1.6); g.restore();
    }
  },
};

/* what stays on the row for as long as the day is over target */
function paint(host, t, key){
  host.classList.add("surged");
  const w = host.offsetWidth, h = host.offsetHeight;
  if(!w || !h) return;
  const s = theme(), dpr = window.devicePixelRatio || 1;
  const cv = document.createElement("canvas");
  cv.className = "surge-art"; cv.width = w*dpr; cv.height = h*dpr; cv.setAttribute("aria-hidden","true");
  const g = cv.getContext("2d"); g.scale(dpr,dpr);
  const r = seeded([...key].reduce((a,c)=>(a*31 + c.charCodeAt(0)) % 2147483646, 7) + 1);
  const wash = g.createLinearGradient(0,0,w,0);
  wash.addColorStop(0, s.colors[0] + "00"); wash.addColorStop(1, s.colors[0]);
  g.globalAlpha = .06 + .14*t;
  if(/^#[0-9a-f]{6}$/i.test(s.colors[0])) { g.fillStyle = wash; g.fillRect(0,0,w,h); }
  g.globalAlpha = 1;
  if(s.row) ROWS[s.row](g,w,h,t,r,s);
  /* the look's mark gathers along the top edge, more of it the further past */
  const n = Math.round(3 + t*(w/16));
  for(let i=0;i<n;i++) mark(g, s.mark, w*(1 - Math.pow(r(), 1.6)*(.3+.7*t)) - 6, 3 + r()*7, 2.5 + r()*(2+3*t), s.colors[i % s.colors.length], (r()-.5)*1.6);
  host.prepend(cv);
}

/* ---------- the moment it goes up ---------- */
let sky, ctx, parts = [], frame = 0, last = 0;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off";
function burst(from, t){
  if(still() || document.hidden) return;
  const s = theme(), box = from.getBoundingClientRect();
  if(!sky){
    sky = document.createElement("canvas"); sky.id = "surgeSky"; sky.setAttribute("aria-hidden","true");
    document.body.append(sky); ctx = sky.getContext("2d");
  }
  sky.width = innerWidth; sky.height = innerHeight;
  const push = (x,y,vx,vy) => parts.push({ x, y, vx, vy, kind:s.mark, move:s.move, color:s.colors[parts.length % s.colors.length],
    size:4 + Math.random()*(3+6*t), rot:Math.random()*TAU, spin:(Math.random()-.5)*5, age:0, life:1 + Math.random()*(.5+1.4*t) });
  const n = Math.round(10 + t*90);
  for(let i=0;i<n;i++){
    const x = box.left + box.width*Math.random(), y = box.top + box.height/2;
    const side = (Math.random()-.5)*(120+360*t);
    if(s.move === "rise") push(x, y, side*.25, -(40 + Math.random()*(90+200*t)));
    else if(s.move === "fall") push(x, y - 20 - Math.random()*40*t, side*.35, -Math.random()*(60+120*t));
    else push(x, y, side, -(90 + Math.random()*(150+260*t)));
  }
  /* near three times over, the margins join in */
  if(t > .6){
    const list = document.getElementById("listRoot").getBoundingClientRect();
    for(let i=0;i<(t-.6)*260;i++){
      const left = i%2 === 0, x = left ? Math.random()*Math.max(30,list.left) : list.right + Math.random()*Math.max(30, innerWidth-list.right);
      const up = s.move === "rise";
      push(x, up ? innerHeight + Math.random()*120 : -Math.random()*220, (Math.random()-.5)*40, up ? -(140+Math.random()*180) : 60+Math.random()*120);
    }
  }
  if(!frame){ last = performance.now(); frame = requestAnimationFrame(step); }
}
function step(now){
  const passed = (now-last)/1000, dt = Math.min(.05, passed); last = now;
  ctx.clearRect(0,0,sky.width,sky.height);
  parts = parts.filter(p=>(p.age += passed) < p.life && p.y < sky.height+240);
  for(const p of parts){
    p.vy += (p.move === "pop" ? 520 : p.move === "fall" ? 140 : -20)*dt;
    if(p.move === "fall") p.vx += Math.sin(p.age*5 + p.rot)*90*dt;
    p.x += p.vx*dt; p.y += p.vy*dt; p.rot += p.spin*dt;
    ctx.globalAlpha = Math.min(1, (p.life-p.age)*2.5);
    mark(ctx, p.kind, p.x, p.y, p.size, p.color, p.kind === "coin" || p.kind === "block" ? 0 : p.rot);
  }
  ctx.globalAlpha = 1;
  if(parts.length) frame = requestAnimationFrame(step);
  else { frame = 0; sky.width = sky.height = 0; }
}

/* ---------- find what is over ---------- */
const seen = new Map();   /* last ratio per row and day, so only a rise sets things off */
function apply(host, key, ratio){
  host.querySelector(":scope > .surge-art")?.remove();
  host.classList.remove("surged");
  const before = seen.get(key);
  seen.set(key, ratio);
  const t = level(ratio);
  if(!t) return;
  paint(host, t, key);
  if(before !== undefined && ratio > before) burst(host, t);
}
const percent = ratio => `${Math.round(ratio*100)}%`;

function rows(){
  const iso = toISODate(curDate);
  for(const row of document.querySelectorAll("#listRoot .row[data-tid]")){
    const task = state.tasks.find(x=>String(x.id) === row.dataset.tid);
    const rev = task && getRevisionForDate(task, iso);
    if(!rev) continue;
    const counted = !!rev.amount, target = counted ? rev.amount.target : Number(rev.minutes) || 0;
    if(!target) continue;
    const have = counted ? window.DTLPlan.amountOf(iso, task.id) : window.DTLFocus.spentOn(iso, task.id);
    const ratio = have/target;
    row.querySelector(".surge-tag")?.remove();
    if(ratio > 1){
      const tag = el("span", { class:"surge-tag" }, counted ? percent(ratio) : `${have} of ${target} min, ${percent(ratio)}`);
      (row.querySelector(".plan-line") || row.querySelector(".name").parentElement).append(tag);
    }
    apply(row, `${iso}:${task.id}`, ratio);
  }
}
function goals(){
  for(const node of document.querySelectorAll("#goalsCard .goal[data-gid]")){
    const goal = window.DTLGoals.list().find(x=>String(x.id) === node.dataset.gid);
    if(!goal) continue;
    const ratio = window.DTLGoals.progress(goal).value / goal.target;
    node.querySelector(".surge-tag")?.remove();
    if(ratio > 1) node.querySelector(".goal-count").append(el("span", { class:"surge-tag" }, percent(ratio)));
    apply(node, `goal:${goal.id}`, ratio);
  }
}
const refresh = ()=>{ rows(); goals(); };

const baseRender = window.render;
window.render = function(){ const out = baseRender.apply(this, arguments); refresh(); return out; };
window.addEventListener("goalsdrawn", goals);
window.addEventListener("skinchange", ()=>{ parts = []; requestAnimationFrame(refresh); });
document.fonts?.ready.then(refresh);
let wait; window.addEventListener("resize", ()=>{ clearTimeout(wait); wait = setTimeout(refresh, 150); });

return { level, refresh, burst, STYLES };
})();
