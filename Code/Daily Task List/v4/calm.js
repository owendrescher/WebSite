/* The quiet backgrounds (the default), the small repeating patterns, and what lies further
   down the page for the looks whose world carries on as you scroll. Loaded before scenes.js. */
(function(){
"use strict";
const S = window.DTLSkins, mix = S.mix;
const TAU = Math.PI*2;
const rect = (g,x,y,w,h,c)=>{ g.fillStyle = c; g.fillRect(x,y,w,h); };
const disc = (g,x,y,r,c)=>{ g.beginPath(); g.arc(x,y,r,0,TAU); g.fillStyle = c; g.fill(); };
const ring = (g,x,y,r,c,w)=>{ g.beginPath(); g.arc(x,y,r,0,TAU); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const shape = (g,pts,c)=>{ g.beginPath(); pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)); g.closePath(); g.fillStyle = c; g.fill(); };
const lin = (g,y0,y1,stops)=>{ const k = g.createLinearGradient(0,y0,0,y1); stops.forEach(([o,c])=>k.addColorStop(o,c)); return k; };
const glow = (g,x,y,r,c,a)=>{ const k = g.createRadialGradient(x,y,0,x,y,r); k.addColorStop(0,c+a); k.addColorStop(1,c+"00"); rect(g,x-r,y-r,r*2,r*2,k); };
function hill(g,W,H,y0,y1,y2,y3,fill){ g.beginPath(); g.moveTo(0,y0); g.bezierCurveTo(W*.33,y1,W*.66,y2,W,y3); g.lineTo(W,H); g.lineTo(0,H); g.fillStyle = fill; g.fill(); }
function ridge(g,W,bottom,r,base,amp,step,c){ const pts = [[0,bottom]]; for(let x=0;x<=W+step;x+=step) pts.push([x, base+(r()-.5)*amp]); pts.push([W+step,bottom]); shape(g,pts,c); }
function star(g,x,y,r,c){ shape(g,Array.from({length:10},(_,i)=>{ const a = -Math.PI/2+i*Math.PI/5, k = i%2?r*.45:r; return [x+Math.cos(a)*k, y+Math.sin(a)*k]; }),c); }
/* a repeatable 0..1 value for a grid cell, so scrolling never reshuffles the world */
const hash = (i,j)=>{ let h = (i*374761393 + j*668265263) | 0; h = Math.imul(h^(h>>>13), 1274126177); return ((h^(h>>>16))>>>0)/4294967295; };
const noise = (x,y)=>{ const i = Math.floor(x), j = Math.floor(y), fx = x-i, fy = y-j, s = t=>t*t*(3-2*t);
  const a = hash(i,j), b = hash(i+1,j), c = hash(i,j+1), d = hash(i+1,j+1);
  return a+(b-a)*s(fx)+((c+(d-c)*s(fx))-(a+(b-a)*s(fx)))*s(fy); };

/* a Greek key border: one continuous meander, unit s */
function greekKey(g,W,y,s,c){
  g.beginPath(); g.moveTo(0,y+s);
  for(let x=0;x<W+s*1.5;x+=s*1.5){ g.lineTo(x,y); g.lineTo(x+s,y); g.lineTo(x+s,y+s*.7); g.lineTo(x+s*.45,y+s*.7); g.lineTo(x+s*.45,y+s*.35); g.moveTo(x,y+s); g.lineTo(x+s*1.5,y+s); }
  g.strokeStyle = c; g.lineWidth = s*.12; g.stroke();
}

/* ================= quiet backgrounds: a surface with one or two things going on ================= */
const CALM = {
  classic(g,W,H,c){ glow(g,W,0,W*.9,c.accent,"30"); glow(g,0,H,W*.9,c.accent2,"26"); },
  stoic(g,W,H,c,u,r){
    for(let i=0;i<9;i++){ let x = r()*W, y = r()*H; g.beginPath(); g.moveTo(x,y); for(let k=0;k<6;k++){ x += (30+r()*80)*u; y += (r()-.35)*90*u; g.lineTo(x,y); } g.strokeStyle = c.text+"12"; g.lineWidth = (1+r()*2)*u; g.stroke(); }
    greekKey(g,W,H-52*u,30*u,c.accent+"88");
  },
  noir(g,W,H,c,u){
    glow(g,W*.5,0,Math.max(W,H)*.6,c.accent,"1c");
    for(const [m,a] of [[18,"66"],[28,"30"]]){ g.strokeStyle = c.accent+a; g.lineWidth = 1.2*u; g.strokeRect(m*u,m*u,W-m*2*u,H-m*2*u); }
  },
  /* a plastered wall with its picture rail and the foot of the floor */
  gallery(g,W,H,c,u,r){
    for(let i=0;i<W*H/1400;i++){ const x = r()*W, y = r()*H; rect(g,x,y,(1+r()*3)*u,1.2*u, r()>.5 ? "#ffffff38" : c.text+"0c"); }
    rect(g,0,86*u,W,5*u,c.text+"16"); rect(g,0,91*u,W,2*u,"#0000000e");
    rect(g,0,H-34*u,W,34*u,mix("#9a7650",c.bg,.55)); rect(g,0,H-40*u,W,6*u,c.text+"18");
  },

  blueprint(g,W,H,c,u){
    for(let x=0,i=0;x<W;x+=40*u,i++) rect(g,x,0,1,H,c.text+(i%5?"10":"22"));
    for(let y=0,i=0;y<H;y+=40*u,i++) rect(g,0,y,W,1,c.text+(i%5?"10":"22"));
    ring(g,W-110*u,H-110*u,70*u,c.text+"55",1.5*u); ring(g,W-110*u,H-110*u,44*u,c.text+"33",1.2*u);
    rect(g,W-200*u,H-110*u,180*u,1.2*u,c.text+"44"); rect(g,W-110*u,H-200*u,1.2*u,180*u,c.text+"44");
  },
  /* a night sky: a few stars and the faintest light low in the north */
  northern(g,W,H,c,u,r){
    rect(g,0,0,W,H,lin(g,0,H,[[0,c.bg],[.6,mix(c.bg,"#1c3a44",.3)],[1,c.bg]]));
    for(let i=0;i<110;i++) rect(g,r()*W,r()*H,(1+r()*1.4)*u,(1+r()*1.4)*u,c.text+(r()>.85?"66":"2c"));
  },

  paper(g,W,H,c,u,r,o){
    for(let i=0;i<1600*H/1000;i++) rect(g,r()*W,r()*H,2*u,2*u,"rgba(90,70,30,.06)");
    const gap = 54*u;
    if(o.ruling==="ruled"||o.ruling==="grid") for(let y=140*u;y<H;y+=gap) rect(g,0,y,W,1.5*u,c.line+"bb");
    if(o.ruling==="grid") for(let x=gap;x<W;x+=gap) rect(g,x,0,1.5*u,H,c.line+"bb");
    if(o.ruling==="dots") for(let y=gap;y<H;y+=gap) for(let x=gap;x<W;x+=gap) disc(g,x,y,2.2*u,c.line);
    rect(g,40*u,0,2.5*u,H,c.accent+"55");
    for(let y=130*u;y<H;y+=420*u) disc(g,17*u,y,11*u,"#2a262040");
  },
  pixel(g,W,H,c,u,r){
    const p = 9*u;
    for(let i=0;i<55;i++) rect(g,Math.floor(r()*W/p)*p,Math.floor(r()*H*.7/p)*p,p*.7,p*.7,r()>.85?c.accent+"88":c.text+"55");
    for(let x=0;x<W;x+=48*u){ rect(g,x,H-60*u,48*u+1,14*u,c.accent2+"88"); rect(g,x,H-46*u,46*u,46*u,mix(c.accent,c.bg,.75)); }
  },
  terminal(g,W,H,c,u,r,o){
    glow(g,W/2,H*.45,Math.max(W,H)*.6,c.accent2,"24");
    g.save(); g.globalAlpha *= o.scan*.6; for(let y=0;y<H;y+=6*u) rect(g,0,y,W,2*u,"#000000"); g.restore();
  },
  synth(g,W,H,c,u){
    rect(g,0,0,W,H,lin(g,0,H,[[0,c.bg],[.72,mix(c.bg,c.accent,.14)],[1,mix(c.bg,"#000000",.3)]]));
    for(let y=H*.74,k=1;y<H;y+=k*7*u,k++) rect(g,0,y,W,1.5*u,c.accent+"2c");
  },
  phantom(g,W,H,c,u){
    for(let y=0;y<H;y+=28*u) for(let x=(y/(28*u))%2*14*u;x<W;x+=28*u) disc(g,x,y,6*u*Math.max(0,(x/W+y/H)-.9),"#00000044");
  },

  desktop95(g,W,H,c,u){
    const bar = H-52*u; rect(g,0,bar,W,52*u,c.panel); rect(g,0,bar,W,3*u,"#ffffffaa");
    rect(g,10*u,bar+9*u,130*u,36*u,c.panel); g.strokeStyle = "#00000066"; g.lineWidth = 2*u; g.strokeRect(10*u,bar+9*u,130*u,36*u);
    g.fillStyle = c.text; g.font = `${22*u}px Tahoma, sans-serif`; g.textAlign = "left"; g.fillText("⊞ Start",26*u,bar+34*u);
  },
  pocket(g,W,H,c,u){
    for(let x=0;x<W;x+=8*u) rect(g,x,0,1*u,H,c.text+"0d");
    for(let y=0;y<H;y+=8*u) rect(g,0,y,W,1*u,c.text+"0d");
    g.strokeStyle = c.muted+"88"; g.lineWidth = 8*u; g.strokeRect(18*u,18*u,W-36*u,H-36*u);
  },
  aero(g,W,H,c,u,r){
    rect(g,0,0,W,H,lin(g,0,H,[[0,c.bg],[.7,mix(c.bg,"#ffffff",.6)],[1,mix(c.bg,"#ffffff",.7)]]));
    for(let i=0;i<6;i++){ const x = i%2?r()*W*.16:W-r()*W*.16, y = r()*H*.8, s = (8+r()*16)*u; glow(g,x-s*.3,y-s*.3,s*.6,"#ffffff","66"); ring(g,x,y,s,"#ffffff66",1.2*u); }
  },

  channel(g,W,H,c,u){
    for(let y=0;y<H;y+=8*u) rect(g,0,y,W,3*u,"#ffffff77");
    g.beginPath(); g.moveTo(0,H*.9); g.bezierCurveTo(W*.3,H*.87,W*.7,H*.87,W,H*.9); g.strokeStyle = c.accent+"88"; g.lineWidth = 4*u; g.stroke();
  },
  memcard(g,W,H,c,u,r){
    glow(g,W/2,H*.6,Math.max(W,H)*.55,c.accent,"1e");
    for(let i=0;i<4;i++){ const x = r()*W, y = r()*H*.8; glow(g,x,y,(14+r()*22)*u,c.accent,"44"); disc(g,x,y,2*u,"#ffffff88"); }
  },

  vhs(g,W,H,c,u,r,o){
    rect(g,0,0,W,H,lin(g,0,H,[[0,c.bg],[1,mix(c.bg,"#000000",.3)]]));
    g.save(); g.globalAlpha *= o.noise*.7; for(let y=0;y<H;y+=5*u) rect(g,0,y,W,1*u,"#00000066"); for(let i=0;i<110;i++) rect(g,r()*W,H*.93+(r()-.5)*24*u,(8+r()*50)*u,2*u,"#ffffff55"); g.restore();
    g.fillStyle = "#ffffff99"; g.font = `${34*u}px VT323, monospace`; g.textAlign = "left"; g.fillText("▶ PLAY",28*u,H-58*u);
  },
  /* just the wall: earth giving way to stone as you scroll, with the odd fleck of ore, well dimmed */
  blocks(g,W,H,c,u){
    const t = Math.max(8,Math.round(48*u)), dirt = mix("#8a6038",c.bg,.3), stone = mix("#7d8086",c.bg,.14);
    g.save(); g.imageSmoothingEnabled = false;
    for(let j=0;j*t<H;j++) for(let i=0;i*t<W;i++){
      const soil = j < 7 + Math.round(noise(i*.3,2)*3), v = Math.floor(hash(i,j)*4), ore = !soil && hash(i+31,j+17) > .982;
      g.drawImage(tile(soil?dirt:stone, v, soil?"dirt":ore?"ore":"stone", ore ? ["#1c1d22","#e8b896","#ffd23f"][v%3] : undefined), i*t, j*t, t, t);
    }
    rect(g,0,0,W,H,"#1d2733b8");
    g.restore();
  },

  /* woven green cloth with a ruled gilt edge, like the boards of an old book */
  hero(g,W,H,c,u,r){
    for(let y=0;y<H;y+=4*u) rect(g,0,y,W,1*u,"#ffffff0a");
    for(let x=0;x<W;x+=4*u) rect(g,x,0,1*u,H,"#0000000e");
    for(const [m,a,w] of [[16,"70",2.4],[25,"40",1]]){ g.strokeStyle = c.accent+a; g.lineWidth = w*u; g.strokeRect(m*u,m*u,W-m*2*u,H-m*2*u); }
  },

  profile(g,W,H,c,u){
    const t = 190*u; for(let y=0;y<H;y+=t) for(let x=0;x<W;x+=t){ const off = (y/t)%2*t/2; star(g,x+off+40*u,y+44*u,14*u,c.accent+"33"); disc(g,x+off+135*u,y+135*u,4*u,c.accent2+"66"); }
  },
  arcade(g,W,H,c,u,r){
    for(let i=0;i<60;i++) rect(g,r()*W,r()*H,2.5*u,2.5*u,"#ffffff44");
    for(let i=0;i<W;i+=56*u){ disc(g,i+28*u,20*u,6*u,((i/(56*u))%2<1?c.accent:c.accent2)+"99"); disc(g,i+28*u,H-20*u,6*u,((i/(56*u))%2<1?c.accent2:c.accent)+"99"); }
    g.save(); g.globalAlpha *= .4; for(let y=0;y<H;y+=5*u) rect(g,0,y,W,1.5*u,"#ffffff18"); g.restore();
  },
  flip(g,W,H,c,u){
    rect(g,0,0,W,H,lin(g,0,H,[[0,mix(c.bg,"#ffffff",.15)],[1,mix(c.bg,"#000000",.3)]]));
    for(let k=0;k<3;k++){ g.beginPath(); g.moveTo(-40,H*(.3+k*.2)); g.bezierCurveTo(W*.35,H*(.1+k*.2),W*.6,H*(.6+k*.15),W+40,H*(.25+k*.2)); g.strokeStyle = "#ffffff1f"; g.lineWidth = (14+k*8)*u; g.stroke(); }
    rect(g,0,0,W,40*u,"#00000055"); for(let i=0;i<4;i++) rect(g,(92+i*13)*u,(30-i*5)*u,8*u,(5+i*5)*u,"#ffffffaa");
  },
  buddy(g,W,H,c,u){
    rect(g,0,0,W,H,lin(g,0,H,[[0,mix(c.bg,"#ffffff",.2)],[1,mix(c.bg,"#000000",.15)]]));
    for(let y=0;y<H;y+=4*u) rect(g,0,y,W,1*u,"#ffffff10");
  },

  mixtape(g,W,H,c,u){
    for(let y=0,j=0;y<H;y+=58*u,j++){ rect(g,0,y,W,58*u+1,mix(c.bg,"#000000",hash(j,3)*.1)); rect(g,0,y,W,1.5*u,"#00000033"); }
    [c.accent,c.accent2,c.accent].forEach((col,i)=>rect(g,0,H-(150-i*30)*u,W,18*u,col+"99"));
  }
};

/* ================= small repeating motifs ================= */
const MOTIF = { classic:"dot", stoic:"square", noir:"dot", gallery:"ring", blueprint:"cross", northern:"diamond", paper:"cross", pixel:"square", terminal:"dot", synth:"triangle", phantom:"star", desktop95:"square", pocket:"square",
  aero:"bubble", channel:"ring", memcard:"diamond", vhs:"triangle", blocks:"square", hero:"diamond", profile:"star", arcade:"dot", flip:"cross", buddy:"bubble", mixtape:"ring" };
function pattern(g,W,H,c,u,id){
  const t = 74*u, col = (S.contrast(c.bg,"#ffffff") > 3 ? "#ffffff" : "#000000")+"1f", kind = MOTIF[id] || "dot";
  for(let y=0,j=0;y<H+t;y+=t,j++) for(let x=(j%2)*t/2;x<W+t;x+=t){
    const s = 9*u;
    if(kind==="dot") disc(g,x,y,s*.45,col);
    else if(kind==="square") rect(g,x-s/2,y-s/2,s,s,col);
    else if(kind==="diamond") shape(g,[[x,y-s],[x+s,y],[x,y+s],[x-s,y]],col);
    else if(kind==="triangle") shape(g,[[x,y-s],[x+s,y+s*.7],[x-s,y+s*.7]],col);
    else if(kind==="star") star(g,x,y,s*1.2,col);
    else if(kind==="ring" || kind==="bubble"){ ring(g,x,y,s*(kind==="bubble"?1.4:1),col,2*u); if(kind==="bubble") disc(g,x-s*.45,y-s*.45,s*.2,col); }
    else { rect(g,x-s,y-u,s*2,2*u,col); rect(g,x-u,y-s,2*u,s*2,col); }
  }
}

/* 8×8 block textures, built once and stamped, so deep pages stay quick and crisp */
const tiles = new Map();
function tile(base, v, kind, extra){
  const key = base+v+kind+(extra||"");
  let t = tiles.get(key);
  if(t) return t;
  t = document.createElement("canvas"); t.width = t.height = 8;
  const g = t.getContext("2d");
  rect(g,0,0,8,8,base);
  const dot = (x,y,c,w=1,h=1)=>rect(g,x,y,w,h,c);
  for(let y=0;y<8;y++) for(let x=0;x<8;x++){ const n = hash(x+v*31,y+v*17); if(n>.8) dot(x,y,"#ffffff1c"); else if(n<.24) dot(x,y,"#00000026"); }
  if(kind==="grass"){ dot(0,0,"#62ad3f",8,2); for(let x=0;x<8;x++){ if(hash(x,v)>.45) dot(x,2,"#62ad3f",1,1+Math.floor(hash(x,v+3)*2)); if(hash(x,v+7)>.6) dot(x,0,"#8fd45f"); } }
  if(kind==="ore") for(const [x,y] of [[1,1],[4,2],[2,5],[5,5]]){ const dx = Math.floor(hash(x,v)*2); dot(x+dx,y,extra,2,1); dot(x+dx,y+1,extra); dot(x+dx,y,"#ffffff77"); }
  if(kind==="log") for(let x=0;x<8;x+=2) dot(x,0,"#00000040",1,8);
  if(kind==="leaf") for(let y=0;y<8;y++) for(let x=0;x<8;x++){ const n = hash(x*3+v,y*5); if(n>.72) dot(x,y,"#8fd45f66"); else if(n<.2) dot(x,y,"#0b2a0877"); }
  if(kind==="stone"){ dot(0,7,"#00000030",5,1); dot(3,3,"#00000030",5,1); }
  tiles.set(key,t);
  return t;
}

/* ================= worlds: what you find further down =================
   from = the bottom of the first screen's sky, H = the bottom of the page */
const WORLD = {
  blocks(g,W,H,c,u,view,M){
    const t = Math.max(8,Math.round(48*u)), top = view*.66;
    /* the columns the house stands on, with a block of garden either side */
    let house = null;
    if(M && M.R.w > t*6){
      const wide = Math.min(Math.floor(M.R.w/t)-2, 5+Math.min(4,M.level)), floors = 1+(M.level>=3)+(M.level>=6);
      const from = Math.round((M.R.cx-wide*t/2)/t);
      house = { from, wide, floors };
    }
    g.save(); g.imageSmoothingEnabled = false;
    const put = (x,y,base,kind,v,extra)=>g.drawImage(tile(base,v,kind,extra),x,y,t,t);
    rect(g,0,0,W,top+t*4,lin(g,0,top,[[0,mix(c.bg,"#4f8fe8",.62)],[1,mix(c.bg,"#c4e2ff",.6)]]));
    const sx = Math.round(W*.83), sy = view*.08; glow(g,sx+t,sy+t,t*4,"#fff3a0","77"); rect(g,sx,sy,t*2,t*2,"#fff6b0"); rect(g,sx+t*.25,sy+t*.25,t*1.5,t*1.5,"#fffbe0");
    for(const [cx,cy] of [[.05,.1],[.3,.22],[.58,.07],[.9,.3],[.12,.36]]){ const x = Math.round(W*cx), y = Math.round(view*cy), q = t/2;
      for(const [dx,dy,w] of [[2,0,4],[0,1,10],[1,2,7]]) { rect(g,x+dx*q,y+dy*q,w*q,q,"#ffffffdd"); }
      rect(g,x+q,y+3*q,7*q,q*.3,"#c9dcf2cc"); }
    const depth = Math.max(1, H-top);
    const surface = i => house && i>=house.from-1 && i<=house.from+house.wide ? 0 : Math.round(noise(i*.18,5)*4)-2;
    const dirt = mix("#8a6038",c.bg,.3), stone = mix("#7d8086",c.bg,.14);
    const cols = Math.ceil(W/t);
    const rowTop = (i,j)=> Math.round(top+surface(i)*t)+j*t;
    const bedrock = (i,j)=> rowTop(i,j) >= H-t*1.6;
    const cave = (i,j)=> i>=0 && i<cols && j>5 && !bedrock(i,j) && rowTop(i,j) < H && noise(i*.23+11, j*.3) > .66;
    /* what is air is worked out by height on the page, so neighbouring columns line up */
    const airAt = (i,y)=> i>=0 && i<cols && cave(i, Math.floor((y-Math.round(top+surface(i)*t))/t));
    const lava = new Set();
    /* lava behaves like a liquid: it only rests in a run of air walled at both ends and floored all along */
    for(let y=Math.round(top)-2*t; y<H; y+=t){
      for(let i=0;i<cols;i++){
        if(!airAt(i,y) || airAt(i-1,y)) continue;
        let end = i; while(airAt(end+1,y)) end++;
        let floored = true; for(let k=i;k<=end;k++) if(airAt(k,y+t)) floored = false;
        if(floored && (y-top)/depth > .6 && hash(i, Math.round(y/t))>.3) for(let k=i;k<=end;k++) lava.add(k+":"+y);
        i = end;
      }
    }
    for(let i=0;i<cols;i++){
      const x = i*t, s = surface(i);
      for(let j=0, y=Math.round(top+s*t); y<H; j++, y+=t){
        const d = (y-top)/depth, soil = j<4, v = Math.floor(hash(i,j)*4), air = cave(i,j);
        const ore = hash(i+31,j+17), deep = d>.55 && !soil;
        if(bedrock(i,j)){ put(x,y,"#3b3b41","stone",v); for(let k=0;k<7;k++){ const q = t/8; rect(g,x+Math.floor(hash(i+k,j)*7)*q,y+Math.floor(hash(i,j+k)*7)*q,q*2,q,k%2?"#141317":"#6a6a72"); } continue; }
        if(j===0) put(x,y,dirt,"grass",v);
        else if(soil) put(x,y,dirt,"dirt",v);
        else if(!air && j>6 && ore>.955){ put(x,y,stone,"ore",v, d<.3 ? "#1c1d22" : d<.5 ? "#e8b896" : d<.72 ? "#ffd23f" : ore>.985 ? "#4fece4" : "#e0453a"); }
        else put(x,y,stone,"stone",v);
        if(deep) rect(g,x,y,t,t,"rgba(12,12,18,"+Math.min(.62,(d-.55)*1.6).toFixed(2)+")");
        if(!air) continue;
        rect(g,x,y,t,t,"rgba(3,4,8,.74)");
        if(!airAt(i,y-t)) rect(g,x,y,t,t*.14,"#00000066");
        const q = t/8;
        if(lava.has(i+":"+y)){
          /* one level surface across the whole pool */
          rect(g,x,y+q*2,t,q*6,"#d9520f");
          for(let k=0;k<5;k++) rect(g,x+Math.floor(hash(i+k,j)*7)*q,y+q*(3+Math.floor(hash(i,j+k)*4)),q*2,q,k%3?"#ffa02c":"#ffc23c");
          rect(g,x,y+q*2,t,q*.8,"#ffd86a");
          glow(g,x+t/2,y+t*.3,t*1.3,"#ff7a2a","3a");
        } else if(!airAt(i,y+t) && hash(i,j+99)>.84){
          glow(g,x+t/2,y+t*.45,t*1.8,"#ffb347","66"); rect(g,x+q*3.5,y+q*4,q,q*4,"#8a6038"); rect(g,x+q*3,y+q*2.5,q*2,q*1.5,"#ffd36a"); rect(g,x+q*3.5,y+q*2,q,q,"#fff3c0");
        }
      }
    }
    const flowers = ["#ff5a6e","#ffd23f","#ffffff","#b48cff"];
    for(let i=0;i*t<W;i++){ const x = i*t, y = Math.round(top+surface(i)*t), q = t/8; if(i%9===2) continue; if(hash(i,41)>.62){ const k = 2+Math.floor(hash(i,42)*4); rect(g,x+k*q,y-q*3,q,q*3,"#3f7f2c"); rect(g,x+(k-.5)*q,y-q*4.5,q*2,q*2,flowers[i%4]); } else if(hash(i,43)>.5) for(const k of [1,3,6]) rect(g,x+k*q,y-q*(1+hash(i,k)*2),q,q*(1+hash(i,k)*2),"#62ad3f"); }
    for(let i=2;i*t<W;i+=9){ if(house && i>=house.from-3 && i<=house.from+house.wide+2) continue; const x = i*t, y = Math.round(top+surface(i)*t), v = i%4;
      for(let k=1;k<=4;k++) put(x,y-k*t,"#6b4a2f","log",v);
      for(const [dy,from,to] of [[7,-1,1],[6,-2,2],[5,-2,2],[4,-1,1]]) for(let dx=from;dx<=to;dx++){ if(dy===4&&dx===0) continue; if(Math.abs(dx)===2 && hash(i+dx,dy)>.7) continue; put(x+dx*t,y-dy*t,"#3f7f2c","leaf",Math.abs(dx+dy)%4); } }
    if(house){
      const { from, wide, floors } = house, x0 = from*t, ground = Math.round(top), q = t/8;
      const plank = "#a9793f", log = "#6b4a2f", cobble = "#7d8086", roof = "#8c3b2e";
      for(let f=0;f<floors;f++) for(let j=1;j<=3;j++) for(let i=0;i<wide;i++){
        const x = x0+i*t, y = ground-(f*3+j)*t, edge = i===0 || i===wide-1;
        put(x,y, edge ? log : f===0&&j===1 ? cobble : plank, edge ? "log" : f===0&&j===1 ? "stone" : "dirt", (i+j)%4);
        if(!edge && j===2 && i%2===1 && !(f===0 && i===Math.floor(wide/2))){ rect(g,x+q,y+q,q*6,q*6,"#bfe6ff"); rect(g,x+q*3.6,y+q,q*.8,q*6,log); rect(g,x+q,y+q*3.6,q*6,q*.8,log); }
      }
      const dx = x0+Math.floor(wide/2)*t;
      rect(g,dx,ground-2*t,t,2*t,"#4a2f1c"); rect(g,dx+q,ground-2*t+q,q*6,t*2-q,"#7a5230"); rect(g,dx+q*5.4,ground-t,q,q,"#ffd23f");
      rect(g,dx-q*2.4,ground-t*1.6,q,q*4,"#8a6038"); rect(g,dx-q*2.9,ground-t*1.6-q*1.6,q*2,q*1.8,"#ffd36a"); glow(g,dx-q*2,ground-t*1.7,t,"#ffb347","55");
      /* a stepped roof that closes at the ridge, one block of overhang each side */
      const eaves = ground-(floors*3+1)*t;
      for(let k=0;(wide+2)-k*2>0;k++) for(let i=k;i<wide+2-k;i++) put(x0+(i-1)*t, eaves-k*t, roof, "stone", (i+k)%4);
    }
    g.restore();
    return "#141317";
  },
  /* under the level: a brick cave with gems, torches and the odd slime */
  pixel(g,W,H,c,u,view){
    const t = Math.max(8,Math.round(48*u)), p = t/8, top = view;
    const brick = mix(c.accent,c.bg,.8), lit = mix(brick,"#ffffff",.1), low = mix(brick,"#000000",.4), hole = mix(c.bg,"#000000",.55);
    const art = (rows,x,y,q,pal)=>rows.forEach((row,j)=>[...row].forEach((ch,i)=>{ if(pal[ch]) rect(g,Math.round(x+i*q),Math.round(y+j*q),Math.ceil(q),Math.ceil(q),pal[ch]); }));
    const open = (i,j)=> j>1 && noise(i*.2+3,j*.34) > .62;
    for(let y=top,j=0;y<H;y+=t,j++) for(let x=0,i=0;x<W;x+=t,i++){
      if(!open(i,j)){
        rect(g,x,y,t+1,t+1,brick);
        for(let k=0;k<2;k++){ const by = y+k*t/2, bx = x+((j*2+k)%2)*t/2; rect(g,x,by,t+1,p*.8,lit); rect(g,x,by+t/2-p,t+1,p,low); rect(g,bx,by,p,t/2,low); }
        continue;
      }
      rect(g,x,y,t+1,t+1,hole);
      if(!open(i,j-1)) rect(g,x,y,t+1,p*2,"#00000066");
      if(!open(i,j+1)){ const k = hash(i,j);
        if(k>.86) art(["...aa...","..abbc..",".abbbbc.",".abbbbc.","..abbc..","...cc..."],x+p,y+t-6*p,p*.85,{a:"#ffffff",b:hash(i,j+3)>.5?c.accent:"#4fece4",c:"#2a6a80"});
        else if(k>.76) art(["..gggg..",".gggggg.","gwkggwkg","gggggggg","gggggggg"],x,y+t-5*p,p,{g:c.accent2,w:"#ffffff",k:"#101018"});
        else if(k<.1){ glow(g,x+t/2,y+t*.4,t*1.7,"#ffb347","55"); rect(g,x+p*3.5,y+t-p*4,p,p*4,"#8a6038"); art([".y.","yyy","oyo"],x+p*2.75,y+t-p*6.5,p*.85,{y:"#ffe27a",o:"#ff8a2a"}); }
      }
    }
    return brick;
  },
  /* under the meadow: strata of earth, tapering roots, crystal pockets and old stonework */
  hero(g,W,H,c,u,view){
    const span = Math.max(1,H-view);
    rect(g,0,view-1,W,span+1,lin(g,view,H,[[0,c.bg2],[.2,mix(c.bg2,"#5a3c22",.7)],[.55,"#2a2028"],[1,"#141217"]]));
    for(let k=1;k<7;k++){ const y = view+span*(k/7); g.beginPath(); g.moveTo(0,H); for(let x=0;x<=W+60*u;x+=60*u) g.lineTo(x,y+(noise(x/(190*u),k*3)-.5)*70*u); g.lineTo(W,H); g.fillStyle = k%2 ? "#00000024" : "#ffffff08"; g.fill(); }
    for(let i=0;i<span*W/(u*u*52000);i++){ const x = hash(i,11)*W, y = view+50*u+hash(i,12)*(span-60*u), rx = (5+hash(i,13)*16)*u; g.beginPath(); g.ellipse(x,y,rx,rx*.68,hash(i,14),0,TAU); g.fillStyle = "#00000040"; g.fill(); g.beginPath(); g.ellipse(x-rx*.18,y-rx*.2,rx*.6,rx*.34,hash(i,14),0,TAU); g.fillStyle = "#ffffff14"; g.fill(); }
    g.beginPath(); g.moveTo(0,view-12*u); for(let x=0;x<=W+40*u;x+=40*u) g.lineTo(x,view-10*u+(noise(x/(80*u),2)-.5)*12*u); for(let x=W+40*u;x>=-40*u;x-=40*u) g.lineTo(x,view+10*u+noise(x/(70*u),5)*12*u); g.closePath(); g.fillStyle = mix(c.bg,"#4f7f38",.7); g.fill();
    for(let x=0,i=0;x<W;x+=11*u,i++){ const h = (6+hash(i,51)*12)*u; shape(g,[[x,view-6*u],[x+4*u,view-10*u-h],[x+8*u,view-6*u]],mix(c.bg,"#4f7f38",.7)); }
    const root = (x,y,dx,len,w,seed)=>{ let px = x, py = y; for(let k=0;k<9;k++){ const nx = px+(dx+(hash(seed,k)-.5)*1.5)*len/9, ny = py+len/9; g.beginPath(); g.moveTo(px,py); g.lineTo(nx,ny); g.strokeStyle = "#8a6038"; g.lineWidth = Math.max(1,w*(1-k/10)); g.lineCap = "round"; g.stroke(); if(k===3 && w>5*u) root(nx,ny,dx>0?-.7:.7,len*.45,w*.5,seed+50); px = nx; py = ny; } };
    for(let i=0;i*170*u<W;i++) root(i*170*u+hash(i,1)*100*u,view-2,(hash(i,2)-.5)*.8,(130+hash(i,3)*220)*u,(7+hash(i,4)*7)*u,i);
    for(let i=0,y=view+360*u;y<H-90*u;i++,y+=250*u){
      const x = i%2 ? W-(60+hash(i,4)*190)*u : (60+hash(i,4)*190)*u, col = [c.accent,c.accent2,"#4fd18b","#69b7ff"][i%4];
      g.beginPath(); g.ellipse(x,y+6*u,88*u,56*u,0,0,TAU); g.fillStyle = "#00000066"; g.fill(); glow(g,x,y,120*u,col.slice(0,7),"38");
      for(const [dx,h,w,lean] of [[-34,44,13,-.35],[30,50,14,.32],[-8,78,19,-.05],[10,56,13,.16]]){ const bx = x+dx*u, by = y+36*u, tx = bx+lean*h*u, ty = by-h*u;
        shape(g,[[bx-w*u/2,by],[bx-w*u/2+lean*h*u*.75,by-h*u*.74],[tx,ty],[bx,by-h*u*.1]],col); shape(g,[[bx,by-h*u*.1],[tx,ty],[bx+w*u/2+lean*h*u*.75,by-h*u*.74],[bx+w*u/2,by]],mix(col.slice(0,7),"#000000",.35));
        g.beginPath(); g.moveTo(bx-w*u*.3,by-h*u*.12); g.lineTo(tx-w*u*.05,ty+h*u*.12); g.strokeStyle = "#ffffffaa"; g.lineWidth = 1.6*u; g.stroke(); }
      rect(g,x-62*u,y+34*u,124*u,12*u,"#3a2c24");
    }
    const bw = 86*u, bh = 40*u;
    for(let y=H-bh*5,j=0;y<H;y+=bh,j++) for(let x=(j%2)*bw/2-bw/2;x<W;x+=bw){ if(j<2 && hash(Math.round(x),j)>.4+j*.25) continue; g.beginPath(); g.roundRect(x+2*u,y+2*u,bw-4*u,bh-4*u,6*u); g.fillStyle = "#2b2730"; g.fill(); rect(g,x+6*u,y+5*u,bw-12*u,3*u,"#ffffff14"); }
    return "#141217";
  },
  /* under the snow: layered ice, icicles, and crystal ledges glowing in the dark */
  northern(g,W,H,c,u,view){
    const span = Math.max(1,H-view), deep = mix(c.bg,"#000000",.5), end = mix(deep,"#0b1a24",.55);
    rect(g,0,view-2,W,span+2,lin(g,view,H,[[0,mix(c.bg,"#1b3148",.55)],[.3,deep],[1,end]]));
    for(let k=0;k<6;k++){ const y = view+40*u+span*(k/6); g.beginPath(); g.moveTo(0,y); for(let x=0;x<=W+40*u;x+=40*u) g.lineTo(x,y+(noise(x/(150*u),k*7)-.5)*60*u); g.strokeStyle = "#9fd8ff1c"; g.lineWidth = 2*u; g.stroke(); for(let x=W;x>=-40*u;x-=40*u) g.lineTo(x,y+70*u+(noise(x/(120*u),k*9)-.5)*50*u); g.closePath(); g.fillStyle = "#9fd8ff08"; g.fill(); }
    /* the icicles hang from a lip of packed snow */
    g.beginPath(); g.moveTo(0,view-22*u); for(let x=0;x<=W+50*u;x+=50*u) g.lineTo(x,view-18*u+(noise(x/(90*u),3)-.5)*16*u); for(let x=W+50*u;x>=-50*u;x-=50*u) g.lineTo(x,view+6*u+noise(x/(60*u),9)*10*u); g.closePath(); g.fillStyle = mix(c.bg,"#dfeaff",.62); g.fill();
    for(let x=0,i=0;x<W;x+=(18+hash(i,21)*26)*u,i++){ const h = (18+hash(i,22)**3*150)*u, w = (8+hash(i,23)*14)*u; shape(g,[[x,view-2],[x+w,view-2],[x+w*.52,view+h]],"#cfeaff30"); shape(g,[[x+w*.2,view-2],[x+w*.45,view-2],[x+w*.5,view+h*.75]],"#ffffff40"); }
    for(let i=0,y=view+420*u;y<H-70*u;i++,y+=300*u){
      const left = i%2===0, x = left ? (40+hash(i,6)*150)*u : W-(40+hash(i,6)*150)*u;
      glow(g,x,y,150*u,"#5ac8e8","2c");
      const edge = left ? 0 : W, reach = x+(left?110:-110)*u;
      shape(g,[[edge,y+22*u],[reach,y+24*u],[reach+(left?-34:34)*u,y+52*u],[edge,y+78*u]],mix(c.bg,"#000000",.62));
      g.beginPath(); g.moveTo(edge,y+22*u); g.lineTo(reach,y+24*u); g.strokeStyle = "#cfeaff88"; g.lineWidth = 4*u; g.lineCap = "round"; g.stroke();
      for(const [dx,h,w,lean] of [[-38,46,16,-.42],[34,54,17,.4],[-10,96,24,-.08],[15,66,17,.18]]){ const bx = x+dx*u, by = y+24*u, tx = bx+lean*h*u, ty = by-h*u, sh = w*u/2;
        shape(g,[[bx-sh,by],[bx-sh+lean*h*u*.78,by-h*u*.77],[tx,ty],[bx,by-h*u*.08]],"#a8e6f8cc"); shape(g,[[bx,by-h*u*.08],[tx,ty],[bx+sh+lean*h*u*.78,by-h*u*.77],[bx+sh,by]],"#4f9ab8cc");
        g.beginPath(); g.moveTo(bx-sh*.55,by-h*u*.1); g.lineTo(tx-sh*.1,ty+h*u*.14); g.strokeStyle = "#ffffffcc"; g.lineWidth = 1.6*u; g.stroke(); }
    }
    for(let i=0;i<span*W/(u*u*26000);i++) disc(g,hash(i,31)*W,view+hash(i,32)*span,(.7+hash(i,33)*1.8)*u,"#ffffff38");
    return end;
  },
  /* under the meadow: open water with light shafts, fish, bubbles and a reef */
  aero(g,W,H,c,u,view){
    const span = Math.max(1,H-view), sea = mix(c.bg,"#0a5a94",.5), floor = mix(c.bg,"#032346",.8);
    rect(g,0,view,W,span,lin(g,view,H,[[0,c.accent2],[Math.min(.1,90*u/span),mix(c.accent2,"#2fc4d8",.8)],[.35,sea],[1,floor]]));
    for(let i=0;i<7;i++){ const x = (i+hash(i,1)*.6)*W/6, len = Math.min(span*.6,(420+hash(i,2)*320)*u), k = g.createLinearGradient(0,view,0,view+len); k.addColorStop(0,"#ffffff2c"); k.addColorStop(1,"#ffffff00"); g.beginPath(); g.moveTo(x,view+30*u); g.lineTo(x+50*u,view+30*u); g.lineTo(x+200*u,view+len); g.lineTo(x+40*u,view+len); g.fillStyle = k; g.fill(); }
    const shore = (dy,amp,col)=>{ g.beginPath(); g.moveTo(0,view+dy); for(let x=0;x<=W+30*u;x+=30*u) g.lineTo(x,view+dy+Math.sin(x/(70*u))*amp); g.lineTo(W+30*u,view+dy+34*u); for(let x=W+30*u;x>=-30*u;x-=30*u) g.lineTo(x,view+dy+34*u+Math.sin(x/(95*u)+2)*amp); g.closePath(); g.fillStyle = col; g.fill(); };
    shore(-34*u,6*u,"#e8d49c");
    shore(-2*u,9*u,mix(c.accent2,"#2fc4d8",.6));
    g.beginPath(); for(let x=0;x<=W+10*u;x+=10*u){ const y = view-2*u+Math.sin(x/(70*u))*9*u; x ? g.lineTo(x,y) : g.moveTo(x,y); } g.strokeStyle = "#ffffff"; g.lineWidth = 7*u; g.lineCap = "round"; g.stroke();
    for(let x=0,i=0;x<W;x+=26*u,i++) disc(g,x+hash(i,61)*14*u,view+Math.sin(x/(70*u))*9*u+(3+hash(i,62)*10)*u,(2+hash(i,63)*4)*u,"#ffffffcc");
    const fish = (x,y,s,dir,col)=>{ g.save(); g.translate(x,y); g.scale(dir,1);
      shape(g,[[-s*.8,0],[-s*1.5,-s*.55],[-s*1.3,0],[-s*1.5,s*.55]],col); shape(g,[[-s*.2,-s*.45],[s*.25,-s*.85],[s*.4,-s*.45]],col);
      g.beginPath(); g.ellipse(0,0,s,s*.58,0,0,TAU); g.fillStyle = col; g.fill(); g.beginPath(); g.ellipse(s*.05,s*.18,s*.72,s*.28,0,0,TAU); g.fillStyle = "#ffffff55"; g.fill();
      disc(g,s*.55,-s*.12,s*.15,"#ffffff"); disc(g,s*.58,-s*.12,s*.08,"#052030"); g.restore(); };
    for(let i=0,y=view+240*u;y<H-200*u;i++,y+=150*u){ const left = i%2===0, x = left ? (40+hash(i,2)*180)*u : W-(40+hash(i,2)*180)*u, col = ["#ffb03a","#ffe04a","#ff7aa8","#7ee8d0"][i%4];
      fish(x,y,(17+hash(i,3)*13)*u,left?1:-1,col); if(i%3===0) for(const [dx,dy] of [[-52,28],[-44,-26]]) fish(x+(left?dx:-dx)*u,y+dy*u,10*u,left?1:-1,col);
      for(let k=0;k<3;k++){ const bx = x+(left?70:-70)*u+hash(i,k+4)*30*u, by = y+40*u-k*30*u, s = (5+k*2)*u; ring(g,bx,by,s,"#ffffff88",1.4*u); disc(g,bx-s*.35,by-s*.35,s*.2,"#ffffffcc"); } }
    hill(g,W,H,H-60*u,H-105*u,H-20*u,H-80*u,"#d9c58c"); hill(g,W,H,H-26*u,H-60*u,H-5*u,H-35*u,"#c3ac72");
    for(let x=14*u,i=0;x<W;x+=(40+hash(i,7)*46)*u,i++){ const h = (50+hash(i,8)*150)*u, base = H-24*u;
      if(i%4===3){ const col = ["#ff6f7d","#ff9a4a","#b47ae0"][i%3]; for(const [dx,k] of [[-22,.34],[0,.5],[22,.3]]){ g.beginPath(); g.moveTo(x,base); g.quadraticCurveTo(x+dx*u*.4,base-h*k*.5,x+dx*u,base-h*k); g.strokeStyle = col; g.lineWidth = 9*u; g.lineCap = "round"; g.stroke(); disc(g,x+dx*u,base-h*k,7*u,col); } continue; }
      const sway = (hash(i,9)-.5)*40*u; g.beginPath(); g.moveTo(x,base); g.bezierCurveTo(x+sway,base-h*.35,x-sway,base-h*.7,x+sway*.5,base-h); g.strokeStyle = "#2f9e6a"; g.lineWidth = 5*u; g.lineCap = "round"; g.stroke();
      for(let k=1;k<6;k++){ const f = k/6, lx = x+Math.sin(f*6)*sway*.4, ly = base-h*f, d = k%2?1:-1; g.beginPath(); g.ellipse(lx+d*11*u,ly,13*u,4.4*u,d*-.6,0,TAU); g.fillStyle = k%2?"#3fbf7a":"#2f9e6a"; g.fill(); } }
    return floor;
  }
};

/* looks whose background travels with the page; the plain ones just keep tiling */
const SCROLLS = ["blocks","pixel","hero","northern","aero","pocket","paper","profile","mixtape"];
window.DTLCalm = { CALM, WORLD, SCROLLS, pattern };
})();
