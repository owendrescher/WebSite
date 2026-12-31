/* The scenery behind each look. One painter per look, used for the page and for every slide,
   so it has to work at any shape. u = one thousandth of the short side. */
(function(){
"use strict";
const S = window.DTLSkins, mix = S.mix;
const TAU = Math.PI*2;

/* ---------- brushes ---------- */
const rect = (g,x,y,w,h,c)=>{ g.fillStyle = c; g.fillRect(x,y,w,h); };
const disc = (g,x,y,r,c)=>{ g.beginPath(); g.arc(x,y,r,0,TAU); g.fillStyle = c; g.fill(); };
const ring = (g,x,y,r,c,w)=>{ g.beginPath(); g.arc(x,y,r,0,TAU); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const shape = (g,pts,c)=>{ g.beginPath(); pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)); g.closePath(); g.fillStyle = c; g.fill(); };
const line = (g,pts,c,w)=>{ g.beginPath(); pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const rrect = (g,x,y,w,h,r,c,edge,lw)=>{ g.beginPath(); g.roundRect(x,y,w,h,r); if(c){ g.fillStyle = c; g.fill(); } if(edge){ g.strokeStyle = edge; g.lineWidth = lw; g.stroke(); } };
const lin = (g,x0,y0,x1,y1,stops)=>{ const k = g.createLinearGradient(x0,y0,x1,y1); stops.forEach(([o,c])=>k.addColorStop(o,c)); return k; };
const glow = (g,x,y,r,c,a="88")=>{ const k = g.createRadialGradient(x,y,0,x,y,r); k.addColorStop(0,c+a); k.addColorStop(1,c+"00"); rect(g,x-r,y-r,r*2,r*2,k); };
const text = (g,t,x,y,size,c,font="sans-serif",align="left")=>{ g.fillStyle = c; g.font = `${size}px ${font}`; g.textAlign = align; g.fillText(t,x,y); };
/* a ridge of hills or mountains */
function ridge(g,W,H,r,base,amp,step,c){ const pts = [[0,H]]; for(let x=0;x<=W+step;x+=step) pts.push([x, base + (r()-.5)*amp]); pts.push([W+step,H]); shape(g,pts,c); return pts; }
function hill(g,W,H,y0,y1,y2,y3,fill){ g.beginPath(); g.moveTo(0,y0); g.bezierCurveTo(W*.33,y1,W*.66,y2,W,y3); g.lineTo(W,H); g.lineTo(0,H); g.fillStyle = fill; g.fill(); }
function cloud(g,x,y,s,c){ for(const [dx,dy,k] of [[0,0,1],[s*.9,s*.15,.8],[-s*.9,s*.2,.7],[s*.35,-s*.45,.75],[-s*.3,-s*.3,.65]]) disc(g,x+dx,y+dy,s*k*.75,c); }
const dots = (g,W,H,r,n,size,c)=>{ for(let i=0;i<n;i++) rect(g,r()*W,r()*H,size*(.4+r()),size*(.4+r()),c); };
function starShape(g,x,y,r,c){ shape(g,Array.from({length:10},(_,i)=>{ const a = -Math.PI/2+i*Math.PI/5, k = i%2?r*.45:r; return [x+Math.cos(a)*k, y+Math.sin(a)*k]; }),c); }
const sprite = (g,rows,x,y,p,c)=>rows.forEach((row,j)=>[...row].forEach((ch,i)=>{ if(ch==="#") rect(g,x+i*p,y+j*p,p+.5,p+.5,c); }));
const INVADER = ["..#.....#..","...#...#...","..#######..",".##.###.##.","###########","#.#######.#","#.#.....#.#","...##.##..."];
const HEART = [".##.##.","#######","#######",".#####.","..###..","...#..."];
/* a tiny operating-system window */
function win(g,x,y,w,h,u,title,bar,body,rows){
  rect(g,x+8*u,y+8*u,w,h,"#00000040"); rrect(g,x,y,w,h,8*u,body,bar,4*u);
  rect(g,x,y,w,34*u,bar); text(g,title,x+12*u,y+24*u,20*u,S.readable(bar),"Tahoma, sans-serif"); text(g,"– □ ×",x+w-10*u,y+24*u,20*u,S.readable(bar),"Tahoma, sans-serif","right");
  rows.forEach(([who,say],i)=>{ const ry = y+66*u+i*30*u; if(ry > y+h-14*u) return; if(who) text(g,who+":",x+14*u,ry,19*u,"#b02020","Tahoma, sans-serif"); text(g,say,x+(who?14+who.length*11+14:40)*u,ry,19*u,"#222","Tahoma, sans-serif"); });
}

/* ---------- shared finishing tools ---------- */
/* a pixel sprite in several colours: each character is looked up in pal; edges are snapped so no seams show */
function art(g,rows,x,y,p,pal){
  rows.forEach((row,j)=>{ for(let i=0;i<row.length;i++){ const col = pal[row[i]]; if(!col) continue;
    const x0 = Math.round(x+i*p), y0 = Math.round(y+j*p); g.fillStyle = col; g.fillRect(x0,y0,Math.round(x+(i+1)*p)-x0,Math.round(y+(j+1)*p)-y0); } });
}
const curve = (g,pts,c,w,cap="round")=>{ g.save(); g.lineCap = cap; g.lineJoin = "round"; line(g,pts,c,w); g.restore(); };
/* a soft cloud built from fading puffs */
function puff(g,x,y,s,a=1){
  g.save(); g.globalAlpha *= a;
  for(const [dx,dy,k] of [[0,0,1],[.95,.18,.72],[-.95,.2,.68],[.45,-.38,.74],[-.42,-.28,.7],[1.65,.34,.44],[-1.6,.36,.4]]){
    const cx = x+dx*s, cy = y+dy*s, r = k*s, k2 = g.createRadialGradient(cx-r*.2,cy-r*.35,r*.15,cx,cy,r);
    k2.addColorStop(0,"#ffffff"); k2.addColorStop(.72,"#ffffffee"); k2.addColorStop(1,"#ffffff00"); disc(g,cx,cy,r,k2);
  }
  g.restore();
}
function pine(g,x,y,h,dark,lit){
  const w = h*.46;
  rect(g,x-h*.025,y-h*.12,h*.05,h*.14,dark);
  for(let k=0;k<4;k++){ const top = y-h+k*h*.19, bot = top+h*.34, half = w*(.34+k*.22)/1.0;
    shape(g,[[x,top],[x+half*.9,bot],[x+half*.35,bot-h*.05],[x,bot+h*.02],[x-half*.35,bot-h*.05],[x-half*.9,bot]],dark);
    if(lit) shape(g,[[x,top],[x,bot-h*.02],[x-half*.35,bot-h*.05],[x-half*.9,bot]],lit); }
}
/* a mountain range with broken ridgelines; snow lies on the high ground, shade falls on the right faces */
function massif(g,W,H,r,u,{ base, amp, span, col, shade="#00000030", snow }){
  const tops = [];
  for(let x=-span*u*r();x<W+span*u;x+=span*u*(.55+r()*.95)) tops.push([x, H*base-H*amp*(.35+r()*r()*.75)]);
  let line_ = [[-span*u,H*base]];
  tops.forEach((p,i)=>{ const next = tops[i+1]; line_.push(p); if(next) line_.push([p[0]+(next[0]-p[0])*(.35+r()*.3), Math.min(H*base, Math.max(p[1],next[1])+H*amp*(.15+r()*.3))]); });
  line_.push([W+span*u,H*base]);
  for(let pass=0;pass<4;pass++){ const out = [line_[0]]; for(let i=1;i<line_.length;i++){ const [ax,ay] = line_[i-1], [bx,by] = line_[i], len = Math.hypot(bx-ax,by-ay); out.push([(ax+bx)/2+(r()-.5)*len*.08, (ay+by)/2+(r()-.5)*len*.2], [bx,by]); } line_ = out; }
  const pts = [[-span*u,H], ...line_, [W+span*u,H]];
  shape(g,pts,col);
  g.save(); g.beginPath(); pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)); g.closePath(); g.clip();
  for(const [x,y] of tops){
    const spur = [[x,y]]; for(let k=1;k<=6;k++) spur.push([x+(r()-.35)*26*u+k*6*u, y+k*H*amp*.14]);
    shape(g,[...spur,[x+span*u*.8,y+H*amp*.9],[x+span*u*.6,y]],shade);
    if(snow){ const deep = H*amp*(.16+r()*.14), cap = [[x-span*u*.5,y-30*u],[x+span*u*.5,y-30*u]];
      for(let k=10;k>=0;k--){ const sx = x-span*u*.5+span*u*k/10; cap.push([sx, y+deep*(.55+r()*.75)+Math.abs(sx-x)*.12]); }
      shape(g,cap,snow);
      for(let k=0;k<4;k++){ const sx = x+(r()-.5)*70*u, sy = y+deep*(.9+r()*.5); curve(g,[[sx,sy],[sx+(r()-.3)*14*u,sy+deep*(.3+r()*.5)]],snow,(2+r()*3)*u); }
      shape(g,[...spur.slice(0,3),[x+span*u*.4,y+deep],[x+span*u*.3,y]],"#1b2a4433"); }
  }
  g.restore();
}
/* a filled ribbon along a curve that widens as it comes forward */
function ribbon(g,p0,p1,p2,p3,w0,w1,fill){
  const at = (t,i)=>{ const m = 1-t; return m*m*m*p0[i]+3*m*m*t*p1[i]+3*m*t*t*p2[i]+t*t*t*p3[i]; };
  const L = [], R = [];
  for(let n=0;n<=48;n++){ const t = n/48, x = at(t,0), y = at(t,1), dx = at(Math.min(1,t+.01),0)-at(Math.max(0,t-.01),0), dy = at(Math.min(1,t+.01),1)-at(Math.max(0,t-.01),1), len = Math.hypot(dx,dy)||1, w = (w0+(w1-w0)*t*t)/2;
    L.push([x-dy/len*w, y+dx/len*w]); R.push([x+dy/len*w, y-dx/len*w]); }
  shape(g,[...L,...R.reverse()],fill);
}
/* raised 3D edges, as old interfaces drew them */
function bevel(g,x,y,w,h,u,face,pressed){
  const b = Math.max(1,3*u), hi = pressed ? "#404040" : "#ffffff", lo = pressed ? "#ffffff" : "#303030";
  rect(g,x,y,w,h,face); rect(g,x,y,w,b,hi); rect(g,x,y,b,h,hi); rect(g,x,y+h-b,w,b,lo); rect(g,x+w-b,y,b,h,lo);
}

function greekKey(g,W,y,s,c){
  g.beginPath();
  for(let x=0;x<W+s*1.5;x+=s*1.5){ g.moveTo(x,y+s); g.lineTo(x,y); g.lineTo(x+s,y); g.lineTo(x+s,y+s*.7); g.lineTo(x+s*.45,y+s*.7); g.lineTo(x+s*.45,y+s*.35); g.moveTo(x,y+s); g.lineTo(x+s*1.5,y+s); }
  g.strokeStyle = c; g.lineWidth = s*.12; g.stroke();
}

const SCENES = {
  classic(g,W,H,c){ glow(g,W,0,W*.9,c.accent,"40"); glow(g,0,H,W*.9,c.accent2,"33"); },

  /* a ruined temple on a rocky headland: the sea behind, never underneath */
  stoic(g,W,H,c,u,r,o,M){
    const dark = S.contrast(c.bg,"#ffffff") > 3, tone = (col,k=.45)=>mix(col,c.bg,dark?k:0);
    const jit = k => (r()-.5)*k;
    rect(g,0,0,W,H,lin(g,0,0,0,H,[[0,mix(c.bg,c.accent2,dark?.22:.3)],[.62,c.bg],[1,c.bg]]));
    disc(g,W*.82,H*.2,34*u,dark?"#e9e2cccc":"#fdf1d0");
    const sea = H*.66;
    rect(g,0,sea,W,H-sea,lin(g,0,sea,0,H,[[0,mix(c.bg,c.accent2,.42)],[1,mix(c.bg,c.accent2,.7)]]));
    /* an island sitting on the horizon */
    shape(g,[[W*.56,sea],[W*.6,sea-14*u],[W*.63,sea-11*u],[W*.66,sea-24*u],[W*.7,sea-9*u],[W*.75,sea]],mix(c.bg,c.accent2,.3));
    for(let i=0;i<90;i++){ const y = sea+6*u+r()*r()*(H-sea); rect(g,r()*W,y,(10+r()*44)*u,1.4*u,mix(c.bg,c.accent2,.18)); }

    const k0 = u; if(M) u = Math.min(k0, M.L.w/520);
    const n = M ? Math.min(9, 4+M.level) : 8;
    const cx = M ? M.L.cx : W/2, w = M ? Math.min(M.L.w*.8, (40+(n-1)*66)*u) : Math.min(W*.74,620*u);
    const base = H*.735, rx = M ? M.R.cx : W*.82;
    /* one piece of land from edge to edge, so everything has ground under it */
    const crest = [[0,base+10*k0],[cx-w/2-60*u,base+2*k0],[cx+w/2+60*u,base],[cx+w/2+150*u,base+54*k0],[W*.47,H*.86],[W*.62,H*.845],[rx-150*k0,H*.8],[rx+60*k0,H*.785],[W,H*.8]].sort((a,b)=>a[0]-b[0]);
    const edgePts = [];
    for(let i=0;i<crest.length-1;i++){ const [ax,ay] = crest[i], [bx,by] = crest[i+1];
      for(let s=0;s<8;s++){ const t = s/8, flat = Math.abs(ay-by) < 4*k0 && Math.abs((ax+bx)/2-cx) < w; edgePts.push([ax+(bx-ax)*t, ay+(by-ay)*t+(flat?0:jit(9*k0))]); } }
    edgePts.push(crest[crest.length-1]);
    const yAt = x => { let y = base; for(let i=0;i<edgePts.length-1;i++){ const [ax,ay] = edgePts[i], [bx,by] = edgePts[i+1]; if(x>=ax && x<=bx){ y = ay+(by-ay)*((x-ax)/Math.max(1,bx-ax)); break; } } return y; };
    const earth = tone("#a89a76",.55), rock = tone("#8d8272",.55);
    shape(g,[[0,H],...edgePts,[W,H]],lin(g,0,base,0,H,[[0,earth],[1,mix(earth,"#000000",.22)]]));
    /* ledges and cracks in the rock, scrub where soil collects */
    for(let i=0;i<150;i++){ const x = r()*W, top = yAt(x), y = top+14*k0+r()*(H-top-20*k0), len = (14+r()*60)*k0;
      curve(g,[[x,y],[x+len*.5,y+jit(7*k0)],[x+len,y+jit(10*k0)]],"#0000001f",(1+r()*2)*k0); if(r()>.6) rect(g,x,y+2*k0,len*.7,1.6*k0,"#ffffff1c"); }
    for(let i=0;i<120;i++){ const x = r()*W, y = yAt(x)+4*k0+r()*r()*(H-base)*.8, s = (5+r()*9)*k0;
      for(let k=0;k<5;k++) curve(g,[[x+jit(s),y],[x+jit(s*2.2),y-s*(.5+r()*.8)]],tone("#6f7a48",.4),1.6*k0); }
    /* steps worn into the slope, climbing to the temple */
    for(let i=0;i<13;i++){ const t = i/12, x = cx+w*.1+Math.sin(t*3.1)*70*k0+t*t*150*k0, y = base+10*k0+t*(H-base-20*k0), sw = (30+t*62)*k0;
      shape(g,[[x-sw/2+jit(6*k0),y],[x+sw/2+jit(6*k0),y+jit(3*k0)],[x+sw/2+4*k0,y+(5+t*6)*k0],[x-sw/2-2*k0,y+(5+t*5)*k0]],mix(earth,"#f2ead6",.55)); rect(g,x-sw/2,y+(5+t*5)*k0,sw,2.4*k0,"#00000033"); }

    const stone = dark?mix(c.bg,"#e9e2cc",.6):"#f3ecda", shade = mix(stone,"#000000",.2), edge = mix(stone,"#000000",.38);
    const block = (x,y,bw,bh,col)=>{ shape(g,[[x+jit(2*u),y],[x+bw+jit(2*u),y+jit(1.4*u)],[x+bw+jit(2*u),y+bh],[x+jit(2*u),y+bh+jit(1.4*u)]],col); rect(g,x,y+bh-1.6*u,bw,1.6*u,edge); };
    for(let k=0;k<3;k++){ const sw = w+(2-k)*34*u, y = base-(k+1)*13*u+4*u; for(let x=cx-sw/2;x<cx+sw/2-1;x+=64*u) block(x,y,Math.min(63*u,cx+sw/2-x),13*u,mix(stone,"#000000",.04+r()*.09)); }
    const floor = base-35*u, colH = 188*u, gap = (w-40*u)/(n-1);
    for(let i=0;i<n;i++){ const x = cx-w/2+20*u+i*gap;
      shape(g,[[x-14*u,floor],[x-11*u,floor-colH],[x+11*u,floor-colH],[x+14*u,floor]],stone);
      shape(g,[[x+4*u,floor],[x+3*u,floor-colH],[x+11*u,floor-colH],[x+14*u,floor]],"#00000018");
      for(const d of [-7,-1,5]) curve(g,[[x+d*u,floor-colH+5*u],[x+d*1.2*u,floor-4*u]],shade,1.4*u);
      for(let y=floor-44*u;y>floor-colH+20*u;y-=(40+r()*14)*u) rect(g,x-12*u,y,24*u,1.4*u,edge);
      for(let k=0;k<7;k++) rect(g,x+jit(20*u),floor-r()*colH,(1+r()*2.4)*u,(1+r()*3)*u,"#0000002a");
      shape(g,[[x-12*u,floor-colH],[x-19*u,floor-colH-7*u],[x+19*u,floor-colH-7*u],[x+12*u,floor-colH]],stone); block(x-20*u,floor-colH-14*u,40*u,7*u,stone); }
    const top = floor-colH-14*u, left = cx-w/2-6*u, right = cx+w/2+6*u;
    for(let x=left;x<right-1;x+=gap) block(x,top-24*u,Math.min(gap-1*u,right-x),24*u,mix(stone,"#000000",r()*.06));
    for(let x=left;x<right-1;x+=gap/2){ block(x,top-52*u,Math.min(gap/2,right-x),28*u,mix(stone,"#000000",.08)); if(x+18*u<right) for(const d of [4,10,16]) rect(g,x+d*u,top-48*u,2.6*u,21*u,edge); }
    block(left-8*u,top-61*u,right-left+16*u,9*u,stone);
    /* the pediment has lost its right corner */
    shape(g,[[left-8*u,top-61*u],[cx,top-138*u],[cx+w*.3,top-103*u],[cx+w*.33,top-88*u],[cx+w*.39,top-84*u],[cx+w*.4,top-61*u]],stone);
    shape(g,[[left+34*u,top-69*u],[cx,top-123*u],[cx+w*.27,top-92*u],[cx+w*.3,top-69*u]],shade);
    /* drums that fell and stayed where they landed */
    for(const [side,off,s,a] of [[1,66,1,.1],[1,108,.82,-.35],[-1,44,.9,.22]]){ const px = cx+side*(w/2+off*u), y = yAt(px)-6*u;
      g.save(); g.translate(px,y); g.rotate(a); g.fillStyle = "#00000030"; g.beginPath(); g.ellipse(4*u,13*u,28*u*s,6*u*s,0,0,TAU); g.fill();
      rrect(g,-24*u*s,-13*u*s,48*u*s,26*u*s,5*u,shade); g.beginPath(); g.ellipse(-24*u*s,0,7*u*s,13*u*s,0,0,TAU); g.fillStyle = stone; g.fill(); for(const k of [-5,3]) rect(g,-20*u*s,k*u*s,42*u*s,1.4*u,edge); g.restore(); }

    /* cypresses and old olives, rooted in the rise on the right */
    const cypress = (x,h)=>{ const y = yAt(x)+8*k0, dk = tone("#3f5236",.4), pts = [];
      for(let i=0;i<=14;i++){ const t = i/14, half = h*.1*Math.sin(Math.PI*(.12+t*.88))*(1+jit(.5)); pts.push([x-half, y-h+h*t*.96]); }
      for(let i=14;i>=0;i--){ const t = i/14, half = h*.1*Math.sin(Math.PI*(.12+t*.88))*(1+jit(.5)); pts.push([x+half, y-h+h*t*.96]); }
      rect(g,x-3*k0,y-h*.08,6*k0,h*.09,tone("#5b4a36",.3)); shape(g,pts,dk);
      for(let i=0;i<70;i++){ const t = r(); curve(g,[[x+jit(h*.15*t),y-h+h*t*.95],[x+jit(h*.15*t),y-h+h*t*.95-7*k0]],r()>.5?"#ffffff18":"#00000033",1.6*k0); } };
    const olive = (x,s)=>{ const y = yAt(x)+8*s, wood = tone("#6a5a44",.35);
      curve(g,[[x,y],[x-7*s,y-30*s],[x+5*s,y-56*s],[x-3*s,y-76*s]],wood,13*s); curve(g,[[x+4*s,y-44*s],[x+28*s,y-72*s],[x+40*s,y-90*s]],wood,7*s); curve(g,[[x-3*s,y-62*s],[x-30*s,y-88*s]],wood,6*s);
      for(const [dx,dy,rad] of [[-30,-96,30],[2,-110,34],[38,-98,28],[-10,-86,24],[22,-82,22]])
        for(let i=0;i<60;i++){ const a = r()*TAU, d = Math.sqrt(r())*rad*s; g.beginPath(); g.ellipse(x+dx*s+Math.cos(a)*d, y+dy*s+Math.sin(a)*d*.62, 6*s, 2.4*s, jit(2), 0, TAU); g.fillStyle = tone(["#7d8a5a","#95a072","#66744a"][i%3],.4); g.fill(); } };
    if(M){ cypress(rx+M.R.w*.2,230*k0); cypress(rx+M.R.w*.3,160*k0); olive(rx-M.R.w*.16,1.25*k0); }
    else { cypress(W*.9,210*k0); olive(W*.07,k0); }
  },

  /* evening in a couture salon: a lit arch, long silk curves and fine gilt lines */
  noir(g,W,H,c,u,r,o,M){
    rect(g,0,0,W,H,lin(g,0,0,0,H,[[0,mix(c.bg,c.accent,.1)],[.55,c.bg],[1,mix(c.bg,"#000000",.25)]]));
    const top = H*.14, bottom = H*.78;
    rect(g,0,bottom,W,1.5*u,c.accent+"aa");
    for(let y=bottom+26*u,k=26;y<H;k*=1.5,y+=k*u) rect(g,0,y,W,1*u,c.accent+"22");
    for(const cx of M ? [M.L.cx,M.R.cx] : [W/2]){
    const aw = M ? Math.min(M.L.w*.56,360*u) : Math.min(W*.62,520*u);
    for(let i=0;i<4;i++){ const half = aw/2-i*16*u; if(half<20) break; g.beginPath(); g.moveTo(cx-half,bottom); g.lineTo(cx-half,top+aw/2); g.arc(cx,top+aw/2,half,Math.PI,0); g.lineTo(cx+half,bottom); g.strokeStyle = c.accent+["cc","77","44","22"][i]; g.lineWidth = (i?1:2)*u; g.stroke(); }
    glow(g,cx,top+aw*.4,aw*.75,c.accent,"2e");
    for(let i=1;i<=9;i++){ const x = cx+(i-5)*aw*.24; curve(g,[[cx+(x-cx)*.45,bottom],[cx+(x-cx)*1.9,H]],c.accent+"33",1*u); }
    for(const side of [-1,1]) for(let i=0;i<(M?7:12);i++){ const x = cx+side*(aw/2+30*u+i*11*u); g.beginPath(); g.moveTo(x,0); g.bezierCurveTo(x+side*50*u,H*.3,x-side*40*u,H*.6,x+side*30*u,bottom); g.strokeStyle = c.text+(i%3?"0e":"1c"); g.lineWidth = 2*u; g.stroke(); }
    }
  },

  /* a museum wall with its picture rail, canvases, floor and bench. On the page they hang in the two
     side margins, and a longer streak means more of them */
  gallery(g,W,H,c,u,r,o,M){
    rect(g,0,0,W,H,c.bg);
    const floor = H*.8, rail = H*.1;
    glow(g,W/2,0,Math.max(W*.7,500*u),"#ffffff","30");
    rect(g,0,rail,W,8*u,mix(c.bg,c.text,.3));
    const hang = (cx,y,w,h,paint,cord=true)=>{
      if(cord) curve(g,[[cx-w*.3,y],[cx,rail+6*u],[cx+w*.3,y]],mix(c.bg,c.text,.45),1.5*u);
      const f = Math.max(3,w*.028);
      rect(g,cx-w/2+f,y+f*1.3,w,h,"#00000028"); rect(g,cx-w/2,y,w,h,mix(c.text,"#8a6a3a",.6)); rect(g,cx-w/2+f,y+f,w-f*2,h-f*2,"#f6f2e9");
      const m = f*2.6;
      g.save(); g.beginPath(); g.rect(cx-w/2+m,y+m,w-m*2,h-m*2); g.clip(); paint(cx-w/2+m,y+m,w-m*2,h-m*2);
      /* short strokes of thicker paint, all leaning the way one hand would */
      for(let i=0;i<220;i++){ const sx = cx-w/2+m+r()*(w-m*2), sy = y+m+r()*(h-m*2), len = w*(.025+r()*.07); curve(g,[[sx,sy],[sx+len*.5,sy-len*(.1+r()*.3)],[sx+len,sy-len*(.2+r()*.3)]],r()>.5?"#ffffff22":"#1d140c1c",w*(.008+r()*.018)); }
      g.restore();
      rect(g,cx-12*(w/200),y+h+9*(w/200),24*(w/200),12*(w/200),"#fbf9f3"); rect(g,cx-8*(w/200),y+h+13*(w/200),16*(w/200),1.5,"#00000055");
    };
    const ink = "#1d1c1b", paper = "#efe4cc";
    /* a landscape, a field, a still life, a seascape, a grid study, a night */
    const works = [
      (x,y,w,h)=>{ rect(g,x,y,w,h,"#cfdde0"); disc(g,x+w*.74,y+h*.24,w*.11,c.accent2); shape(g,[[x-4,y+h*.66],[x+w*.34,y+h*.34],[x+w*.62,y+h*.62],[x+w*.8,y+h*.5],[x+w+4,y+h*.68],[x+w+4,y+h],[x-4,y+h]],"#5d6b57"); rect(g,x,y+h*.72,w,h*.28,"#b49a5e"); curve(g,[[x+w*.2,y+h],[x+w*.45,y+h*.84],[x+w*.4,y+h*.72]],paper,w*.04); },
      (x,y,w,h)=>{ rect(g,x,y,w,h,"#d9ddd2"); rect(g,x,y+h*.52,w,h*.48,"#c39a45"); for(let i=0;i<150;i++){ const sx = x+r()*w, sy = y+h*(.54+r()*.46); curve(g,[[sx,sy],[sx+w*.012,sy-h*(.03+r()*.05)]],["#e2bd62","#9a7630","#d8a84a"][i%3],w*.012); }
        curve(g,[[x+w*.68,y+h*.6],[x+w*.67,y+h*.4]],"#4a3a28",w*.03); for(const [dx,dy,k] of [[.68,.36,.13],[.6,.41,.09],[.76,.42,.09],[.69,.28,.09]]) disc(g,x+w*dx,y+h*dy,w*k,"#4f6347"); },
      (x,y,w,h)=>{ rect(g,x,y,w,h,"#3b3a36"); rect(g,x,y+h*.68,w,h*.32,"#7a5a3a"); shape(g,[[x+w*.2,y+h*.7],[x+w*.24,y+h*.42],[x+w*.31,y+h*.36],[x+w*.29,y+h*.24],[x+w*.43,y+h*.24],[x+w*.41,y+h*.36],[x+w*.48,y+h*.42],[x+w*.52,y+h*.7]],c.accent2); for(const [dx,dy] of [[.62,.66],[.76,.68],[.69,.57]]) disc(g,x+w*dx,y+h*dy,w*.085,"#d9a32c"); },
      (x,y,w,h)=>{ rect(g,x,y,w,h*.56,"#e8d7bd"); rect(g,x,y+h*.56,w,h*.44,c.accent); for(let i=0;i<7;i++) rect(g,x+w*(.08+i*.13),y+h*(.62+(i%3)*.11),w*.11,h*.012,"#ffffff88"); shape(g,[[x+w*.5,y+h*.22],[x+w*.5,y+h*.58],[x+w*.74,y+h*.58]],"#f6f2e9"); shape(g,[[x+w*.47,y+h*.3],[x+w*.47,y+h*.58],[x+w*.32,y+h*.58]],c.accent2); rect(g,x+w*.3,y+h*.59,w*.46,h*.03,ink); },
      (x,y,w,h)=>{ rect(g,x,y,w,h,paper); rect(g,x,y,w*.6,h*.62,c.accent2); rect(g,x+w*.6,y+h*.62,w*.4,h*.38,c.accent); rect(g,x,y+h*.84,w*.28,h*.16,"#e2b23c"); for(const k of [.6,.28]) rect(g,x+w*k-2,y,4,h,ink); for(const k of [.62,.84]) rect(g,x,y+h*k-2,w,4,ink); },
      (x,y,w,h)=>{ rect(g,x,y,w,h,"#1d2a4a"); for(let i=0;i<26;i++) disc(g,x+r()*w,y+r()*h*.6,1+r()*1.6,"#f4efd8"); disc(g,x+w*.28,y+h*.26,w*.1,"#f4efd8"); rect(g,x,y+h*.7,w,h*.3,"#111726"); for(const [dx,bw,bh] of [[.1,.18,.2],[.34,.14,.32],[.55,.22,.16],[.8,.14,.26]]){ rect(g,x+w*dx,y+h*(.7-bh),w*bw,h*bh,"#111726"); rect(g,x+w*(dx+bw*.35),y+h*(.72-bh),w*.035,h*.035,"#ffd27a"); } }
    ];
    if(M){
      /* a salon hang: the two large pictures first, then smaller ones beneath and beside them */
      const cols = Math.min(M.L.w,M.R.w) >= 330 ? 2 : 1, s = Math.min(M.L.w/cols*.68, 230*u, H*.15);
      const spots = [];
      for(let row=0;row<3;row++) for(let col=0;col<cols;col++) for(const side of [M.L,M.R]){
        const x = side.cx + (cols===2 ? (col ? .23 : -.23)*side.w : 0);
        spots.push([x, H*.16+row*s*1.34+(col?s*.14:0), row===0&&col===0 ? s*1.08 : s*(.74+((row+col)%2)*.18)]);
      }
      const n = Math.min(spots.length, 2+M.level);
      for(let i=0;i<n;i++){ const [cx,y,w] = spots[i]; const h = w*(i%3===1 ? .8 : 1.18); if(y+h > floor-14*u) continue; hang(cx,y,w,h,works[i%works.length],y<H*.3); }
    } else {
      const mid = Math.min(W*.44,380*u), side = Math.min(W*.24,210*u), y = H*.2;
      hang(W/2,y,mid,mid*1.18,works[0]);
      hang(W/2-mid/2-side/2-40*u,y+50*u,side,side*1.3,works[1]);
      hang(W/2+mid/2+side/2+40*u,y+30*u,side,side*1.3,works[4]);
    }
    rect(g,0,floor,W,H-floor,mix("#9a7650",c.bg,.25)); rect(g,0,floor-10*u,W,10*u,mix(c.bg,c.text,.18));
    for(let x=-W*.2,i=0;x<W*1.2;x+=90*u,i++) curve(g,[[W/2+(x-W/2)*.7,floor],[x+(x-W/2)*.25,H]],"#00000030",1.5*u);
    const bw = M ? Math.min(M.R.w*.6,300*u) : Math.min(W*.5,360*u), bx = M ? M.R.cx : W/2, by = floor+50*u;
    rect(g,bx-bw/2+10*u,by+58*u,bw,10*u,"#00000033");
    for(const x of [bx-bw/2+22*u,bx+bw/2-34*u]) rect(g,x,by+16*u,12*u,48*u,"#2b231c");
    rrect(g,bx-bw/2,by,bw,22*u,6*u,"#3a2d22");
  },

  /* a drawing sheet: the front elevation of a house with its dimensions, a title block and north arrow */
  blueprint(g,W,H,c,u,r,o,M){
    rect(g,0,0,W,H,c.bg);
    for(let x=0,i=0;x<W;x+=32*u,i++) rect(g,x,0,1,H,c.text+(i%5?"12":"2a"));
    for(let y=0,i=0;y<H;y+=32*u,i++) rect(g,0,y,W,1,c.text+(i%5?"12":"2a"));
    const ink = c.text+"cc", thin = c.text+"77", mark = c.accent;
    g.strokeStyle = thin; g.lineWidth = 2*u; g.strokeRect(20*u,20*u,W-40*u,H-40*u);
    const k0 = u; if(M) u = Math.min(k0, M.L.w/520);
    const floors = M ? 1+Math.min(3,Math.floor(M.level/2)) : 1;
    const mid = M ? M.L.cx+M.L.w*.05 : W/2;
    const w = M ? M.L.w*.66 : Math.min(W*.68,640*u), x = mid-w/2, ground = H*.68, storey = M ? w*.3 : w*.34, wall = storey*floors, top = ground-wall, apex = top-w*.19;
    const box = (bx,by,bw,bh,lw=2.5)=>{ g.strokeStyle = ink; g.lineWidth = lw*u; g.strokeRect(bx,by,bw,bh); };
    box(x,top,w,wall,3);
    curve(g,[[x-24*u,top],[x+w/2,apex],[x+w+24*u,top],[x-24*u,top]],ink,3*u);
    for(let k=1;k<6;k++){ const f = k/6, yy = apex+(top-apex)*f, half = (w/2+24*u)*f; curve(g,[[x+w/2-half,yy],[x+w/2+half,yy]],thin,1*u); }
    const dw = w*.13, dh = storey*.66; box(x+w/2-dw/2,ground-dh,dw,dh); ring(g,x+w/2+dw*.3,ground-dh*.5,3*u,ink,2*u);
    const pane = (bx,by,bw,bh)=>{ box(bx,by,bw,bh); curve(g,[[bx+bw/2,by],[bx+bw/2,by+bh]],thin,1.2*u); curve(g,[[bx,by+bh/2],[bx+bw,by+bh/2]],thin,1.2*u); };
    for(let k=0;k<floors;k++){ const yy = ground-storey*(k+1);
      if(k) curve(g,[[x,yy+storey],[x+w,yy+storey]],ink,2*u);
      for(const f of k ? [.08,.25,.435,.62,.79] : [.08,.25,.62,.79]) pane(x+w*f,yy+storey*.22,w*.13,storey*.42); }
    ring(g,x+w/2,top-(top-apex)*.38,w*.035,ink,2.5*u);
    curve(g,[[20*u,ground],[W-20*u,ground]],ink,3*u);
    for(let hx=24*u;hx<W-36*u;hx+=22*u) curve(g,[[hx,ground+16*u],[hx+14*u,ground+3*u]],thin,1*u);
    if(M){
      const pw = M.R.w*.7, ph = pw*.72, px = M.R.cx-pw/2, py = H*.2, wallLine = (a,b,c2,d)=>curve(g,[[px+pw*a,py+ph*b],[px+pw*c2,py+ph*d]],ink,4*u,"butt");
      box(px,py,pw,ph,4); wallLine(.56,0,.56,.34); wallLine(.56,.5,.56,1); wallLine(0,.58,.2,.58); wallLine(.34,.58,.56,.58); wallLine(.56,.64,.82,.64);
      for(const [a,b,label] of [[.28,.3,"LIVING"],[.79,.33,"KITCHEN"],[.28,.8,"BED 1"],[.78,.84,"BATH"]]) text(g,label,px+pw*a,py+ph*b,17*u,thin,"Josefin Sans, sans-serif","center");
      g.beginPath(); g.arc(px+pw*.2,py+ph*.58,pw*.14,0,Math.PI/2); g.strokeStyle = thin; g.lineWidth = 1.2*u; g.stroke();
      curve(g,[[px,py-26*u],[px+pw,py-26*u]],mark,1.5*u); for(const ex of [px,px+pw]) curve(g,[[ex-7*u,py-19*u],[ex+7*u,py-33*u]],mark,2*u);
      text(g,"GROUND FLOOR  1:100",M.R.cx,py+ph+40*u,20*u,ink,"Josefin Sans, sans-serif","center");
    }
    const dim = (x0,y0,x1,y1,label)=>{ curve(g,[[x0,y0],[x1,y1]],mark,1.5*u); for(const [px,py] of [[x0,y0],[x1,y1]]) curve(g,[[px-7*u,py+7*u],[px+7*u,py-7*u]],mark,2*u);
      const mx = (x0+x1)/2, my = (y0+y1)/2; g.save(); g.translate(mx,my); if(x0===x1) g.rotate(-Math.PI/2); text(g,label,0,-8*u,18*u,mark,"Josefin Sans, sans-serif","center"); g.restore(); };
    dim(x,ground+46*u,x+w,ground+46*u,"12 400");
    if(x > 60*u){ dim(x-34*u,top,x-34*u,ground,`${floors*3} 100`); dim(x-34*u,apex,x-34*u,top,"2 350"); }
    text(g,"FRONT ELEVATION  1:50",mid,ground+88*u,22*u,ink,"Josefin Sans, sans-serif","center");
    u = k0;
    const tw = Math.min(280*u,W*.5), ty = H-130*u, tx = W-40*u-tw;
    box(tx,ty,tw,90*u,2); curve(g,[[tx,ty+45*u],[tx+tw,ty+45*u]],ink,1.5*u);
    text(g,"HOUSE No. 1",tx+14*u,ty+30*u,18*u,ink,"Josefin Sans, sans-serif"); text(g,"SHEET A-201",tx+14*u,ty+74*u,18*u,ink,"Josefin Sans, sans-serif");
    const nx = 90*u, ny = H-90*u; ring(g,nx,ny,36*u,ink,2*u); shape(g,[[nx,ny-34*u],[nx+12*u,ny+14*u],[nx,ny+4*u],[nx-12*u,ny+14*u]],ink); text(g,"N",nx,ny-44*u,20*u,ink,"Josefin Sans, sans-serif","center");
  },

  /* aurora curtains, snow-capped range, two rows of pines and a lit cabin */
  northern(g,W,H,c,u,r){
    const light = S.contrast(c.bg,"#ffffff") < 3;
    rect(g,0,0,W,H,lin(g,0,0,0,H,[[0,mix(c.bg,light?"#8fb4d8":"#050b1c",.6)],[.55,mix(c.bg,"#1d3a4a",light?.15:.45)],[1,c.bg]]));
    for(let i=0;i<220;i++){ const s = (.6+r()*r()*2.6)*u; g.save(); g.globalAlpha *= .3+r()*.7; disc(g,r()*W,r()*H*.62,s,light?c.text:"#ffffff"); g.restore(); }
    for(let i=0;i<7;i++){ const x = r()*W, y = r()*H*.34, s = (5+r()*7)*u; curve(g,[[x-s,y],[x+s,y]],"#ffffffaa",1.4*u); curve(g,[[x,y-s],[x,y+s]],"#ffffffaa",1.4*u); }
    g.save(); g.globalCompositeOperation = light ? "source-over" : "lighter";
    for(const [b,col,a] of [[0,"#2fe0a2",.30],[1,"#4fb6ff",.20],[2,"#a06bff",.17]]){
      const step = Math.max(2,4*u);
      for(let x=0;x<W;x+=step){
        const t = x/u, base = H*(.27+b*.055) + Math.sin(t/240+b*1.9)*58*u + Math.sin(t/91+b)*17*u;
        const tall = H*.24*(.62+.38*Math.sin(t/133+b*3.1)), power = a*(.55+.45*Math.sin(t/37+b*5)*Math.sin(t/171+b));
        const hex = n=>Math.max(0,Math.min(255,Math.round(n*255))).toString(16).padStart(2,"0");
        rect(g,x,base-tall,step+.6,tall+26*u,lin(g,0,base-tall,0,base+26*u,[[0,col+"00"],[.62,col+hex(power*.55)],[.9,col+hex(power)],[1,col+"00"]]));
      }
    }
    g.restore();
    const mx = W*.83, my = H*.15; glow(g,mx,my,150*u,"#cfe2ff","44"); disc(g,mx,my,40*u,"#eef3fb");
    for(const [dx,dy,k] of [[-12,-8,9],[14,6,7],[-3,17,5],[10,-18,4]]) disc(g,mx+dx*u,my+dy*u,k*u,"#c9d3e3");
    massif(g,W,H,r,u,{ base:.76, amp:.27, span:250, col:mix(c.bg,light?"#5f7fa0":"#2b405c",.75), snow:mix(c.bg,"#dfeaff",light?.85:.62) });
    massif(g,W,H,r,u,{ base:.83, amp:.16, span:200, col:mix(c.bg,light?"#3e5a78":"#162538",.8), shade:"#00000038", snow:mix(c.bg,"#dfeaff",light?.7:.3) });

    const far = mix(c.bg,"#04101a",light?.45:.6), near = mix(c.bg,"#010509",light?.7:.85);
    for(let x=0;x<W+30*u;x+=(20+r()*16)*u) pine(g,x,H*.875+r()*14*u,(46+r()*54)*u,far);
    hill(g,W,H,H*.89,H*.85,H*.93,H*.87,lin(g,0,H*.85,0,H,[[0,mix(c.bg,"#b9cdea",light?.6:.28)],[1,mix(c.bg,"#20344a",.4)]]));
    /* a whole cabin: log walls, gabled roof under snow, chimney with smoke, lit window, door and step */
    const hx = W*.09, hy = H*.9, wood = mix(c.bg,"#5a3a24",light?.8:.7), seam = "#00000055", cap = mix(c.bg,"#e8f1ff",.82);
    for(const [dx,dy,k] of [[92,-62,8],[99,-80,11],[110,-102,14],[124,-126,17]]) disc(g,hx+dx*u,hy+dy*u,k*u,"#dfe8f52c");
    rect(g,hx+82*u,hy-46*u,18*u,40*u,mix(c.bg,"#4a4a52",.85)); rect(g,hx+79*u,hy-50*u,24*u,7*u,cap);
    rect(g,hx,hy,116*u,56*u,wood); for(let y=hy+11*u;y<hy+56*u;y+=11*u) rect(g,hx,y,116*u,1.6*u,seam);
    for(const x of [hx-4*u,hx+110*u]) for(let y=hy+5.5*u;y<hy+56*u;y+=11*u){ disc(g,x+5*u,y,5.5*u,wood); ring(g,x+5*u,y,2.6*u,seam,1.2*u); }
    shape(g,[[hx,hy+1*u],[hx+58*u,hy-38*u],[hx+116*u,hy+1*u]],wood);
    curve(g,[[hx-16*u,hy+10*u],[hx+58*u,hy-41*u],[hx+132*u,hy+10*u]],mix(c.bg,"#2a1810",.85),12*u,"butt");
    curve(g,[[hx-17*u,hy+4*u],[hx+58*u,hy-48*u],[hx+133*u,hy+4*u]],cap,8*u);
    glow(g,hx+28*u,hy+28*u,80*u,"#ffb347","66"); rect(g,hx+14*u,hy+14*u,30*u,28*u,"#2a1810"); rect(g,hx+17*u,hy+17*u,24*u,22*u,"#ffd27a"); rect(g,hx+28*u,hy+17*u,2*u,22*u,"#2a1810"); rect(g,hx+17*u,hy+27*u,24*u,2*u,"#2a1810"); rect(g,hx+12*u,hy+42*u,34*u,4*u,cap);
    rect(g,hx+68*u,hy+16*u,30*u,40*u,"#1c100a"); rect(g,hx+71*u,hy+19*u,24*u,37*u,"#3a2416"); for(const dx of [79,87]) rect(g,hx+dx*u,hy+19*u,1.4*u,37*u,seam); disc(g,hx+90*u,hy+38*u,2.4*u,"#ffd27a");
    rect(g,hx+62*u,hy+56*u,42*u,6*u,cap);
    g.beginPath(); g.ellipse(hx+58*u,hy+62*u,92*u,9*u,0,0,TAU); g.fillStyle = mix(c.bg,"#b9cdea",light?.6:.3); g.fill();
    for(let x=-20*u;x<W+40*u;x+=(34+r()*30)*u){ const tall = r(), drop = r(); if(x>hx-100*u && x<hx+220*u) continue; const edge = Math.abs(x/W-.5)*2; pine(g,x,H*(.985+drop*.04),(60+edge*130+tall*40)*u,near,mix(near,"#6f8fb5",.14)); }
    for(let i=0;i<170;i++){ g.save(); g.globalAlpha *= .25+r()*.5; disc(g,r()*W,r()*H,(.8+r()*2.4)*u,"#ffffff"); g.restore(); }
  },

  /* a notebook page: sticky note, washi tape, pencil, paper clip, coffee ring and margin sketches */
  paper(g,W,H,c,u,r,o){
    for(let i=0;i<2600;i++) rect(g,r()*W,r()*H,1.6*u,1.6*u,"rgba(90,70,30,.08)");
    const gap = 54*u;
    if(o.ruling==="ruled"||o.ruling==="grid") for(let y=140*u;y<H;y+=gap) rect(g,0,y,W,1.6*u,c.line);
    if(o.ruling==="grid") for(let x=gap;x<W;x+=gap) rect(g,x,0,1.6*u,H,c.line);
    if(o.ruling==="dots") for(let y=gap;y<H;y+=gap) for(let x=gap;x<W;x+=gap) disc(g,x,y,2.4*u,c.line);
    rect(g,56*u,0,2.4*u,H,c.accent+"77"); rect(g,63*u,0,1.2*u,H,c.accent+"55");
    for(let y=130*u;y<H;y+=380*u){ disc(g,26*u,y,14*u,"#00000030"); disc(g,26*u,y+2*u,12*u,"#4a453c66"); }
    const ink = c.text+"99", sketch = (pts,w=2.6)=>{ curve(g,pts,ink,w*u); curve(g,pts.map(([x,y])=>[x+(r()-.5)*3*u,y+(r()-.5)*3*u]),c.text+"44",1.4*u); };
    const tape = (x,y,a,w,col)=>{ g.save(); g.translate(x,y); g.rotate(a); const h = 42*u, teeth = d=>Array.from({length:7},(_,i)=>[d*(w/2 + (i%2?7*u:0)), -h/2+i*h/6]);
      shape(g,[...teeth(-1),...teeth(1).reverse()],col); for(let k=-w/2+14*u;k<w/2-10*u;k+=22*u) shape(g,[[k,-h/2],[k+9*u,-h/2],[k-3*u,h/2],[k-12*u,h/2]],"#ffffff45"); g.restore(); };
    /* sticky note */
    g.save(); g.translate(W-170*u,150*u); g.rotate(.05); rect(g,-104*u,-92*u,216*u,206*u,"#00000022"); rect(g,-110*u,-100*u,216*u,206*u,"#ffe97a"); shape(g,[[106*u,106*u],[62*u,106*u],[106*u,62*u]],"#e6cd52");
    ["to do:","call mum","buy rice","library fri"].forEach((t,i)=>text(g,t,(i?-68:-84)*u,-46*u+i*40*u,(i?31:38)*u,"#3a3320",'"Caveat", cursive'));
    for(let i=1;i<4;i++){ const y = -58*u+i*40*u; sketch([[-102*u,y],[-92*u,y+8*u],[-78*u,y-14*u]],3); } g.restore();
    tape(W-175*u,54*u,-.06,150*u,"#8fc7b8aa");
    /* margin sketches: a mountain with a flag, a curved arrow and outlined stars */
    const sx = 90*u, sy = H*.4; sketch([[sx,sy+86*u],[sx+56*u,sy],[sx+84*u,sy+40*u],[sx+106*u,sy+16*u],[sx+160*u,sy+86*u],[sx,sy+86*u]]); sketch([[sx+40*u,sy+25*u],[sx+52*u,sy+34*u],[sx+60*u,sy+22*u],[sx+72*u,sy+24*u]],2); sketch([[sx+56*u,sy],[sx+56*u,sy-44*u]]); shape(g,[[sx+56*u,sy-44*u],[sx+90*u,sy-34*u],[sx+56*u,sy-22*u]],c.accent+"aa");
    const star = (x,y,s,a)=>{ const pts = Array.from({length:11},(_,i)=>{ const t = a-Math.PI/2+i*Math.PI/5, k = i%2?s*.45:s; return [x+Math.cos(t)*k,y+Math.sin(t)*k]; }); sketch(pts,2.2); };
    star(130*u,H*.16,30*u,.1); star(186*u,H*.2,15*u,-.2); star(W-150*u,H*.62,24*u,.3);
    sketch(Array.from({length:26},(_,i)=>{ const t = i/25; return [90*u+t*150*u, H*.66+Math.sin(t*3)*46*u]; })); sketch([[218*u,H*.66+4*u],[242*u,H*.66+6*u],[228*u,H*.66+28*u]]);
    /* coffee ring */
    const cx = W-190*u, cy = H*.83; for(const [dr,a,w,from,to] of [[0,"55",8,.3,6.1],[5,"33",4,1.4,7],[-6,"22",12,3.4,5.6],[2,"40",2,0,4]]){ g.beginPath(); g.arc(cx+dr*u*.4,cy-dr*u*.3,(66+dr)*u,from,to); g.strokeStyle = "#8a5a2b"+a; g.lineWidth = w*u; g.stroke(); }
    disc(g,cx+92*u,cy+38*u,7*u,"#8a5a2b33");
    /* pencil */
    g.save(); g.translate(W-70*u,H*.42); g.rotate(.34); rect(g,-10*u,-170*u,36*u,330*u,"#00000022");
    for(const [dx,w,col] of [[-18,12,"#f6c445"],[-6,12,"#e8ae26"],[6,12,"#c98f14"]]) rect(g,dx*u,-180*u,w*u+.6,320*u,col);
    rect(g,-18*u,-212*u,36*u,34*u,"#b9bcc2"); for(const y of [-206,-196,-186]) rect(g,-18*u,y*u,36*u,3*u,"#7f838b");
    g.beginPath(); g.roundRect(-18*u,-244*u,36*u,34*u,[14*u,14*u,0,0]); g.fillStyle = "#e8888c"; g.fill();
    shape(g,[[-18*u,140*u],[-10*u,133*u],[-6*u,140*u],[0,133*u],[6*u,140*u],[11*u,133*u],[18*u,140*u],[0,192*u]],"#e9c99a"); shape(g,[[-6*u,175*u],[6*u,175*u],[0,192*u]],"#3a3a3a"); g.restore();
    /* paper clip */
    g.save(); g.translate(112*u,H*.9); g.rotate(-.5); for(const [w,col] of [[9,"#00000022"],[5.5,"#9aa3ad"]]){ g.beginPath(); g.moveTo(20*u,-30*u); g.lineTo(20*u,46*u); g.arc(0,46*u,20*u,0,Math.PI); g.lineTo(-20*u,-52*u); g.arc(-6*u,-52*u,14*u,Math.PI,0); g.lineTo(8*u,36*u); g.arc(0,36*u,8*u,0,Math.PI); g.lineTo(-8*u,-30*u); g.strokeStyle = col; g.lineWidth = w*u; g.lineCap = "round"; g.stroke(); } g.restore();
    tape(150*u,40*u,-.32,190*u,"#e9a7a0aa");
  },

  /* a platformer level at night: moon, clouds, layered hills, blocks, coins, a pipe and a runner */
  pixel(g,W,H,c,u,r){
    const p = Math.max(2,Math.round(8*u));
    rect(g,0,0,W,H,lin(g,0,0,0,H,[[0,mix(c.bg,"#000000",.3)],[.7,c.bg],[1,mix(c.bg,c.accent2,.22)]]));
    for(let i=0;i<120;i++){ const x = Math.floor(r()*W/p)*p, y = Math.floor(r()*H*.7/p)*p, k = r(); if(k>.93) art(g,[".#.","###",".#."],x,y,p*.6,{"#":c.accent}); else rect(g,x,y,p*.5,p*.5,c.text+(k>.5?"99":"55")); }
    art(g,["....aaaa....","..aaaaaaaa..",".aaaabbaaaa.",".aaaabbaaaa.","aaaaaaaaaaaa","aabbaaaaaaac","aabbaaaaaaac","aaaaaaaabbac",".aaaaaaabbc.",".aaaaaaaacc.","..aaaaaccc..","....cccc...."],W*.82,H*.06,p*1.25,{a:"#f4f1d8",b:"#d6d2b4",c:"#bcb89c"});
    const cloudRows = ["......aaaa..........","....aaaaaaaa..aaa...","...aaaaaaaaaaaaaaa..",".aaaaaaaaaaaaaaaaaa.","aaaaaaaaaaaaaaaaaaaa","bbaaaaaabbaaaaaaaabb","..bbbbbb..bbbbbbbb.."];
    for(const [x,y,k] of [[.04,.12,1],[.66,.24,.75],[.26,.05,.6],[.88,.4,.9],[.07,.46,.65]]) art(g,cloudRows,W*x,H*y,p*k,{a:c.text+"3a",b:c.text+"22"});
    for(const [base,amp,freq,col,edge] of [[.79,70,150,mix(c.bg,c.accent2,.24),mix(c.bg,c.accent2,.36)],[.86,52,96,mix(c.bg,c.accent2,.4),mix(c.bg,c.accent2,.58)]]){
      for(let x=0;x<W;x+=p*2){ const h = Math.round((Math.sin(x/(freq*u)+base*9)+Math.sin(x/(freq*.43*u))*.3+1.5)*amp*u/p)*p; rect(g,x,H*base-h,p*2+1,H,col); rect(g,x,H*base-h,p*2+1,p,edge); } }
    const t = 64*u, ground = H-t*2;
    for(let x=0;x<W;x+=t){
      rect(g,x,ground,t+1,t*.34,c.accent2); rect(g,x,ground,t+1,t*.09,mix(c.accent2,"#ffffff",.45));
      for(let k=0;k<4;k++) rect(g,x+k*t/4,ground+t*.34,t/8+.5,t*.14,c.accent2);
      for(let j=0;j<2;j++){ const y = ground+t*.34+j*t*.83, off = j%2*t/2; rect(g,x,y+(j?0:t*.14),t+1,t*.83,mix(c.accent,c.bg,.52)); for(const bx of [x+off, x+off-t]){ rect(g,bx,y+t*.14,t*.06,t*.7,mix(c.accent,c.bg,.75)); } rect(g,x,y+t*.8,t+1,t*.08,mix(c.accent,c.bg,.75)); rect(g,x+t*.1,y+t*.22,t*.34,t*.07,mix(c.accent,"#ffffff",.15)+"66"); }
    }
    const q = (x,y,s,mark)=>{ rect(g,x-u*3,y-u*3,s+u*6,s+u*6,"#1a1208"); rect(g,x,y,s,s,c.accent); rect(g,x,y,s,s*.12,mix(c.accent,"#ffffff",.55)); rect(g,x,y,s*.12,s,mix(c.accent,"#ffffff",.3)); rect(g,x,y+s*.86,s,s*.14,mix(c.accent,"#000000",.4)); rect(g,x+s*.86,y,s*.14,s,mix(c.accent,"#000000",.25));
      for(const [dx,dy] of [[.18,.18],[.74,.18],[.18,.74],[.74,.74]]) rect(g,x+s*dx,y+s*dy,s*.08,s*.08,"#3a2a08");
      if(mark) art(g,[".###.","#...#","....#","..##.","..#..",".....","..#.."],x+s*.27,y+s*.2,s*.092,{"#":"#3a2a08"}); else for(const k of [.33,.66]) rect(g,x+s*.14,y+s*k,s*.72,s*.06,"#3a2a0899"); };
    const coin = (x,y)=> art(g,["..aaaa..",".abbbbc.","abbaabbc","abbabbbc","abbabbbc","abbaabbc",".abbbbc.","..cccc.."],x,y,p*.72,{a:"#fff2a8",b:"#ffc928",c:"#c8890a"});
    for(const [x,y,n] of [[.04,.56,3],[.17,.42,1],[.73,.5,2],[.89,.62,3]]){ const bx = Math.round(W*x), by = H*y; for(let k=0;k<n;k++){ q(bx+k*56*u,by,50*u,(k+n)%2===1); coin(bx+k*56*u+2*u,by-62*u); } }
    const bush = (x,k)=> art(g,["......bbbb......","...bbbaaaabbb...",".bbaaaaaaaaaabb.","baaaaaaaaaaaaaab","aaaaaaaaaaaaaaaa"],x,ground-5*p*k,p*k,{a:mix(c.accent2,"#000000",.25),b:mix(c.accent2,"#ffffff",.15)});
    bush(W*.3,1); bush(W*.6,.8); bush(W*.02,1.2);
    const px0 = W-170*u, ph = 130*u; rect(g,px0+9*u,ground-ph+34*u,82*u,ph-34*u,"#2aa04a"); rect(g,px0+18*u,ground-ph+34*u,13*u,ph-34*u,"#7ee08a"); rect(g,px0+70*u,ground-ph+34*u,14*u,ph-34*u,"#176a30"); rect(g,px0,ground-ph,100*u,36*u,"#2aa04a"); rect(g,px0+10*u,ground-ph,14*u,36*u,"#7ee08a"); rect(g,px0+80*u,ground-ph,14*u,36*u,"#176a30"); rect(g,px0,ground-ph+30*u,100*u,6*u,"#0f4a20");
    art(g,["...rrrr...","..rrrrrr..","..hhsshs..",".hshssshss",".hshhssshs","..ssssssh.","..rrbrrr..",".rrrbrrbr.","ssbbbbbbss","..bb..bb..",".hhh..hhh."],W*.17,ground-11*p*.95,p*.95,{r:"#3f7fe0",h:"#2a1c10",s:"#f4c08a",b:"#2f9e5a"});
  },

  /* a bunker terminal: status header, data columns, wireframe globe, signal chart and radar */
  terminal(g,W,H,c,u,r,o){
    glow(g,W/2,H/2,Math.max(W,H)*.65,c.accent2,"2a");
    const mono = '"VT323", monospace', dim = c.text+"62", mid = c.text+"b4";
    for(let x=0;x<W;x+=42*u) rect(g,x,0,1,H,c.text+"0d"); for(let y=0;y<H;y+=42*u) rect(g,0,y,W,1,c.text+"0d");
    const hex = n=>Math.floor(r()*16**n).toString(16).toUpperCase().padStart(n,"0");
    for(let y=104*u,i=0;y<H*.52;y+=26*u,i++){ const hot = i%9===4; text(g,`${hex(4)}  ${hex(2)} ${hex(2)} ${hex(2)}`,26*u,y,21*u,hot?c.text+"bb":dim,mono); text(g,`${hex(2)} ${hex(2)} ${hex(2)}  :${hex(4)}`,W-26*u,y+13*u,21*u,hot?mid:dim,mono,"right"); }
    text(g,"VAULT-OS 7.4  //  UPLINK STABLE",26*u,46*u,27*u,mid,mono); text(g,"NODE 03 · SECTOR 7",W-26*u,46*u,27*u,mid,mono,"right"); rect(g,26*u,62*u,W-52*u,2*u,dim);
    const bracket = (x,y,dx,dy)=>line(g,[[x+dx*34*u,y],[x,y],[x,y+dy*34*u]],mid,3*u);
    bracket(12*u,12*u,1,1); bracket(W-12*u,12*u,-1,1); bracket(12*u,H-12*u,1,-1); bracket(W-12*u,H-12*u,-1,-1);
    /* wireframe globe */
    const gx = 140*u, gy = H*.67, R = 92*u;
    ring(g,gx,gy,R,mid,2*u);
    for(const k of [.25,.55,.85]){ g.beginPath(); g.ellipse(gx,gy,R*k,R,0,0,TAU); g.strokeStyle = dim; g.lineWidth = 2*u; g.stroke(); }
    for(const k of [-.6,-.2,.2,.6]){ rect(g,gx-Math.sqrt(1-k*k)*R,gy+k*R,Math.sqrt(1-k*k)*R*2,1.6*u,dim); }
    disc(g,gx+28*u,gy-30*u,5*u,c.accent); ring(g,gx+28*u,gy-30*u,12*u,c.accent+"88",2*u);
    /* signal chart */
    const bx = 30*u, bw = 260*u, by = H-170*u, bh = 130*u; g.strokeStyle = mid; g.lineWidth = 2*u; g.strokeRect(bx,by,bw,bh); text(g,"SIGNAL",bx+10*u,by-10*u,22*u,mid,mono);
    for(let i=0;i<18;i++){ const h = (.18+.72*Math.abs(Math.sin(i*.7)*Math.cos(i*.23)))*(bh-16*u); for(let y=0;y<h;y+=9*u) rect(g,bx+10*u+i*13.6*u,by+bh-8*u-y-6*u,9*u,6*u,i%7===3?c.accent+"cc":c.text+"66"); }
    /* radar */
    const cx = W-160*u, cy = H-170*u, rr = 132*u;
    disc(g,cx,cy,rr,"#00000055"); for(let k=1;k<=4;k++) ring(g,cx,cy,rr*k/4,dim,2*u); ring(g,cx,cy,rr,mid,3*u);
    line(g,[[cx-rr,cy],[cx+rr,cy]],dim,1.6*u); line(g,[[cx,cy-rr],[cx,cy+rr]],dim,1.6*u);
    for(let a=0;a<TAU;a+=TAU/48) line(g,[[cx+Math.cos(a)*rr,cy+Math.sin(a)*rr],[cx+Math.cos(a)*(rr+8*u),cy+Math.sin(a)*(rr+8*u)]],dim,2*u);
    for(let i=0;i<26;i++){ const a = -1.1-i*.042; g.beginPath(); g.moveTo(cx,cy); g.arc(cx,cy,rr,a-.043,a); g.closePath(); g.fillStyle = c.text+Math.round(110*(1-i/26)**1.6).toString(16).padStart(2,"0"); g.fill(); }
    line(g,[[cx,cy],[cx+Math.cos(-1.1)*rr,cy+Math.sin(-1.1)*rr]],c.text,3*u);
    for(const [a,d] of [[-1.5,.7],[-2.2,.45],[.5,.82],[2.6,.6]]){ const x = cx+Math.cos(a)*rr*d, y = cy+Math.sin(a)*rr*d; glow(g,x,y,18*u,c.accent,"99"); disc(g,x,y,5*u,c.accent); }
    g.save(); g.globalAlpha *= o.scan; for(let y=0;y<H;y+=6*u) rect(g,0,y,W,2.2*u,"#000000"); g.restore();
  },

  /* sunset: striped sun, wireframe mountains, filled palms and a perspective grid with a reflection */
  synth(g,W,H,c,u,r,o,M){
    const hz = H*.68, R = M ? Math.min(230*u,M.R.w*.34) : 230*u, sx = M ? M.R.cx : W/2, sy = hz-R*.55;
    rect(g,0,0,W,hz,lin(g,0,0,0,hz,[[0,mix(c.bg,"#000000",.25)],[.45,mix(c.bg,"#5b1a6a",.45)],[.8,mix(c.bg,c.accent,.55)],[1,mix(c.accent,"#ffb46e",.55)]]));
    for(let i=0;i<150;i++){ g.save(); g.globalAlpha *= .25+r()*.75; disc(g,r()*W,r()*H*.4,(.6+r()*1.7)*u,"#ffffff"); g.restore(); }
    glow(g,sx,sy,R*2.3,c.accent,"55");
    g.save(); g.beginPath(); let y = sy-R; for(let i=0;i<9;i++){ const band = i<3 ? R*.34 : R*(.19-i*.012), cut = i<3 ? 0 : (6+(i-3)*3.6)*u; g.rect(sx-R,y,R*2,band); y += band+cut; } g.clip(); disc(g,sx,sy,R,lin(g,0,sy-R,0,sy+R,[[0,"#fff08a"],[.45,"#ff9a52"],[.8,c.accent]])); g.restore();
    for(const side of [0,1]){
      const x0 = side?W:0, d = side?-1:1, pts = [[x0,hz]];
      for(const [f,h] of [[.02,120],[.07,86],[.12,190],[.19,92],[.24,128],[.31,48],[.38,0]]) pts.push([x0+d*W*f, hz-h*u]);
      shape(g,pts,lin(g,0,hz-190*u,0,hz,[[0,"#1d0b33"],[1,"#0b0414"]]));
      for(let i=1;i<pts.length-1;i++){ line(g,[pts[i],[pts[i][0]+d*34*u,hz]],c.accent2+"55",1.6*u); line(g,[pts[i],[pts[i][0]-d*30*u,hz]],c.accent2+"33",1.4*u); }
      curve(g,pts,c.accent2,2.6*u);
    }
    rect(g,0,hz,W,H-hz,lin(g,0,hz,0,H,[[0,"#2a0b38"],[1,"#0a0312"]]));
    for(let i=0;i<14;i++){ const k = i/14, w = R*(1-k*.55)*(.8+r()*.3); rect(g,sx-w/2,hz+8*u+k*(H-hz)*.8,w,(2+k*5)*u,"#ff8a5c"+Math.round(130*(1-k)).toString(16).padStart(2,"0")); }
    for(let x=-12;x<=12;x++) curve(g,[[sx+x*34*u,hz],[sx+x*250*u,H]],c.accent+"b0",2.2*u);
    for(let i=1;i<12;i++) rect(g,0,hz+i*i*(H-hz)/121,W,(1+i*.22)*u,c.accent+"b0");
    glow(g,sx,hz,W*.45,c.accent2,"33"); rect(g,0,hz-2*u,W,4*u,c.accent2);
    /* the beach each palm is rooted in */
    for(const x of [W*.085,W*.915]){ g.beginPath(); g.moveTo(x-260*u,H); g.bezierCurveTo(x-150*u,H*.875,x+150*u,H*.875,x+260*u,H); g.fillStyle = "#08020d"; g.fill(); }
    for(const [x,s,d] of [[W*.085,1,1],[W*.915,1.12,-1]]){
      const tx = x+d*34*u, ground = H*.9, ty = ground-360*s*u, dark = "#0a030f";
      ribbon(g,[tx-d*2*u,ty],[x+d*48*u,ground-250*s*u],[x+d*46*u,ground-120*s*u],[x,ground],8*u,22*s*u,dark);
      for(const [ex,ey] of [[-150,40],[-122,-44],[-40,-92],[58,-84],[138,-30],[140,56],[-70,84]]){
        const mx = tx+ex*s*u*.55, my = ty+ey*s*u-44*s*u, fx = tx+ex*s*u, fy = ty+ey*s*u;
        g.beginPath(); g.moveTo(tx,ty); g.quadraticCurveTo(mx,my-10*s*u,fx,fy); g.quadraticCurveTo(mx,my+30*s*u,tx,ty+6*u); g.fillStyle = dark; g.fill();
        for(let k=.3;k<.95;k+=.13){ const m = 1-k, px = m*m*tx+2*m*k*mx+k*k*fx, py = m*m*ty+2*m*k*(my+8*s*u)+k*k*fy; line(g,[[px,py],[px+ex*s*u*.06,py+26*s*u*(1-k*.5)]],dark,3.4*s*u); }
      }
      for(const [ax,ay] of [[-10,8],[10,10],[0,18]]) disc(g,tx+ax*u,ty+ay*u,9*u,dark);
    }
  },

  /* a heist poster: burst, halftone, two lettered bands, a trail of stars and a cut-out note */
  phantom(g,W,H,c,u,r){
    const cx = W*.84, cy = H*.16, far = Math.hypot(W,H);
    for(let i=0;i<22;i++){ const a = i/22*TAU; shape(g,[[cx,cy],[cx+Math.cos(a)*far,cy+Math.sin(a)*far],[cx+Math.cos(a+.13)*far,cy+Math.sin(a+.13)*far]],"#00000026"); }
    const gap = 22*u;
    for(let j=0,y=0;y<H+gap;j++,y+=gap) for(let x=(j%2)*gap/2;x<W+gap;x+=gap){ const k = Math.max(0,((W-x)/W*.6+y/H)-.75); if(k>0) disc(g,x,y,Math.min(10,k*13)*u,"#00000066"); }
    const slash = (y,h,label,dir)=>{
      g.save(); g.translate(W/2,y); g.rotate(-.17);
      rect(g,-W,-h/2-14*u,W*2,8*u,"#ffffff"); rect(g,-W,-h/2,W*2,h,"#0b0b0b"); rect(g,-W,h/2+6*u,W*2,8*u,"#ffffff");
      g.beginPath(); g.rect(-W,-h/2,W*2,h); g.clip();
      g.font = `${h*.56}px Anton, Impact, sans-serif`; g.textAlign = "left"; g.textBaseline = "middle";
      const unit = label+"  ★  ", w = g.measureText(unit).width;
      for(let x=-W+(dir>0?0:w/2),i=0;x<W;x+=w,i++){ g.fillStyle = i%2 ? c.bg : "#ffffff"; g.globalAlpha *= 1; g.fillText(unit,x,h*.04); }
      g.restore();
    };
    slash(H*.07,56*u,"★",1); slash(H*.93,104*u,"TAKE YOUR TIME",-1);
    const star = (x,y,s,fill,edge,a)=>{ const pts = Array.from({length:10},(_,i)=>{ const t = a-Math.PI/2+i*Math.PI/5, k = i%2?s*.44:s; return [x+Math.cos(t)*k,y+Math.sin(t)*k]; }); g.save(); g.translate(7*u,8*u); shape(g,pts,"#00000088"); g.restore(); shape(g,pts,fill); curve(g,[...pts,pts[0]],edge,Math.max(2,s*.09),"butt"); };
    /* stars travel in an arc up each side, growing as they go */
    for(let i=0;i<7;i++){ const k = i/6; star(40*u+Math.sin(k*2.6)*150*u, H*(.8-k*.52), (13+k*k*46)*u, i%2?"#0b0b0b":"#ffffff", i%2?"#ffffff":"#0b0b0b", k*1.6); }
    for(let i=0;i<5;i++){ const k = i/4; star(W-50*u-Math.sin(k*2.4)*120*u, H*(.34+k*.36), (44-k*k*30)*u, i%2?"#ffffff":"#0b0b0b", i%2?"#0b0b0b":"#ffffff", -k*1.4); }
  },

  /* a mid-90s desktop: drawn icons, bevelled windows, a game, the taskbar and a cursor */
  desktop95(g,W,H,c,u,r){
    const font = "Tahoma, Verdana, sans-serif";
    const pal = { k:"#000000", w:"#ffffff", g:"#c0c0c0", d:"#808080", b:"#0000a8", l:"#54a8fc", y:"#fce868", o:"#c89800", r:"#d02818", n:"#18a048" };
    const ICONS = [
      ["My Computer",["..kkkkkkkkkkk...","..kgggggggggk...","..kgkkkkkkkgk...","..kgkllbbbkgk...","..kgklbbbbkgk...","..kgkbbbbbkgk...","..kgkkkkkkkgk...","..kgggggggggk...","..kkkkkkkkkkk...","......kgggk.....","....kkkkkkkkk...","...kwwwwwwwwwk..","...kgdgdgdgdgk..","...kkkkkkkkkkk.."]],
      ["Recycle Bin",["................","....kkkkkkkk....","...kwwwwwwwwk...","..kkkkkkkkkkkk..","...kggwggdggk...","...kgwgnngdgk...","...kgwgnnngdk...","...kgwggngggk...","...kgwgnnggdk...","...kgwggggdgk...","...kggggggddk...","....kkkkkkkk....","................","................"]],
      ["My Tasks",["................",".kkkkk..........",".kyyyyk.........",".kyyyyykkkkkkk..",".kwwwwwwwwwwwk..",".kwyyyyyyyyyyk..",".kwyyyyyyyyyok..",".kwyyyyyyyyyok..",".kwyyyyyyyyyok..",".kwyyyyyyyyook..",".kooooooooooooa.".replace("a","."),"..kkkkkkkkkkkk..","................","................"]],
      ["Inbox",["................","................",".kkkkkkkkkkkkkk.",".kkwwwwwwwwwwkk.",".kwkwwwwwwwwkwk.",".kwwkwwwwwwkwwk.",".kwwwkwwwwkwwwk.",".kwwkwkkkkwkwwk.",".kwkwwwwwwwwkwk.",".kkwwwwwwwwwwkk.",".kkkkkkkkkkkkkk.","................","................","................"]],
      ["Network",["................",".....kkkkkk.....","...kkllnnllkk...","..kllnnnllllbk..",".kllnnnnllllbbk.",".klllnnllllnnbk.",".klllllllnnnnbk.",".kllllllllnnbbk.",".kbllnllllnbbbk.","..kbllllllbbbk..","...kkbbbbbbkk...",".....kkkkkk.....","................","................"]],
      ["My Videos",["................",".kkkkkkkkkkkkkk.",".kwkwkwkwkwkwkk.",".kkkkkkkkkkkkkk.",".kllllllllllllk.",".kllllkwlllllLk.".replace("L","l"),".kllllkwwkllllk.",".kllllkwwwwklk..",".kllllkwwklllllk",".kllllkwllllllk.",".knnnnnnnnnnnnk.",".kkkkkkkkkkkkkk.",".kwkwkwkwkwkwkk.",".kkkkkkkkkkkkkk."]]
    ];
    ICONS.forEach(([name,rows],i)=>{ const x = 46*u, y = (34+i*122)*u; if(y > H-190*u) return; art(g,rows,x,y,4.2*u,pal); text(g,name,x+34*u,y+82*u,19*u,"#000000",font,"center"); text(g,name,x+33*u,y+81*u,19*u,"#ffffff",font,"center"); });
    const frame = (x,y,w,h,title)=>{
      rect(g,x+9*u,y+9*u,w,h,"#00000045"); bevel(g,x,y,w,h,u,c.panel);
      rect(g,x+6*u,y+6*u,w-12*u,34*u,lin(g,x,0,x+w,0,[[0,c.accent],[1,mix(c.accent,"#4f9ae8",.6)]]));
      text(g,title,x+16*u,y+30*u,20*u,S.readable(c.accent),font);
      ["×","□","_"].forEach((s,i)=>{ const bx = x+w-38*u-i*30*u; bevel(g,bx,y+10*u,26*u,26*u,u,c.panel); text(g,s,bx+13*u,y+30*u,22*u,"#000",font,"center"); });
    };
    const nx = W-370*u, ny = H*.07; frame(nx,ny,340*u,250*u,"Notepad - today.txt");
    ["File","Edit","Search","Help"].forEach((m,i)=>text(g,m,nx+(18+i*62)*u,ny+62*u,18*u,c.text,font));
    bevel(g,nx+8*u,ny+72*u,324*u,170*u,u,"#ffffff",true);
    ["- remember to stretch","- call back re: lessons","- finish the song bridge","- water the plant","- be kind to yourself|"].forEach((t,i)=>text(g,t,nx+20*u,ny+100*u+i*29*u,19*u,"#111","'Courier New', monospace"));
    const mx = W-300*u, my = H*.43; frame(mx,my,250*u,292*u,"Minesweeper");
    bevel(g,mx+14*u,my+50*u,222*u,44*u,u,c.panel,true); for(const [bx,t] of [[24,"008"],[174,"042"]]){ rect(g,mx+bx*u,my+58*u,52*u,28*u,"#000"); text(g,t,mx+(bx+26)*u,my+81*u,25*u,"#ff2a1a",'"VT323", monospace',"center"); }
    disc(g,mx+125*u,my+72*u,15*u,"#fce868"); for(const dx of [-5,5]) disc(g,mx+(125+dx)*u,my+68*u,2.4*u,"#000"); g.beginPath(); g.arc(mx+125*u,my+74*u,7*u,.2,Math.PI-.2); g.strokeStyle = "#000"; g.lineWidth = 2*u; g.stroke();
    const mines = ["2,0","6,1","8,2","0,4","3,5","5,5","8,5","1,6","4,6","7,3"], flags = ["2,0","0,4"];
    const mined = (i,j)=>mines.includes(i+","+j), inside = (i,j)=>i>=0 && i<9 && j>=0 && j<7;
    const around = (i,j)=>[-1,0,1].flatMap(dx=>[-1,0,1].map(dy=>[i+dx,j+dy])).filter(([a,b])=>inside(a,b) && !(a===i && b===j));
    const seen = new Set(), queue = [[4,2],[0,0]];
    while(queue.length){ const [i,j] = queue.pop(), key = i+","+j; if(seen.has(key) || mined(i,j)) continue; seen.add(key); if(!around(i,j).some(([a,b])=>mined(a,b))) queue.push(...around(i,j)); }
    for(let j=0;j<7;j++) for(let i=0;i<9;i++){ const x = mx+17*u+i*24*u, y = my+108*u+j*24*u, key = i+","+j;
      if(!seen.has(key)){ bevel(g,x,y,24*u,24*u,u,c.panel); if(flags.includes(key)){ rect(g,x+11*u,y+5*u,2.4*u,14*u,"#000"); shape(g,[[x+12*u,y+4*u],[x+4*u,y+8*u],[x+12*u,y+12*u]],"#d02818"); } continue; }
      rect(g,x,y,24*u,24*u,"#bdbdbd"); g.strokeStyle = "#808080"; g.lineWidth = 1; g.strokeRect(x,y,24*u,24*u);
      const n = around(i,j).filter(([a,b])=>mined(a,b)).length;
      if(n) text(g,String(n),x+12*u,y+19*u,19*u,["#0000c8","#107818","#c81010","#000070"][Math.min(3,n-1)],"bold "+font.split(",")[0],"center"); }
    const cp = 170*u, cy = H*.76; frame(cp,cy,360*u,150*u,"Copying...");
    text(g,"Moving 'today' to 'done'",cp+22*u,cy+72*u,19*u,c.text,font); bevel(g,cp+20*u,cy+90*u,320*u,32*u,u,"#ffffff",true); for(let i=0;i<14;i++) rect(g,cp+26*u+i*19*u,cy+96*u,15*u,20*u,c.accent);
    const bar = H-56*u; bevel(g,-4*u,bar,W+8*u,60*u,u,c.panel);
    bevel(g,8*u,bar+9*u,132*u,40*u,u,c.panel); art(g,["rr.nn","rr.nn",".....","bb.yy","bb.yy"],20*u,bar+18*u,4.4*u,pal); text(g,"Start",52*u,bar+37*u,23*u,c.text,"bold Tahoma");
    for(const [x,w,t,down] of [[152,180,"Notepad",false],[340,180,"Minesweeper",false],[528,180,"Copying...",true]]){ bevel(g,x*u,bar+9*u,w*u,40*u,u,c.panel,down); text(g,t,(x+16)*u,bar+37*u,21*u,c.text,font); }
    bevel(g,W-150*u,bar+9*u,140*u,40*u,u,c.panel,true); text(g,"4:20 PM",W-28*u,bar+37*u,21*u,c.text,font,"right");
    art(g,["k.......","kk......","kwk.....","kwwk....","kwwwk...","kwwwwk..","kwwwwwk.","kwwkkkkk","kwkkwk..","kk..kwk.","....kwk.",".....k.."],nx+296*u,ny+214*u,3.4*u,pal);
  },

  /* a four-shade route: forest edges, a path, a pond, a cottage, a traveller and a message box */
  pocket(g,W,H,c,u,r){
    const t = 64*u, s = t/16, A = c.bg, B = mix(c.bg,c.text,.2), C = mix(c.bg,c.text,.52), D = mix(c.bg,c.text,.85);
    const pal = { a:A, b:B, c:C, d:D };
    const TREE = [".....dddddd.....","...ddccccccdd...","..dccbbccccccd..",".dccbbbcccccccd.",".dcbbccccccccdd.","dcccccccccccccdd","dccccccccccccddd","dcccccccccccdddd",".ddcccccccddddd.",".dddddddddddddd.","..dddddddddddd..","....ddddddddd...","......dbbd......","......dbbd......",".....ddccdd.....","....cccccccc...."];
    const TUFT = ["................","................","................","...c.......c....","...c..c....c..c.","c..c..c.c..c..c.",".c.c.c..c.c.c.c.",".ccc.ccc.ccc.cc.","................"];
    const FLOWER = [".dd.....","dbbd....","dbbd.dd.",".dd.dbbd","....dbbd",".....dd."];
    const n = Math.ceil(W/t), rows = Math.ceil(H/t);
    for(let j=0;j<rows;j++) for(let i=0;i<n;i++){ const x = i*t, y = j*t, k = r();
      if(k>.9) art(g,TUFT,x,y,s,pal); else if(k>.87) art(g,FLOWER,x+20*s*.4,y+10*s*.4,s,pal); else if(k>.8){ rect(g,x+4*s,y+7*s,s,s,B); rect(g,x+11*s,y+12*s,s,s,B); } }
    const py = H-t*3.1;
    rect(g,0,py,W,t*1.1,mix(c.bg,"#ffffff",.35)); for(let x=0;x<W;x+=t/2){ rect(g,x,py,t/4,s,B); rect(g,x+t/4,py+t*1.1-s,t/4,s,B); } for(let i=0;i<W/(u*26);i++) rect(g,r()*W,py+s*2+r()*(t*1.1-s*4),s,s,B);
    const wx = W-t*4.6, wy = H-t*6.2;
    const pond = grow=>{ const cx = wx+t*1.3, cy = wy+t, pts = Array.from({length:18},(_,i)=>{ const a = i/18*TAU, k = 1+[.06,-.05,.1,0,-.08,.04][i%6]; return [cx+Math.cos(a)*(t*1.35+grow)*k, cy+Math.sin(a)*(t+grow)*k]; });
      g.beginPath(); g.moveTo((pts[17][0]+pts[0][0])/2,(pts[17][1]+pts[0][1])/2); pts.forEach((p,i)=>{ const q = pts[(i+1)%18]; g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2); }); g.closePath(); };
    pond(s*3); g.fillStyle = mix(c.bg,"#ffffff",.35); g.fill(); pond(0); g.fillStyle = B; g.fill(); g.strokeStyle = D; g.lineWidth = s*1.4; g.stroke();
    for(const [i,j] of [[.55,.5],[1.5,.35],[1.15,.95],[.45,1.3],[1.7,1.3]]) art(g,["..aa....","aa..aa..","......aa"],wx+i*t,wy+j*t,s,pal);
    const hx = t*1.3, hy = H-t*7.4;
    /* the walk from the door down to the road */
    rect(g,hx+t*.95,hy+t*2.7,t*.75,py-(hy+t*2.7)+s*2,mix(c.bg,"#ffffff",.35)); for(let y=hy+t*2.8;y<py;y+=t*.4){ rect(g,hx+t*1.1,y,s*2,s,B); rect(g,hx+t*1.45,y+t*.2,s*2,s,B); }
    rect(g,hx,hy+t*1.1,t*2.6,t*1.6,mix(c.bg,"#ffffff",.45)); rect(g,hx,hy+t*1.1,t*2.6,t*1.6,"#00000000"); g.strokeStyle = D; g.lineWidth = s*1.5; g.strokeRect(hx,hy+t*1.1,t*2.6,t*1.6);
    shape(g,[[hx-s*3,hy+t*1.2],[hx+t*.45,hy],[hx+t*2.15,hy],[hx+t*2.6+s*3,hy+t*1.2]],C); for(let k=1;k<5;k++) rect(g,hx+t*.45-k*s*2,hy+k*t*.23,t*1.7+k*s*4,s,D); line(g,[[hx-s*3,hy+t*1.2],[hx+t*.45,hy],[hx+t*2.15,hy],[hx+t*2.6+s*3,hy+t*1.2],[hx-s*3,hy+t*1.2]],D,s*1.5);
    rect(g,hx+t*1.05,hy+t*1.8,t*.55,t*.9,D); rect(g,hx+t*1.42,hy+t*2.2,s*1.4,s*1.4,A);
    for(const k of [.25,1.85]){ rect(g,hx+t*k,hy+t*1.5,t*.5,t*.45,D); rect(g,hx+t*k+s*1.5,hy+t*1.5+s*1.5,t*.5-s*3,t*.45-s*3,B); rect(g,hx+t*k+t*.25-s/2,hy+t*1.5,s,t*.45,D); }
    for(let x=t*4.4;x<t*7.4;x+=t*.5){ rect(g,x,py-t*.55,s*3,t*.45,D); rect(g,x+s,py-t*.55+s,s,t*.45-s*2,A); if(x+t*.5<t*7.4) rect(g,x,py-t*.4,t*.5,s*1.5,D); }
    art(g,["....dddddd....","...dddddddd...","..dddbbbbddd..","..dddddddddd..","...daadaaad...","...daaaaaad...","..cddaaaaddc..",".accdddddddca.",".aacccccccccaa","..addddddddda.","...dd....dd...","..ddd....ddd.."],W*.62,py-t*.2,s*.9,pal);
    for(const side of [0,1]) for(let j=-1;j<rows;j++) for(let k=0;k<2;k++){ const x = side ? W-t*(k+1) : t*k, y = j*t+k*t*.5; if(y>py-t*.9 && y<py+t*1.1) continue; if(k===1 && ((y>hy-t && y<hy+t*3) || (y>wy-t && y<wy+t*2.2))) continue; art(g,TREE,x,y,s,pal); }
    for(let x=t*2;x<W-t*2;x+=t) art(g,TREE,x,H-t*1.15,s,pal);
    const bw = Math.min(W-t*5,t*7), bx = (W-bw)/2, by = H-t*1.55;
    rect(g,bx,by,bw,t*1.35,A); g.strokeStyle = D; g.lineWidth = s*1.6; g.strokeRect(bx,by,bw,t*1.35); g.lineWidth = s*.7; g.strokeRect(bx+s*2.5,by+s*2.5,bw-s*5,t*1.35-s*5);
    text(g,"A new day appeared!",bx+t*.35,by+t*.82,t*.3,D,'"Press Start 2P", "Silkscreen", monospace'); shape(g,[[bx+bw-t*.55,by+t*.9],[bx+bw-t*.3,by+t*.9],[bx+bw-t*.425,by+t*1.05]],D);
    for(let y=0;y<H;y+=6*u) rect(g,0,y,W,1*u,c.text+"10");
  },

  /* a bright glossy meadow: sun rays, light ribbons, soft clouds, two hills, daisies and bubbles */
  aero(g,W,H,c,u,r){
    rect(g,0,0,W,H,lin(g,0,0,0,H,[[0,mix(c.bg,"#003c8f",.5)],[.42,c.bg],[.76,mix(c.bg,"#ffffff",.82)]]));
    const sx = W*.87, sy = H*.11;
    for(let i=0;i<14;i++){ const a = i/14*TAU; g.beginPath(); g.moveTo(sx,sy); g.arc(sx,sy,520*u,a,a+.13); g.closePath(); const k = g.createRadialGradient(sx,sy,40*u,sx,sy,520*u); k.addColorStop(0,"#ffffff38"); k.addColorStop(1,"#ffffff00"); g.fillStyle = k; g.fill(); }
    glow(g,sx,sy,250*u,"#fff6b0","ee"); disc(g,sx,sy,46*u,"#fffdf0");
    for(const [k,w,col] of [[0,70,"#ffffff"],[1,24,"#9dfbe4"],[2,120,"#ffffff"]]){ const y = H*(.2+k*.085), grad = lin(g,0,0,W,0,[[0,col+"00"],[.3,col+(k===2?"30":"70")],[.7,col+(k===2?"1c":"55")],[1,col+"00"]]);
      ribbon(g,[-60,y+130*u],[W*.3,y-210*u],[W*.62,y+220*u],[W+60,y-100*u],w*u*.3,w*u,grad); }
    for(const [x,y,s,a] of [[.1,.17,62,.95],[.3,.09,38,.75],[.66,.3,46,.85],[.93,.4,58,.9],[.06,.42,34,.7]]) puff(g,W*x,H*y,s*u,a);
    for(const [k,s,a] of [[.2,28,"40"],[.34,56,"20"],[.52,18,"55"],[.62,38,"20"]]) disc(g,sx-(W*.8)*k,sy+H*.62*k,s*u,"#ffffff"+a);
    hill(g,W,H,H*.73,H*.62,H*.86,H*.7,lin(g,0,H*.62,0,H,[[0,mix(c.accent2,"#ffffff",.55)],[1,mix(c.accent2,"#ffffff",.05)]]));
    hill(g,W,H,H*.86,H*.94,H*.7,H*.81,lin(g,0,H*.72,0,H,[[0,mix(c.accent2,"#ffffff",.25)],[.5,c.accent2],[1,mix(c.accent2,"#063000",.55)]]));
    g.beginPath(); g.moveTo(0,H*.86); g.bezierCurveTo(W*.33,H*.94,W*.66,H*.7,W,H*.81); g.strokeStyle = "#ffffff77"; g.lineWidth = 3*u; g.stroke();
    for(let i=0;i<260;i++){ const x = r()*W, y = H*(.885+r()*.13), h = (8+r()*22)*u; curve(g,[[x,y],[x+(r()-.5)*12*u,y-h]],i%2?"#c4f27a99":"#2f7d1899",2.2*u); }
    for(let i=0;i<46;i++){ const x = r()*W, y = H*(.87+r()*.13), s = (4+(y/H-.86)*46)*u; for(let k=0;k<6;k++){ const a = k/6*TAU; disc(g,x+Math.cos(a)*s,y+Math.sin(a)*s*.72,s*.55,i%4===0?"#ffd1e8":"#ffffff"); } disc(g,x,y,s*.5,"#ffcc22"); }
    for(let i=0;i<20;i++){ const left = i%2, x = left ? r()*W*.2 : W-r()*W*.2, y = H*(.12+r()*.76), s = (12+r()*r()*66)*u;
      const k = g.createRadialGradient(x-s*.25,y-s*.3,s*.1,x,y,s); k.addColorStop(0,"#ffffff30"); k.addColorStop(.72,"#ffffff08"); k.addColorStop(.92,"#bfe9ff77"); k.addColorStop(1,"#ffd9f6aa"); disc(g,x,y,s,k); ring(g,x,y,s,"#ffffffaa",1.6*u);
      g.beginPath(); g.arc(x,y,s*.72,Math.PI*1.08,Math.PI*1.42); g.strokeStyle = "#ffffffdd"; g.lineWidth = Math.max(1,s*.1); g.lineCap = "round"; g.stroke(); disc(g,x+s*.4,y+s*.42,s*.08,"#ffffffcc"); }
  },

  /* a living-room console menu: glossy channel tiles, a swooping bar, a clock and two buttons */
  channel(g,W,H,c,u){
    for(let y=0;y<H;y+=7*u) rect(g,0,y,W,3*u,"#ffffffaa");
    const cols = W>H ? 6 : 3, tw = W/cols, th = tw*.6, rows = Math.ceil(H*.82/th), soft = mix(c.accent,"#ffffff",.18);
    const ICON = [
      (x,y,s)=>{ disc(g,x,y,s,lin(g,0,y-s,0,y+s,[[0,mix(soft,"#ffffff",.35)],[1,soft]])); shape(g,[[x-s*.28,y-s*.45],[x+s*.5,y],[x-s*.28,y+s*.45]],"#ffffff"); },
      (x,y,s)=>{ rrect(g,x-s*1.2,y-s*.78,s*2.4,s*1.56,s*.14,"#ffffff",soft,5*u); curve(g,[[x-s*1.15,y-s*.68],[x,y+s*.14],[x+s*1.15,y-s*.68]],soft,5*u); },
      (x,y,s)=>{ disc(g,x-s*.25,y-s*.2,s*.62,"#ffc53d"); for(let i=0;i<8;i++){ const a = i/8*TAU; curve(g,[[x-s*.25+Math.cos(a)*s*.82,y-s*.2+Math.sin(a)*s*.82],[x-s*.25+Math.cos(a)*s*1.05,y-s*.2+Math.sin(a)*s*1.05]],"#ffc53d",5*u); } for(const [dx,dy,k] of [[.2,.45,.42],[.62,.3,.55],[1.05,.48,.38]]) disc(g,x+dx*s,y+dy*s,k*s,"#dbe7f2"); rect(g,x+s*.2,y+s*.5,s*.85,s*.37,"#dbe7f2"); },
      (x,y,s)=>{ rrect(g,x-s*1.1,y-s*.85,s*2.2,s*1.7,s*.12,"#ffffff","#c9ced4",4*u); rect(g,x-s*.95,y-s*.7,s*1.9,s*1.2,"#a9ddf7"); shape(g,[[x-s*.95,y+s*.5],[x-s*.3,y-s*.15],[x+s*.15,y+s*.3],[x+s*.5,y],[x+s*.95,y+s*.5]],"#6fbf73"); disc(g,x+s*.55,y-s*.38,s*.18,"#ffd54a"); },
      (x,y,s)=>{ for(const [dx,dy] of [[-.5,.5],[.62,.28]]){ g.beginPath(); g.ellipse(x+dx*s,y+dy*s,s*.34,s*.26,-.35,0,TAU); g.fillStyle = soft; g.fill(); } curve(g,[[x-s*.2,y+s*.48],[x-s*.2,y-s*.55],[x+s*.92,y-s*.78],[x+s*.92,y+s*.24]],soft,7*u); curve(g,[[x-s*.2,y-s*.3],[x+s*.92,y-s*.53]],soft,7*u); },
      (x,y,s)=>{ for(let i=0;i<3;i++){ const yy = y-s*.6+i*s*.6; rrect(g,x-s*1.05,yy-s*.2,s*.4,s*.4,s*.08,null,soft,4*u); if(i<2) curve(g,[[x-s*.97,yy],[x-s*.85,yy+s*.12],[x-s*.62,yy-s*.2]],"#3fae5a",5*u); rrect(g,x-s*.4,yy-s*.09,s*(1.45-i*.25),s*.18,s*.09,"#cfd5db"); } }
    ];
    for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){ const x = i*tw+14*u, y = j*th+14*u, w = tw-28*u, h = th-28*u; if(y+th > H*.85) continue;
      rrect(g,x+2*u,y+6*u,w,h,30*u,"#00000014"); rrect(g,x,y,w,h,30*u,lin(g,0,y,0,y+h,[[0,"#ffffff"],[1,"#edeff2"]]),"#bcc3ca",4*u); rrect(g,x+8*u,y+7*u,w-16*u,h*.4,22*u,"#ffffffaa");
      const k = (i*5+j*7)%11;
      if(k<6) ICON[k](x+w/2,y+h/2,Math.min(h*.22,46*u)); else { ring(g,x+w/2,y+h/2,h*.1,"#dde1e5",5*u); ring(g,x+w/2,y+h/2,h*.04,"#dde1e5",4*u); } }
    g.beginPath(); g.moveTo(0,H*.86); g.bezierCurveTo(W*.25,H*.86,W*.3,H*.915,W*.5,H*.915); g.bezierCurveTo(W*.7,H*.915,W*.75,H*.86,W,H*.86); g.lineTo(W,H); g.lineTo(0,H); g.fillStyle = lin(g,0,H*.86,0,H,[[0,"#f1f3f5"],[1,"#d3d9df"]]); g.fill(); g.strokeStyle = soft; g.lineWidth = 6*u; g.stroke();
    text(g,"4:20",W/2,H*.968,62*u,"#80878e",'"Varela Round", sans-serif',"center"); text(g,"Mon 12/21",W/2,H*.995,24*u,"#9aa1a8",'"Varela Round", sans-serif',"center");
    for(const [x,icon] of [[W*.09,0],[W*.91,1]]){ disc(g,x,H*.938+6*u,54*u,"#00000018"); disc(g,x,H*.938,54*u,lin(g,0,H*.938-54*u,0,H*.938+54*u,[[0,"#ffffff"],[1,"#e2e7ec"]])); ring(g,x,H*.938,54*u,soft,6*u);
      if(icon) ICON[1](x,H*.938,24*u); else text(g,"Menu",x,H*.938+10*u,29*u,"#6d747b",'"Varela Round", sans-serif',"center"); }
  },

  /* a startup void: a glowing floor, glass towers, floating cubes, light trails and orbs */
  memcard(g,W,H,c,u,r){
    glow(g,W/2,H*.58,Math.max(W,H)*.65,c.accent,"30");
    for(let i=0;i<120;i++){ g.save(); g.globalAlpha *= .15+r()*.55; disc(g,r()*W,r()*H*.7,(.6+r()*1.4)*u,"#ffffff"); g.restore(); }
    for(let k=0;k<6;k++){ const y = H*(.08+r()*.6), grad = lin(g,0,0,W,0,[[0,c.accent+"00"],[.3,c.accent+"55"],[.7,c.accent2+"40"],[1,c.accent+"00"]]);
      ribbon(g,[-50,y],[W*.3,y-280*u*r()],[W*.7,y+280*u*r()],[W+50,H*(.1+r()*.6)],(1+r()*2)*u,(3+r()*5)*u,grad); }
    const fy = H*.86; rect(g,0,fy,W,H-fy,lin(g,0,fy,0,H,[[0,c.accent+"30"],[1,"#00000000"]]));
    for(let x=-10;x<=10;x++) line(g,[[W/2+x*60*u,fy],[W/2+x*200*u,H]],c.accent+"2c",1.6*u); for(let i=0;i<6;i++) rect(g,0,fy+i*i*(H-fy)/36,W,1.4*u,c.accent+"2c");
    const tw = 38*u;
    for(let x=6*u,i=0;x<W;x+=tw*1.45,i++){ const edge = Math.abs(x/W-.5)*2, h = (36+r()*120+edge*edge*r()*260)*u, y = fy-h;
      rect(g,x,y,tw,h,lin(g,0,y,0,fy,[[0,c.accent+"99"],[1,c.accent+"10"]])); shape(g,[[x,y],[x+13*u,y-12*u],[x+tw+13*u,y-12*u],[x+tw,y]],c.accent2+"cc"); shape(g,[[x+tw,y],[x+tw+13*u,y-12*u],[x+tw+13*u,fy-12*u],[x+tw,fy]],c.accent+"33");
      rect(g,x,y,1.4*u,h,"#ffffff66"); rect(g,x,fy,tw,h*.3,lin(g,0,fy,0,fy+h*.3,[[0,c.accent+"3a"],[1,c.accent+"00"]])); }
    for(let i=0;i<12;i++){ const x = i%2?40*u+r()*W*.18:W-40*u-r()*W*.18, y = H*(.06+i*.055+r()*.04), s = (18+r()*34)*u; glow(g,x,y+s*.4,s*2.2,c.accent,"2a");
      shape(g,[[x,y-s*.6],[x+s,y-s*.1],[x,y+s*.4],[x-s,y-s*.1]],c.accent2+"aa"); shape(g,[[x-s,y-s*.1],[x,y+s*.4],[x,y+s*1.4],[x-s,y+s*.9]],c.accent+"88"); shape(g,[[x+s,y-s*.1],[x,y+s*.4],[x,y+s*1.4],[x+s,y+s*.9]],c.accent+"3a"); curve(g,[[x-s,y-s*.1],[x,y-s*.6],[x+s,y-s*.1],[x,y+s*.4],[x-s,y-s*.1]],"#ffffff66",1.4*u); curve(g,[[x,y+s*.4],[x,y+s*1.4]],"#ffffff55",1.4*u); }
    for(let i=0;i<16;i++){ const x = r()*W, y = r()*H*.78, s = (16+r()*42)*u; glow(g,x,y,s,c.accent,"cc"); disc(g,x,y,3.4*u,"#ffffff"); curve(g,[[x-s*.5,y],[x+s*.5,y]],"#ffffff44",1.2*u); }
  },

  /* a paused home recording: a dusk scene on tape, colour bars, on-screen counter and tracking tears */
  vhs(g,W,H,c,u,r,o,M){
    rect(g,0,0,W,H,lin(g,0,0,0,H,[[0,mix(c.bg,"#000000",.2)],[.55,mix(c.bg,"#7a3a8a",.5)],[.75,mix(c.bg,"#ff8a5c",.55)],[1,mix(c.bg,"#000000",.4)]]));
    const sx = M ? M.R.cx : W*.5, sy = H*.68; glow(g,sx,sy,300*u,"#ffd27a","77"); disc(g,sx,sy,86*u,lin(g,0,sy-86*u,0,sy+86*u,[[0,"#fff0b0"],[1,"#ff8a5c"]]));
    hill(g,W,H,H*.72,H*.64,H*.8,H*.68,mix(c.bg,"#000000",.35)); hill(g,W,H,H*.8,H*.86,H*.7,H*.78,mix(c.bg,"#000000",.55));
    const poleCol = mix(c.bg,"#000000",.75), poles = [[W*.08,1],[W*.16,.7],[W*.9,1.1]];
    for(const [x,s] of poles){ curve(g,[[x,H*.9],[x,H*.9-190*s*u]],poleCol,9*s*u); curve(g,[[x-70*s*u,H*.9-184*s*u],[x+70*s*u,H*.9-184*s*u]],poleCol,6*s*u); }
    const top = ([x,s],side)=>[x+side*62*s*u, H*.9-188*s*u];
    for(const side of [-1,1]){
      const ends = [[-20,top(poles[0],side)[1]+10*u], ...poles.map(p=>top(p,side)), [W+20,top(poles[2],side)[1]+10*u]];
      for(let i=1;i<ends.length;i++){ const [ax,ay] = ends[i-1], [bx,by] = ends[i]; g.beginPath(); g.moveTo(ax,ay); g.quadraticCurveTo((ax+bx)/2,(ay+by)/2+Math.min(46*u,Math.abs(bx-ax)*.08),bx,by); g.strokeStyle = "#00000080"; g.lineWidth = 1.6*u; g.stroke(); }
    }
    rect(g,0,H*.885,W,H*.115,mix(c.bg,"#000000",.8));
    for(const [x] of poles) { g.beginPath(); g.ellipse(x,H*.9,46*u,7*u,0,0,TAU); g.fillStyle = mix(c.bg,"#000000",.8); g.fill(); }
    const bars = ["#c0c0c0","#c0c000","#00c0c0","#00c000","#c000c0","#c00000","#0000c0"], by = H-66*u;
    bars.forEach((b,i)=>{ rect(g,i*W/7,by,W/7+1,48*u,b); rect(g,i*W/7,by+48*u,W/7+1,18*u,bars[6-i]+"66"); });
    const osd = (t,x,y,size,col,align="left")=>{ text(g,t,x+3*u,y+3*u,size,"#000000",'"VT323", monospace',align); text(g,t,x,y,size,col,'"VT323", monospace',align); };
    osd("▶ PLAY",38*u,70*u,48*u,"#ffffff"); osd("SP",38*u,114*u,38*u,"#ffffff"); osd("0:42:17",W-38*u,70*u,48*u,"#ffffff","right"); osd("CH 03",W-38*u,H-92*u,40*u,"#ffffff","right"); osd("PM 4:20",38*u,H-128*u,40*u,"#ffffff"); osd("DEC. 21 1994",38*u,H-90*u,40*u,"#ffffff");
    g.save(); g.globalAlpha *= o.noise;
    for(let y=0;y<H;y+=5*u) rect(g,0,y,W,1.4*u,"#00000055");
    for(const [y,tall,n] of [[H*.13,16,90],[H*.47,18,80]]){ rect(g,0,y-tall*u/2,W,tall*u,"#ffffff14"); for(let i=0;i<n;i++) rect(g,r()*W,y+(r()-.5)*tall*u,(8+r()*60)*u,(1+r()*2.4)*u,["#ffffffbb","#ff5a7a88","#5ae0ff88"][i%3]); }
    for(let i=0;i<900;i++) rect(g,r()*W,r()*H,2*u,2*u,"#ffffff30");
    g.restore();
  },

  /* sky and a grassy cross-section, drawn from the same tiles as the world below it */
  blocks(g,W,H,c,u,r,o,M){ window.DTLCalm.WORLD.blocks(g,W,H,c,u,H,M); },

  /* an overworld vista: two mountain ranges, a castle, forests, a widening river and road */
  hero(g,W,H,c,u,r,o,M){
    rect(g,0,0,W,H,lin(g,0,0,0,H,[[0,mix(c.bg,"#4f9fe8",.62)],[.36,mix(c.bg,"#a8dcff",.6)],[.52,mix(c.accent,"#fff3c4",.72)],[.7,c.bg]]));
    glow(g,W*.17,H*.17,310*u,"#fff2b0","cc"); disc(g,W*.17,H*.17,50*u,"#fffbe6");
    for(const [x,y,s,a] of [[.06,.1,44,.85],[.34,.19,28,.6],[.6,.08,38,.75],[.93,.22,50,.85]]) puff(g,W*x,H*y,s*u,a);
    for(const [x,y,s] of [[.28,.24,13],[.31,.215,10],[.72,.17,11]]) curve(g,[[W*x-s*u,H*y-4*u],[W*x-s*u*.4,H*y-8*u],[W*x,H*y],[W*x+s*u*.4,H*y-8*u],[W*x+s*u,H*y-4*u]],"#3a4a6a99",2.4*u);
    massif(g,W,H,r,u,{ base:.57, amp:.21, span:230, col:mix(c.bg,"#7d9cc4",.66), shade:"#0000001e", snow:"#ffffffdd" });
    massif(g,W,H,r,u,{ base:.62, amp:.12, span:180, col:mix(c.bg,"#5f82a8",.62), shade:"#00000022" });

    const castle = (x,y)=>{ const stone = mix(c.bg,"#8c93a8",.75), dark = mix(c.bg,"#545c74",.75), roof = mix(c.accent2,"#7a2a2a",.35);
      const block = (dx,w,h)=>{ rect(g,x+dx*u,y-h*u,w*u,h*u+8*u,stone); rect(g,x+(dx+w*.66)*u,y-h*u,w*.34*u,h*u+8*u,dark); };
      const merlons = (dx,w,h)=>{ for(let k=0;k+10<=w;k+=17) rect(g,x+(dx+k)*u,y-(h+11)*u,10*u,12*u,stone); };
      block(-70,140,66); merlons(-69,140,66);
      block(-28,56,108); merlons(-27,58,108);
      for(const [dx,w,h] of [[-100,36,118],[64,36,136],[-12,30,178]]){ block(dx,w,h);
        shape(g,[[x+(dx-7)*u,y-h*u],[x+(dx+w/2)*u,y-(h+60)*u],[x+(dx+w+7)*u,y-h*u]],roof); curve(g,[[x+(dx+w/2)*u,y-(h+60)*u],[x+(dx+w/2)*u,y-(h+84)*u]],"#3a3a44",2.4*u); shape(g,[[x+(dx+w/2)*u,y-(h+84)*u],[x+(dx+w/2+24)*u,y-(h+77)*u],[x+(dx+w/2)*u,y-(h+69)*u]],c.accent);
        for(let k=0;k<2;k++){ g.beginPath(); g.roundRect(x+(dx+w/2-5)*u,y-(h-26-k*40)*u,10*u,17*u,[5*u,5*u,0,0]); g.fillStyle = "#ffdf8a"; g.fill(); } }
      for(const dx of [-52,44]) rect(g,x+dx*u,y-44*u,8*u,14*u,"#ffdf8a");
      g.beginPath(); g.roundRect(x-19*u,y-44*u,38*u,52*u,[19*u,19*u,0,0]); g.fillStyle = "#3a2a20"; g.fill(); for(const dx of [-8,0,8]) rect(g,x+dx*u,y-38*u,2*u,46*u,"#00000066"); };
    hill(g,W,H,H*.6,H*.52,H*.68,H*.57,lin(g,0,H*.52,0,H*.75,[[0,mix(c.bg,"#9cc45f",.55)],[1,mix(c.bg,"#5f8f48",.5)]]));
    const river = [[W*.37,H*.6],[W*.56,H*.72],[W*.1,H*.84],[W*.3,H*1.04]], at = M ? M.R.cx/W : .83, road = [[W*at,H*.607],[W*(at-.08),H*.7],[W*Math.min(.99,at+.08),H*.82],[W*at,H*1.04]];
    const trail = [[river,120*u],[road,80*u]].map(([p,w])=>Array.from({length:61},(_,n)=>{ const t = n/60, m = 1-t, at = i=>m*m*m*p[0][i]+3*m*m*t*p[1][i]+3*m*t*t*p[2][i]+t*t*t*p[3][i]; return [at(0),at(1),w*t*t/2+6*u]; })).flat();
    /* trees keep off the water, the road and the castle */
    const woods = (n,top,range,col,lit)=>{ const list = Array.from({length:n},(_,i)=>{ const side = i%2, x = side?r()*W*.28:W-r()*W*.28; return [x,H*(top+r()*range)]; }).sort((a,b)=>a[1]-b[1]);
      for(const [x,y] of list){ const h = (20+(y/H-.6)*170)*u; if(Math.abs(x-road[0][0])<130*u+h*.3 && y-h<road[0][1]+12*u) continue; if(trail.some(([px,py,half])=>py>y-h*.6 && py<y+8*u && Math.abs(px-x)<half+h*.28)) continue; pine(g,x,y,h,col,lit); } };
    woods(70,.62,.1,mix(c.bg,"#35603a",.7),mix(c.bg,"#4f7f48",.7));
    { const [x,y] = road[0]; shape(g,[[x-176*u,y+46*u],[x-132*u,y+14*u],[x-112*u,y-4*u],[x-40*u,y-2*u],[x+66*u,y-5*u],[x+116*u,y+2*u],[x+138*u,y+22*u],[x+184*u,y+48*u]],mix(c.bg,"#7a735f",.62));
      for(const [dx,dy,len] of [[-140,26,44],[-96,12,30],[70,14,52],[110,30,40],[-60,30,34],[30,32,48]]) curve(g,[[x+dx*u,y+dy*u],[x+(dx+len*.5)*u,y+(dy+5)*u],[x+(dx+len)*u,y+(dy+2)*u]],"#00000033",2.4*u); }
    hill(g,W,H,H*.73,H*.81,H*.63,H*.75,lin(g,0,H*.68,0,H,[[0,mix(c.bg,"#78a84c",.5)],[1,c.bg]]));
    ribbon(g,...river,6*u,120*u,"#3f93c4"); ribbon(g,...river,2*u,86*u,"#64bade");
    ribbon(g,...road,14*u,78*u,mix("#d9bf82","#7a5a30",.2)); ribbon(g,...road,9*u,58*u,"#e3cc92");
    castle(road[0][0], road[0][1]+2*u);
    woods(60,.76,.26,mix(c.bg,"#1f4a2c",.72),mix(c.bg,"#336a3c",.72));
  },

  /* a personalised profile page: tiled stars, a banner, friends, comments and a music player */
  profile(g,W,H,c,u,r){
    const t = 130*u, V = "Verdana, Geneva, sans-serif";
    for(let j=0,y=0;y<H;y+=t,j++) for(let x=(j%2)*t/2;x<W;x+=t){ starShape(g,x+36*u,y+40*u,19*u,c.accent+"44"); starShape(g,x+36*u,y+40*u,8*u,"#ffffff99"); text(g,"♥",x+98*u,y+106*u,28*u,c.accent2+"66","sans-serif","center"); }
    for(let i=0;i<22;i++){ const x = r()*W, y = r()*H, s = (7+r()*12)*u; shape(g,[[x,y-s],[x+s*.22,y-s*.22],[x+s,y],[x+s*.22,y+s*.22],[x,y+s],[x-s*.22,y+s*.22],[x-s,y],[x-s*.22,y-s*.22]],"#ffffffdd"); }
    rect(g,0,0,W,48*u,lin(g,0,0,0,48*u,[[0,mix(c.accent,"#ffffff",.25)],[1,c.accent]])); text(g,"MySpot",18*u,33*u,27*u,"#ffffff","bold "+V.split(",")[0]); text(g,"Home | Browse | Search | Mail | Blog | Music",146*u,31*u,19*u,"#ffffffdd",V);
    const box = (x,y,w,h,title)=>{ rect(g,x+7*u,y+8*u,w,h,"#00000030"); rect(g,x,y,w,h,c.panel); rect(g,x,y,w,36*u,c.accent2); text(g,title,x+12*u,y+25*u,19*u,"#1a1a1a","bold Verdana"); g.strokeStyle = c.accent2; g.lineWidth = 3*u; g.strokeRect(x,y,w,h); };
    const face = (x,y,s,i)=>{ const tone = ["#f2c29a","#c98e62","#f7d3b0","#9a6a48"][i%4], hair = ["#3a2418","#e0b040","#1a1a1a","#b8402a"][(i*3)%4]; rect(g,x,y,s,s,[c.accent,c.accent2,"#66bb88","#b480d8"][i%4]+"dd"); disc(g,x+s*.5,y+s*.42,s*.3,hair); disc(g,x+s*.5,y+s*.5,s*.24,tone); g.beginPath(); g.ellipse(x+s*.5,y+s,s*.36,s*.22,0,Math.PI,TAU); g.fillStyle = "#ffffff"; g.fill(); disc(g,x+s*.42,y+s*.48,s*.03,"#222"); disc(g,x+s*.58,y+s*.48,s*.03,"#222"); curve(g,[[x+s*.42,y+s*.59],[x+s*.5,y+s*.63],[x+s*.58,y+s*.59]],"#8a3a30",s*.035); g.strokeStyle = "#ffffff"; g.lineWidth = 2*u; g.strokeRect(x,y,s,s); };
    const fx = 22*u, fy = H*.12; box(fx,fy,262*u,356*u,"Top 8 Friends");
    ["xXsamXx","DJ Mo","kat","~jess~","tom","R0b","luna","mike!"].forEach((n,i)=>{ const x = fx+22*u+(i%2)*126*u, y = fy+48*u+Math.floor(i/2)*76*u; face(x+18*u,y,54*u,i); text(g,n,x+45*u,y+70*u,14*u,c.accent,V,"center"); });
    const cx = W-312*u, cy = H*.5; box(cx,cy,290*u,292*u,"Profile Comments");
    [["kat","thanks 4 the add!!"],["tom","u r on a streak :)"],["luna","nice layout!"],["DJ Mo","check my new song <3"]].forEach(([who,say],i)=>{ const y = cy+50*u+i*60*u; face(cx+12*u,y,44*u,[2,4,6,1][i]); text(g,who,cx+68*u,y+17*u,16*u,c.accent,"bold Verdana"); text(g,say,cx+68*u,y+40*u,17*u,c.text,V); rect(g,cx+12*u,y+51*u,266*u,1*u,c.accent2+"66"); });
    const mx = 40*u, my = H*.8; box(mx,my,310*u,122*u,"♫ Now playing"); text(g,"daily grind (acoustic)",mx+16*u,my+62*u,18*u,c.text,V);
    rect(g,mx+16*u,my+76*u,278*u,8*u,"#00000022"); rect(g,mx+16*u,my+76*u,168*u,8*u,c.accent); disc(g,mx+184*u,my+80*u,9*u,c.accent);
    const tri = (x,d)=>shape(g,[[x,my+96*u],[x+d*13*u,my+105*u],[x,my+114*u]],c.text); tri(mx+108*u,-1); tri(mx+121*u,-1); for(const x of [146,157]) rect(g,mx+x*u,my+96*u,6*u,18*u,c.text); tri(mx+188*u,1); tri(mx+201*u,1);
  },

  /* a cabinet screen: score line, marquee lamps, the invading ranks, shields and the cannon */
  arcade(g,W,H,c,u,r){
    glow(g,W/2,H*.42,Math.max(W,H)*.6,c.accent2,"2a");
    for(let i=0;i<150;i++){ g.save(); g.globalAlpha *= .2+r()*.6; rect(g,r()*W,r()*H,2.6*u,2.6*u,"#ffffff"); g.restore(); }
    const lamp = (x,y,col)=>{ glow(g,x,y,22*u,col,"77"); disc(g,x,y,8*u,col); disc(g,x-2.4*u,y-2.4*u,2.4*u,"#ffffffcc"); };
    for(let x=24*u,i=0;x<W;x+=48*u,i++){ lamp(x,22*u,i%2?c.accent2:c.accent); lamp(x,H-22*u,i%2?c.accent:c.accent2); }
    const PIX = '"Press Start 2P", "VT323", monospace';
    text(g,"SCORE 004210",34*u,86*u,24*u,"#ffffff",PIX); text(g,"HI 999990",W-34*u,86*u,24*u,c.accent,PIX,"right");
    const ALIEN = [["...####...",".########.","##########","##..##..##","##########","..##..##..",".##.##.##.","##......##"],INVADER,[".....##.....","....####....","...######...","..##.##.##..","..########..","....#..#....","...#.##.#...","..#.#..#.#.."]];
    const colours = [c.accent2,"#4ef0d0","#ff4fb4",c.accent];
    const step = 92*u, n = Math.floor((W-60*u)/step), x0 = (W-n*step)/2, hit = Math.floor(n/2), aim = x0+hit*step+step/2, struck = 122*u+3*70*u+22*u;
    for(let row=0;row<4;row++){ const rows = ALIEN[row===0?2:row<3?1:0];
      for(let i=0;i<n;i++){ if(row===3 && i===hit) continue; const x = x0+i*step+(step-rows[0].length*5.2*u)/2, y = 122*u+row*70*u; glow(g,x+28*u,y+20*u,44*u,colours[row],"22"); g.save(); g.globalAlpha *= row>1?.75:1; sprite(g,rows,x,y,5.2*u,colours[row]); g.restore(); } }
    const SHIELD = ["....##########....","..##############..",".################.","##################","##################","##################","######......######","#####........#####","####..........####"];
    for(const x of [.09,.3,.7,.91]){ const sx = W*x-54*u; art(g,SHIELD,sx,H*.77,6*u,{"#":"#3ddc5a"}); for(let k=0;k<10;k++) rect(g,sx+Math.floor(r()*17)*6*u,H*.77+Math.floor(r()*5)*6*u,6*u,6*u,mix(c.bg,"#000000",.2)); }
    art(g,["......#......",".....###.....",".....###.....",".###########.","#############","#############","#############"],aim-6.5*7.4*u,H*.905,7.4*u,{"#":c.accent});
    for(let y=struck+70*u;y<H*.88;y+=64*u){ glow(g,aim,y+12*u,20*u,"#ffffff","66"); rect(g,aim-3.5*u,y,7*u,24*u,"#ffffff"); }
    for(let k=0;k<10;k++){ const a = k/10*TAU; curve(g,[[aim+Math.cos(a)*10*u,struck+Math.sin(a)*10*u],[aim+Math.cos(a)*(24+k%2*12)*u,struck+Math.sin(a)*(24+k%2*12)*u]],k%2?c.accent:"#ff4fb4",5*u,"butt"); }
    g.save(); g.globalAlpha *= .5; for(let y=0;y<H;y+=5*u) rect(g,0,y,W,1.4*u,"#ffffff1c"); g.restore();
  },

  /* a phone's wallpaper: ribbons, pixel flowers and hearts, a butterfly, status bar and soft keys */
  flip(g,W,H,c,u,r){
    rect(g,0,0,W,H,lin(g,0,0,W,H,[[0,mix(c.bg,"#ffffff",.35)],[.5,c.bg],[1,mix(c.bg,"#000000",.5)]]));
    for(let k=0;k<5;k++){ const col = k%2 ? "#ffffff" : c.accent; ribbon(g,[-40,H*(.22+k*.13)],[W*.34,H*(k*.11)],[W*.62,H*(.5+k*.11)],[W+40,H*(.1+k*.15)],(3+k*2)*u,(22+k*12)*u,lin(g,0,0,W,0,[[0,col+"10"],[.5,col+"55"],[1,col+"10"]])); }
    const px = 10*u, ground = x => H-150*u - Math.round((Math.sin(x/(260*u))*38+Math.sin(x/(97*u))*12)*u/px)*px;
    for(let x=0;x<W;x+=px){ const y = ground(x+400*u)-70*u; rect(g,x,y,px+1,H-y,mix(c.accent,"#2c4a36",.6)); }
    for(let x=0;x<W;x+=px){ const y = ground(x); rect(g,x,y,px+1,H-y,"#4f8a3c"); rect(g,x,y,px+1,px,"#7fbf52"); if(r()>.7) rect(g,x,y+px*(2+Math.floor(r()*5)),px,px,"#3c6e2e"); }
    const FLOWER = [".ppp.","ppypp",".ppp.","..s..",".ss..","..s.."];
    for(let i=0,x=60*u;x<W;x+=(90+r()*190)*u,i++) art(g,FLOWER,x,ground(x+2*px)-5*px,px*.9,{ p:["#ffffff","#ff8ac0","#ffd23f"][i%3], y:"#ff9a2a", s:"#2f6a2a" });
    const tx = W*.88, ty = ground(tx);
    rect(g,tx-px*1.5,ty-px*11,px*3,px*12,"#6b4a2f");
    for(const [dx,dy,w] of [[-4,-20,8],[-7,-18,14],[-9,-16,18],[-9,-14,18],[-8,-12,16],[-5,-10,10]]){ rect(g,tx+dx*px,ty+dy*px,w*px,px*2+1,"#3f7f2c"); for(let k=0;k<w;k+=3) if(r()>.4) rect(g,tx+(dx+k)*px,ty+dy*px,px,px,"#6fae46"); }
    art(g,["kk.......kk","kpk.....kpk",".kppk.kppk.","kpwwpkpwwpk",".kppppppk..","kpppkkkpppk","kppk.k.kppk",".kk..k..kk."],W*.13,ground(W*.13)-120*u,5*u,{k:"#000000aa",p:c.accent,w:"#ffffff"});

    const PIX = '"Silkscreen", monospace';
    rect(g,0,0,W,60*u,"#000000b0"); for(let i=0;i<5;i++) rect(g,(24+i*16)*u,(44-i*7)*u,11*u,(8+i*7)*u,"#ffffff");
    text(g,"4:20 PM",W/2,42*u,30*u,"#ffffff",PIX,"center"); g.strokeStyle = "#ffffff"; g.lineWidth = 3*u; g.strokeRect(W-94*u,18*u,62*u,26*u); rect(g,W-30*u,25*u,7*u,12*u,"#ffffff"); for(let i=0;i<3;i++) rect(g,W-89*u+i*19*u,23*u,15*u,16*u,"#7dff7d");
    rect(g,0,H-66*u,W,66*u,"#000000b0"); rect(g,0,H-66*u,W,2*u,"#ffffff55"); text(g,"Options",26*u,H-22*u,32*u,"#ffffff",PIX); text(g,"Back",W-26*u,H-22*u,32*u,"#ffffff",PIX,"right"); ring(g,W/2,H-32*u,20*u,"#ffffff",3*u); disc(g,W/2,H-32*u,9*u,"#ffffff");
  },

  /* a 2002 desktop mid-conversation: a buddy list, chat windows, an away note and the taskbar */
  buddy(g,W,H,c,u,r){
    const T = "Tahoma, Verdana, sans-serif";
    rect(g,0,0,W,H,lin(g,0,0,0,H,[[0,mix(c.bg,"#ffffff",.35)],[.7,c.bg],[1,mix(c.bg,"#000000",.2)]]));
    const win = (x,y,w,h,title)=>{ rrect(g,x+8*u,y+10*u,w,h,12*u,"#00000035"); rrect(g,x,y,w,h,[12*u,12*u,4*u,4*u],mix(c.accent,"#ffffff",.08));
      rrect(g,x,y,w,38*u,[12*u,12*u,0,0],lin(g,0,y,0,y+38*u,[[0,mix(c.accent,"#ffffff",.45)],[.2,c.accent],[1,mix(c.accent,"#000000",.18)]]));
      text(g,title,x+14*u,y+26*u,19*u,"#ffffff","bold Tahoma");
      [["#e0553a","×"],["#3f7fe0","□"],["#3f7fe0","_"]].forEach(([col,s],i)=>{ const bx = x+w-34*u-i*30*u; rrect(g,bx,y+7*u,25*u,24*u,5*u,col,"#ffffffcc",1.6*u); text(g,s,bx+12.5*u,y+25*u,19*u,"#ffffff",T,"center"); });
      rect(g,x+5*u,y+38*u,w-10*u,h-43*u,"#ffffff"); };
    const chat = (x,y,w,h,title,lines)=>{ win(x,y,w,h,title);
      lines.forEach(([who,say],i)=>{ const ly = y+66*u+i*29*u; if(ly > y+h-58*u) return; text(g,who+":",x+18*u,ly,18*u,who==="me"?"#1a4ac0":"#c02a2a","bold Tahoma"); text(g,say,x+25*u+g.measureText(who+":").width,ly,18*u,"#222",T); });
      rect(g,x+5*u,y+h-48*u,w-10*u,1.6*u,"#b8c4d8"); rrect(g,x+14*u,y+h-40*u,w-106*u,28*u,4*u,"#ffffff","#9aa8c0",1.6*u); rrect(g,x+w-82*u,y+h-40*u,68*u,28*u,6*u,lin(g,0,y+h-40*u,0,y+h-12*u,[[0,"#ffffff"],[1,"#d0dcf0"]]),"#5a78b0",1.6*u); text(g,"Send",x+w-48*u,y+h-20*u,17*u,"#123",T,"center"); };
    const lx = W-306*u, ly = 40*u; win(lx,ly,274*u,474*u,"Buddy List");
    rect(g,lx+5*u,ly+38*u,264*u,40*u,"#eaf1ff"); disc(g,lx+24*u,ly+58*u,9*u,"#2fbf4a"); text(g,"me  (online)",lx+42*u,ly+65*u,18*u,"#123","bold Tahoma");
    [["▾ Buddies (4/4)",0],["skaterboi04",1],["xo_kat_ox",1],["Jdizzle",1],["mom_at_work",2],["▾ Band (2/2)",0],["drumz4life",1],["bassline_b",1],["▸ Offline (5)",0]].forEach(([n,s],i)=>{ const y = ly+108*u+i*40*u; if(!s){ text(g,n,lx+18*u,y,18*u,"#1a3a80","bold Tahoma"); rect(g,lx+14*u,y+10*u,246*u,1.4*u,"#d0d8ea"); return; } disc(g,lx+38*u,y-6*u,8*u,s===1?"#2fbf4a":"#f2b01e"); disc(g,lx+35.5*u,y-8.5*u,2.6*u,"#ffffffaa"); text(g,n+(s===2?"  (away)":""),lx+56*u,y,18*u,s===2?"#777":"#222",T); });
    chat(30*u,H*.07,434*u,286*u,"xo_kat_ox - Instant Message",[["kat","heyyy u there??"],["me","ya just finishing stuff"],["kat","ur still on that streak?"],["me","yup :D"],["kat","ok show off lol"],["me","brb"]]);
    chat(64*u,H*.66,392*u,208*u,"drumz4life",[["drumz","practice @ 7?"],["me","after my list"],["drumz","k. g2g"]]);
    g.save(); g.translate(W-190*u,H*.73); g.rotate(-.05); rect(g,-144*u,-62*u,300*u,138*u,"#00000030"); rect(g,-150*u,-70*u,300*u,138*u,"#fff1a8"); rect(g,-40*u,-80*u,80*u,22*u,"#ffffff99"); text(g,"~ away message ~",0,-24*u,23*u,"#5a4a10",'"Comic Sans MS", "Comic Neue", cursive',"center"); text(g,"brb, dinner",0,18*u,24*u,"#111",'"Comic Sans MS", "Comic Neue", cursive',"center"); text(g,"(^_^)v",0,50*u,22*u,"#111",T,"center"); g.restore();
    const bar = H-52*u; rect(g,0,bar,W,52*u,lin(g,0,bar,0,H,[[0,mix(c.accent,"#ffffff",.4)],[.15,c.accent],[1,mix(c.accent,"#000000",.2)]]));
    rrect(g,0,bar,152*u,52*u,[0,24*u,24*u,0],lin(g,0,bar,0,H,[[0,"#6fd06f"],[.2,"#3aa63f"],[1,"#1f7a2a"]])); art(g,["rr.gg","rr.gg",".....","bb.yy","bb.yy"],22*u,bar+14*u,4.6*u,{r:"#ff6a3a",g:"#8fe04a",b:"#4aa8ff",y:"#ffd23f"}); text(g,"start",58*u,bar+36*u,29*u,"#ffffff",'italic "Trebuchet MS"');
    for(const [x,t] of [[168,"xo_kat_ox"],[364,"Buddy List"]]){ rrect(g,x*u,bar+9*u,186*u,35*u,6*u,"#ffffff2e","#ffffff55",1.4*u); disc(g,(x+22)*u,bar+26*u,8*u,"#ffd23f"); text(g,t,(x+40)*u,bar+33*u,19*u,"#ffffff",T); }
    text(g,"4:20 PM",W-22*u,bar+33*u,20*u,"#ffffff",T,"right");
  },

  /* a desk with cassettes, a record, headphones and a loose coil of tape */
  mixtape(g,W,H,c,u,r){
    for(let y=0,j=0;y<H;y+=62*u,j++){ rect(g,0,y,W,62*u+1,mix(c.bg,"#000000",r()*.2)); for(let i=0;i<7;i++){ const x = r()*W, yy = y+8*u+r()*48*u, len = (90+r()*260)*u; curve(g,[[x,yy],[x+len*.5,yy+(r()-.5)*7*u],[x+len,yy]],i%2?"#ffffff12":"#00000030",(1+r())*u); } rect(g,0,y,W,2.4*u,"#00000066"); rect(g,0,y+2.4*u,W,1.2*u,"#ffffff10"); }
    glow(g,W*.5,H*.3,Math.max(W,H)*.7,"#ffdca0","16");
    const tape = (x,y,s,a,label,stripe)=>{ g.save(); g.translate(x,y); g.rotate(a); const w = 380*s*u, h = 240*s*u;
      rrect(g,-w/2+12*u,-h/2+15*u,w,h,18*u,"#00000066"); rrect(g,-w/2,-h/2,w,h,18*u,lin(g,0,-h/2,0,h/2,[[0,"#3c3c44"],[1,"#222228"]]),"#62626c",3*u);
      rrect(g,-w*.43,-h*.4,w*.86,h*.62,9*u,c.panel); rect(g,-w*.43,-h*.13,w*.86,h*.08,stripe); rect(g,-w*.43,-h*.03,w*.86,h*.05,mix(stripe,"#ffffff",.35)); text(g,label,0,-h*.2,31*s*u,c.text,'"Permanent Marker", cursive',"center"); text(g,"A",-w*.37,-h*.24,28*s*u,stripe,"bold sans-serif","center");
      rrect(g,-w*.29,-h*.04,w*.58,h*.22,h*.11,"#15151a"); for(const [dx,reel] of [[-w*.19,.1],[w*.19,.05]]){ disc(g,dx,h*.07,h*(.075+reel*.3),"#3a2416"); disc(g,dx,h*.07,h*.085,"#f2f2f2"); disc(g,dx,h*.07,h*.042,"#222"); for(let k=0;k<6;k++){ const t = k/6*TAU; disc(g,dx+Math.cos(t)*h*.062,h*.07+Math.sin(t)*h*.062,h*.014,"#222"); } }
      shape(g,[[-w*.3,h/2],[-w*.24,h*.28],[w*.24,h*.28],[w*.3,h/2]],"#17171b"); for(const dx of [-.17,-.06,.06,.17]) disc(g,w*dx,h*.39,6*s*u,"#000");
      for(const [dx,dy] of [[-.45,-.43],[.45,-.43],[-.45,.43],[.45,.43]]){ disc(g,w*dx,h*dy,6*s*u,"#9a9aa4"); curve(g,[[w*dx-4*s*u,h*dy],[w*dx+4*s*u,h*dy]],"#333",1.6*u); }
      g.restore(); };
    const coil = (pts)=>{ g.beginPath(); g.moveTo(...pts[0]); for(let i=1;i<pts.length;i+=3) g.bezierCurveTo(...pts[i],...pts[i+1],...pts[i+2]); g.strokeStyle = "#5a3820"; g.lineWidth = 6*u; g.lineCap = "round"; g.stroke(); g.strokeStyle = "#c08a5a55"; g.lineWidth = 1.6*u; g.stroke(); };
    coil([[W*.09,H*.2],[W*.2,H*.27],[W*.02,H*.31],[W*.09,H*.37],[W*.17,H*.43],[W*.21,H*.33],[W*.13,H*.34],[W*.04,H*.36],[W*.03,H*.46],[W*.12,H*.49]]);
    tape(W*.09,H*.13,1,-.28,"summer mix",c.accent); tape(W*.92,H*.24,.9,.36,"road trip",c.accent2);
    const x = W-90*u, y = H*.55; disc(g,x+10*u,y+14*u,160*u,"#00000055"); disc(g,x,y,160*u,"#121214"); for(let k=56;k<154;k+=6) ring(g,x,y,k*u,k%18<6?"#ffffff24":"#ffffff10",1.4*u);
    for(const a of [-.9,2.2]){ g.beginPath(); g.moveTo(x,y); g.arc(x,y,156*u,a,a+.45); g.closePath(); g.fillStyle = "#ffffff10"; g.fill(); }
    disc(g,x,y,54*u,c.accent); ring(g,x,y,44*u,"#ffffff55",2*u); text(g,"SIDE A",x,y-20*u,17*u,"#ffffff","bold sans-serif","center"); disc(g,x,y,7*u,"#eee");
    const hx = 150*u, hy = H*.66;
    g.beginPath(); g.moveTo(hx+88*u,hy+68*u); g.bezierCurveTo(hx+96*u,hy+170*u,hx+190*u,hy+40*u,hx+236*u,hy+112*u); g.strokeStyle = "#1a1a1e"; g.lineWidth = 6*u; g.lineCap = "round"; g.stroke();
    g.save(); g.translate(hx+236*u,hy+112*u); g.rotate(1); rrect(g,-4*u,-9*u,34*u,18*u,6*u,"#202026","#4a4a54",2*u); rect(g,30*u,-4*u,22*u,8*u,"#c9ccd2"); rect(g,40*u,-4*u,3*u,8*u,"#333"); g.restore();
    curve(g,Array.from({length:21},(_,i)=>{ const t = Math.PI+i/20*Math.PI; return [hx+Math.cos(t)*88*u,hy+Math.sin(t)*96*u]; }),"#1a1a1e",18*u); curve(g,Array.from({length:21},(_,i)=>{ const t = Math.PI+i/20*Math.PI; return [hx+Math.cos(t)*88*u,hy+Math.sin(t)*96*u]; }),"#6a6a74",5*u);
    for(const d of [-1,1]){ rrect(g,hx+d*88*u-30*u,hy-22*u,60*u,92*u,26*u,"#202026","#4a4a54",3*u); rrect(g,hx+d*88*u-19*u,hy-9*u,38*u,66*u,18*u,c.accent); }
    tape(W*.08,H*.87,1.02,.2,"for you",c.accent2); tape(W*.9,H*.87,1,-.16,"daily hits vol.21",c.accent);
  }
};

/* scenes with something that gets bigger the longer you keep going */
const MILESTONES = [1,3,7,14,21,30,45,60,90];
function streakNow(){
  if(!window.state?.logs && typeof state === "undefined") return 0;
  return DTLPlan.dayStreak(toISODate(curDate), 120);
}
const levelNow = ()=>{ const s = streakNow(); return MILESTONES.filter(m=>s>=m).length; };
/* the two strips of page either side of the cards, in canvas coordinates; null when there's no room */
function margins(W,k){
  const wrap = document.querySelector(".wrap");
  if(!wrap) return null;
  const box = wrap.getBoundingClientRect(), left = (W - W*k)/2;
  const l = (box.left + 14*k - left)/k, r = (box.right - 14*k - left)/k;
  const lw = Math.max(0,l), rw = Math.max(0,W-r);
  if(Math.min(lw,rw) < 150) return null;
  return { L:{ w:lw, cx:lw/2 }, R:{ w:rw, cx:r+rw/2 }, level:levelNow() };
}

/* five backgrounds for every look; the first, quiet one is the default */
const MODES = { calm:"Calm", pattern:"Pattern", soft:"Soft scene", full:"Full scene", plain:"Plain colour" };
const modeOf = skin => MODES[skin.element?.("background")] ? skin.element("background") : "calm";
/* H is the whole page; view is one screen of it (the same thing on a slide). Returns the colour
   the page should continue in below the painting. */
function paint(g,W,H,skin,c,view=H,M=null){
  const C = window.DTLCalm, mode = modeOf(skin), id = skin.id, world = C.WORLD[id];
  const u = Math.min(W,view)/1000;
  let seed = 1234;
  const r = ()=>{ seed = seed*16807 % 2147483647; return (seed-1)/2147483646; };
  if(id !== "classic") rect(g,0,0,W,H,lin(g,0,0,0,H,[[0,c.bg],[1,mode==="plain" ? c.bg2 : c.bg]]));
  if(mode === "plain") return id==="classic" ? null : c.bg2;
  const tall = H > view*1.02, veil = a => { g.save(); g.globalAlpha = a; rect(g,0,0,W,H,id==="blocks" ? "#1d2733" : c.bg); g.restore(); };
  let below = null;
  g.save();
  g.globalAlpha = skin.opts.texture ?? 1;
  if(mode === "pattern") C.pattern(g,W,H,c,u,id);
  else if(mode === "calm"){
    if(id === "blocks"){ C.CALM.blocks(g,W,H,c,u,r); below = "#232a33"; }
    else {
      /* looks that tile run the whole page; the rest draw one screen, then carry on below */
      const surfaceH = C.SCROLLS.includes(id) && !world ? H : view;
      C.CALM[id]?.(g,W,surfaceH,c,u,r,skin.opts);
      if(world && tall){ g.save(); g.globalAlpha *= .3; below = world(g,W,H,c,u,view); g.restore(); }
    }

  }else{
    if(id === "blocks") below = world(g,W,H,c,u,view,M);
    else {
      const surfaceH = C.SCROLLS.includes(id) && !world ? H : view;
      SCENES[id]?.(g,W,surfaceH,c,u,r,skin.opts,M);
      if(world && tall) below = world(g,W,H,c,u,view);
    }
    if(mode === "soft") veil(.58);
  }
  g.restore();
  return below;
}

/* the same scenery, behind the page */
const canvas = document.createElement("canvas");
canvas.id = "sceneBg";
canvas.setAttribute("aria-hidden","true");
document.body.prepend(canvas);
let timer = 0, drawn = "", grown = 0;
/* redraw when ticking something off reaches the next milestone */
document.addEventListener("click", e=>{ if(e.target.closest(".chk")) setTimeout(()=>{ if(levelNow() !== grown) later(); }, 30); });
const pageHeight = ()=>{ const w = document.querySelector(".wrap"); return Math.min(9000, Math.ceil((w ? w.getBoundingClientRect().bottom + window.scrollY : 0) + 40)); };
/* 1 normally; below 1 while the editor shows the page in miniature between its margins */
const scale = ()=> Number(document.documentElement.style.getPropertyValue("--ed-k")) || 1;
function sizes(skin){
  const k = scale(), view = Math.round(window.innerHeight/k), mode = modeOf(skin);
  const scrolls = window.DTLCalm.SCROLLS.includes(skin.id) && mode !== "plain";
  return { k, W:document.documentElement.clientWidth, view, H:scrolls ? Math.max(view, Math.round(pageHeight()/k)) : view, scrolls };
}
async function draw(){
  const skin = S.current();
  canvas.hidden = skin.id === "classic";
  if(canvas.hidden){ document.documentElement.style.removeProperty("background"); return; }
  const run = ()=>{
    const now = S.current(), { k, W, H, view, scrolls } = sizes(now);
    canvas.width = W; canvas.height = H;
    canvas.style.position = scrolls ? "absolute" : "fixed";
    canvas.style.height = H*k+"px";
    canvas.style.width = k === 1 ? "" : W*k+"px";
    canvas.style.left = k === 1 ? "" : (W - W*k)/2+"px";
    const M = margins(W,k);
    const below = paint(canvas.getContext("2d"), W, H, now, now.colors, view, M);
    document.documentElement.style.background = scrolls && below ? below : "";
    drawn = [now.id,W,H].join(); grown = levelNow();
  };
  run();
  await S.loadFonts(skin);
  if(S.current().id === skin.id) run();
}
const later = ()=>{ clearTimeout(timer); timer = setTimeout(draw, 60); };
window.addEventListener("skinchange", later);
window.addEventListener("resize", later);
/* a longer or shorter page means a deeper or shallower world */
new ResizeObserver(()=>{
  const skin = S.current(); if(skin.id === "classic") return;
  const { W, H } = sizes(skin), [id,w,h] = drawn.split(",");
  if(id !== skin.id || +w !== W || Math.abs(+h - H) > 60) later();
}).observe(document.querySelector(".wrap") || document.body);
let shown = "";
const baseRender = window.render;
window.render = function(){ const r = baseRender.apply(this, arguments); const key = state.ui?.skin + JSON.stringify(state.skinStyle?.[state.ui?.skin]||{}) + levelNow(); if(key !== shown){ shown = key; later(); } return r; };
later();

window.DTLScenes = { paint, MODES, redraw:later };
})();
