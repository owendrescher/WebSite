/* Aesthetics. Each look declares what can be edited, derives its palette from those choices,
   and paints both the page (CSS variables + skins.css) and the recap slides (canvas). */
(function(){
"use strict";

/* ================= colour + drawing helpers ================= */
const rgb = h => [1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix = (a,b,t)=>{ const x = rgb(a), y = rgb(b); return "#"+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,"0")).join(""); };
const lum = h => { const [r,g,b] = rgb(h); return (r*299+g*587+b*114)/255000; };
/* black or white, whichever reads better on h */
const readable = h => contrast(h,"#111111") >= contrast(h,"#ffffff") ? "#111111" : "#ffffff";
const relative = h => rgb(h).map(v=>{ v /= 255; return v <= .03928 ? v/12.92 : Math.pow((v+.055)/1.055, 2.4); }).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i], 0);
const contrast = (a,b)=>{ const [x,y] = [relative(a), relative(b)].sort((m,n)=>n-m); return (x+.05)/(y+.05); };
/* a highlight colour that can safely be used for lettering on the given surface */
function legible(color, surface, text, min=4.6){
  for(const end of [text, readable(surface)]) for(let t=0; t<=1; t+=.1){ const c = mix(color, end, t); if(contrast(c, surface) >= min) return c; }
  return readable(surface);
}
/* whatever colours are picked, body and secondary text stay readable on the cards */
function safe(c){ c.text = legible(c.text, c.panel, c.text); c.muted = legible(c.muted, c.panel, c.text, 5.4); return c; }
function rng(seed){ return ()=>{ seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
function rr(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.roundRect(x,y,w,h,Math.max(0,Math.min(r,w/2,h/2))); }
const fill = (ctx,c)=>{ ctx.fillStyle = c; ctx.fill(); };
const stroke = (ctx,c,lw=2)=>{ ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.stroke(); };
const rect = (ctx,x,y,w,h,c)=>{ ctx.fillStyle = c; ctx.fillRect(x,y,w,h); };
const frame = (ctx,x,y,w,h,c,lw=2)=>{ ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.strokeRect(x,y,w,h); };
const circle = (ctx,x,y,r)=>{ ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); };
const poly = (ctx,pts)=>{ ctx.beginPath(); pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.closePath(); };
function grad(ctx,x0,y0,x1,y1,...stops){ const g = ctx.createLinearGradient(x0,y0,x1,y1); stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1||1),s)); return g; }
function orb(ctx,x,y,r,color){ const g = ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+"00"); ctx.fillStyle = g; ctx.fillRect(x-r,y-r,r*2,r*2); }
const chamfer = (ctx,x,y,w,h,c)=>poly(ctx,[[x+c,y],[x+w,y],[x+w,y+h-c],[x+w-c,y+h],[x,y+h],[x,y+c]]);
const diamond = (ctx,x,y,r)=>poly(ctx,[[x,y-r],[x+r,y],[x,y+r],[x-r,y]]);
function bevel(ctx,x,y,w,h,light,dark,n=4){ rect(ctx,x,y,w,n,light); rect(ctx,x,y,n,h,light); rect(ctx,x,y+h-n,w,n,dark); rect(ctx,x+w-n,y,n,h,dark); }
function tick(ctx,x,y,s,color,lw){ ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(x+s*.2,y+s*.52); ctx.lineTo(x+s*.42,y+s*.74); ctx.lineTo(x+s*.8,y+s*.26); ctx.stroke(); }
function heart(ctx,x,y,s){ ctx.beginPath(); ctx.moveTo(x+s/2,y+s*.92); ctx.bezierCurveTo(x-s*.3,y+s*.4,x+s*.1,y-s*.15,x+s/2,y+s*.25); ctx.bezierCurveTo(x+s*.9,y-s*.15,x+s*1.3,y+s*.4,x+s/2,y+s*.92); ctx.closePath(); }
function star(ctx,x,y,r){ poly(ctx,Array.from({length:10},(_,i)=>{ const a = -Math.PI/2+i*Math.PI/5, k = i%2?r*.45:r; return [x+Math.cos(a)*k, y+Math.sin(a)*k]; })); }
/* segmented bar used by several looks */
function segments(ctx,x,y,w,h,p,n,gap,on,off){ const cw = (w-gap*(n-1))/n; for(let i=0;i<n;i++) rect(ctx,x+i*(cw+gap),y,cw,h,i < Math.round(p*n) ? on : off); }
/* a slightly wobbly pen line */
function sketch(ctx,pts,color,lw,seed){
  const r = rng(seed); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = "round";
  for(let pass=0; pass<2; pass++){
    ctx.beginPath();
    pts.forEach(([x,y],i)=>{
      const jx = x+(r()-.5)*5, jy = y+(r()-.5)*5;
      if(!i) return ctx.moveTo(jx,jy);
      const [px,py] = pts[i-1];
      ctx.quadraticCurveTo((px+x)/2+(r()-.5)*8,(py+y)/2+(r()-.5)*8,jx,jy);
    });
    ctx.stroke();
  }
}

/* ================= defaults every look can override ================= */
const base = {
  icons:"line", caps:false, headOffset:0, options:[],
  fill(ctx,W,H,c){ rect(ctx,0,0,W,H,grad(ctx,0,0,W,H,c.bg,c.bg2)); },
  panel(ctx,x,y,w,h,c){ rr(ctx,x,y,w,h,34); fill(ctx,c.panel); stroke(ctx,c.line); },
  box(ctx,x,y,s,done,c){ rr(ctx,x,y,s,s,s*.28); if(!done) return stroke(ctx,c.line,3); fill(ctx,c.accent); tick(ctx,x,y,s,readable(c.accent),s*.13); },
  bar(ctx,x,y,w,h,p,c){ rr(ctx,x,y,w,h,h/2); fill(ctx,c.line); if(p>0){ rr(ctx,x,y,Math.max(h,w*p),h,h/2); fill(ctx,grad(ctx,x,y,x+w,y,c.accent,c.accent2)); } },
  dial(ctx,cx,cy,r,p,c){ ctx.lineCap = "round"; circle(ctx,cx,cy,r); stroke(ctx,c.line,r*.16); if(p>0){ ctx.beginPath(); ctx.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+Math.PI*2*p); stroke(ctx,c.accent,r*.16); } },
  rule(ctx,x,y,w,c){ rect(ctx,x,y,90,6,c.accent); },
  derive(v){
    return { bg:v.bg, bg2:mix(v.bg,v.accent,.12), panel:v.panel, text:v.text, muted:mix(v.text,v.panel,.4), accent:v.accent, accent2:v.accent2 || mix(v.accent,v.text,.4), line:mix(v.text,v.panel,.75) };
  }
};
const dialBlocks = (n,size,round)=>function(ctx,cx,cy,r,p,c){
  for(let i=0;i<n;i++){ const a = -Math.PI/2+Math.PI*2*i/n, x = cx+Math.cos(a)*r, y = cy+Math.sin(a)*r, col = i < Math.round(p*n) ? c.accent : c.line;
    if(round){ circle(ctx,x,y,size/2); fill(ctx,col); } else rect(ctx,x-size/2,y-size/2,size,size,col); }
};
const font = (label, head, body=head, o={}) => ({ label, head, body, headScale:1, bodyScale:1, weightHead:700, weightBody:500, ...o });
const preset = (name, v) => ({ name, v });
const P = (bg,panel,text,accent,accent2) => ({ bg,panel,text,accent,accent2 });
/* ruleWidth: how wide a look's title rule really draws, when that is not the span it is given */
const skin = o => ({ ...base, ...(o.rule ? {} : { ruleWidth:()=>90 }), ...o });

/* ================= the looks ================= */
const SKINS = [
  skin({ id:"classic", name:"Classic", blurb:"The original look, tuned in Theme Studio.",
    words:{ recap:"Daily Recap", done:"Completed", stats:"The numbers", quests:"Quests & week", journal:"Journal", media:"From today" },
    fonts:[font("Space Grotesk",'"Space Grotesk", "Segoe UI", sans-serif')], slots:[], presets:[preset("Theme Studio",{})] }),

  skin({ id:"stoic", name:"Stoa", era:"ancient Athens", blurb:"Marble, carved capitals, bronze, a temple.", icons:"thin", caps:true,
    words:{ recap:"The Evening Reflection", done:"Duties Met", stats:"Measure of the Day", quests:"Labours", journal:"Meditations", media:"Observations" },
    fonts:[font("Cinzel + Garamond","Cinzel, serif",'"EB Garamond", Georgia, serif',{ weightHead:600, bodyScale:1.16, headScale:.94 }), font("IM Fell",'"IM Fell English SC", serif','"IM Fell English", serif',{ weightHead:400, weightBody:400, headScale:1.08, bodyScale:1.1 })],
    note:"Stone and lettering colours, bronze for done, blue for the rest.",
    slots:[["bg","Marble"],["text","Carved ink"],["accent","Bronze"],["accent2","Aegean"]],
    presets:[preset("Marble",{bg:"#e8e3d6",text:"#26241f",accent:"#7a5a2a",accent2:"#2f5468"}), preset("Night in Athens",{bg:"#14181d",text:"#e9e4d6",accent:"#c59a54",accent2:"#7fa9bd"}), preset("Terracotta vase",{bg:"#1b1310",text:"#f0dcc4",accent:"#d9773f",accent2:"#b9a58a"}), preset("Olive grove",{bg:"#e4e5d5",text:"#22271b",accent:"#5c6b2c",accent2:"#8a5a2b"})],
    derive:v=>({ bg:v.bg, bg2:mix(v.bg,v.text,.08), panel:mix(v.bg,lum(v.bg)>.4?"#ffffff":"#000000",lum(v.bg)>.4?.55:.3), text:v.text, muted:mix(v.text,v.bg,.32), accent:v.accent, accent2:v.accent2, line:mix(v.text,v.bg,.72) }),
    panel(ctx,x,y,w,h,c){ rect(ctx,x,y,w,h,c.panel+"f0"); frame(ctx,x,y,w,h,c.line,2); frame(ctx,x+12,y+12,w-24,h-24,c.accent,1); rect(ctx,x-6,y-6,w+12,9,c.accent); rect(ctx,x-6,y+h-3,w+12,9,c.accent); },
    box(ctx,x,y,s,done,c){ circle(ctx,x+s/2,y+s/2,s/2); stroke(ctx,c.accent,3); circle(ctx,x+s/2,y+s/2,s/2-6); if(done) fill(ctx,c.accent); else stroke(ctx,c.line,1.5); },
    bar(ctx,x,y,w,h,p,c){ frame(ctx,x,y,w,h,c.accent,2); rect(ctx,x+4,y+4,(w-8)*p,h-8,c.accent); for(let i=1;i<10;i++) rect(ctx,x+w*i/10-1,y+4,2,h-8,c.panel); },
    dial:dialBlocks(30,16,true),
    rule(ctx,x,y,w,c){ rect(ctx,x,y+4,w,2,c.accent); for(const k of [.5,.44,.56]){ diamond(ctx,x+w*k,y+5,k===.5?11:6); fill(ctx,c.accent); } }
  }),

  skin({ id:"noir", name:"Atelier", era:"fashion house", blurb:"Black and ivory with thin gold lines.", icons:"thin",
    words:{ recap:"Édition du Jour", done:"Completed", stats:"In Figures", quests:"Commissions", journal:"Notes", media:"The Edit" },
    fonts:[font("Playfair + Montserrat",'"Playfair Display", Georgia, serif','Montserrat, "Segoe UI", sans-serif',{ weightHead:500, bodyScale:.92 }), font("Garamond",'"EB Garamond", Georgia, serif','"EB Garamond", Georgia, serif',{ weightHead:400, weightBody:400, bodyScale:1.14 })],
    note:"Background, lettering and one metal colour.",
    slots:[["bg","Ground"],["text","Ink"],["accent","Metal"]],
    presets:[preset("Noir",{bg:"#0f0e0d",text:"#f4efe6",accent:"#c8a96a"}), preset("Ivory",{bg:"#f6f2ea",text:"#151312",accent:"#7c6231"}), preset("Bordeaux",{bg:"#230c12",text:"#f6e9e4",accent:"#d8a48f"}), preset("Slate",{bg:"#1d2126",text:"#eef0f2",accent:"#aab8c4"})],
    derive:v=>({ bg:v.bg, bg2:mix(v.bg,v.text,.06), panel:mix(v.bg,v.text,.045), text:v.text, muted:mix(v.text,v.bg,.34), accent:v.accent, accent2:mix(v.accent,v.text,.45), line:mix(v.text,v.bg,.78) }),
    panel(ctx,x,y,w,h,c){ rect(ctx,x,y,w,h,c.panel+"f2"); frame(ctx,x,y,w,h,c.line,1.5); rect(ctx,x+w/2-60,y-1,120,3,c.accent); },
    box(ctx,x,y,s,done,c){ circle(ctx,x+s/2,y+s/2,s/2); stroke(ctx,done?c.accent:c.muted,1.5); if(done){ circle(ctx,x+s/2,y+s/2,s*.26); fill(ctx,c.accent); } },
    bar(ctx,x,y,w,h,p,c){ rect(ctx,x,y+h/2-1,w,1.5,c.line); rect(ctx,x,y+h/2-3,w*p,6,c.accent); },
    dial(ctx,cx,cy,r,p,c){ circle(ctx,cx,cy,r); stroke(ctx,c.line,1.5); if(p>0){ ctx.beginPath(); ctx.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+Math.PI*2*p); stroke(ctx,c.accent,7); } },
    rule(ctx,x,y,w,c){ rect(ctx,x+w/2-70,y+4,140,1.5,c.accent); }
  }),

  skin({ id:"gallery", name:"Gallery", era:"modern art museum", blurb:"White walls, black frames, cobalt and red.",
    words:{ recap:"Today's Exhibition", done:"Works Finished", stats:"Catalogue", quests:"Commissions", journal:"Artist's Statement", media:"Studio Wall" },
    fonts:[font("Playfair + DM Sans",'"Playfair Display", Georgia, serif','"DM Sans", "Segoe UI", sans-serif',{ weightHead:700 }), font("Space Grotesk",'"Space Grotesk", sans-serif','"Space Grotesk", sans-serif')],
    note:"Wall colour, lettering and two accents.",
    slots:[["bg","Wall"],["text","Charcoal"],["accent","First paint"],["accent2","Second paint"]],
    presets:[preset("Cobalt",{bg:"#f1ede4",text:"#1c1b1a",accent:"#1f46b4",accent2:"#d9512c"}), preset("Ochre and teal",{bg:"#efe6d2",text:"#231f1a",accent:"#0d6e6e",accent2:"#d39324"}), preset("Night opening",{bg:"#17181c",text:"#f2efe9",accent:"#ff7a55",accent2:"#7da2ff"}), preset("Rose period",{bg:"#f5e4df",text:"#2a1c1c",accent:"#a8364f",accent2:"#35548a"})],
    derive:v=>({ bg:v.bg, bg2:mix(v.bg,v.text,.06), panel:mix(v.bg,"#ffffff",lum(v.bg)>.4?.72:.05), text:v.text, muted:mix(v.text,v.panel||v.bg,.34), accent:v.accent, accent2:v.accent2, line:mix(v.text,v.bg,.8) }),
    panel(ctx,x,y,w,h,c){ ctx.save(); ctx.shadowColor = "#00000033"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12; rect(ctx,x,y,w,h,c.panel); ctx.restore(); rect(ctx,x,y,12,h,c.accent); rect(ctx,x+w-72,y,72,12,c.accent2); },
    box(ctx,x,y,s,done,c){ if(done){ circle(ctx,x+s/2,y+s/2,s*.54); fill(ctx,c.accent2); tick(ctx,x,y,s,readable(c.accent2),5); } else frame(ctx,x,y,s,s,c.text,3); },
    bar(ctx,x,y,w,h,p,c){ rect(ctx,x,y,w,h,c.line); rect(ctx,x,y,w*p,h,c.accent); if(p>0) rect(ctx,x+w*p-Math.min(10,w*p),y,Math.min(10,w*p),h,c.accent2); },
    ruleWidth:w=>151, rule(ctx,x,y,w,c){ rect(ctx,x,y,120,10,c.accent); circle(ctx,x+142,y+5,9); fill(ctx,c.accent2); }
  }),

  skin({ id:"blueprint", name:"Drafting Table", era:"architect's studio", blurb:"Blueprint paper, fine linework and dimension marks.", icons:"thin", caps:true,
    words:{ recap:"Site Report", done:"Built Today", stats:"Schedule", quests:"Projects", journal:"Field Notes", media:"References" },
    fonts:[font("Josefin",'"Josefin Sans", "Century Gothic", sans-serif','"Josefin Sans", "Century Gothic", sans-serif',{ weightHead:600, weightBody:400 }), font("Draughting hand",'"Architects Daughter", cursive','"Architects Daughter", cursive',{ weightHead:400, weightBody:400, headScale:1.02 })],
    note:"Paper and one white (or black) pencil, with a second colour for measurements.",
    slots:[["bg","Paper"],["text","Linework"],["accent","Measurements"]],
    presets:[preset("Cyanotype",{bg:"#123a63",text:"#eaf4ff",accent:"#ffd27a"}), preset("Vellum",{bg:"#f2efe6",text:"#1e2a33",accent:"#a8432a"}), preset("Charcoal",{bg:"#202426",text:"#e6e9e8",accent:"#7fd3c3"}), preset("Sepia plan",{bg:"#e9dcc2",text:"#3a2a18",accent:"#1f5c77"})],
    derive:v=>({ bg:v.bg, bg2:mix(v.bg,v.text,.07), panel:mix(v.bg,"#000000",lum(v.bg)>.4?0:.14), text:v.text, muted:mix(v.text,v.bg,.3), accent:v.accent, accent2:mix(v.text,v.accent,.35), line:mix(v.text,v.bg,.66) }),
    panel(ctx,x,y,w,h,c){ rect(ctx,x,y,w,h,c.panel+"ee"); frame(ctx,x,y,w,h,c.text,2); for(const [px,py] of [[x,y],[x+w,y],[x,y+h],[x+w,y+h]]){ rect(ctx,px-18,py-1,36,2,c.text); rect(ctx,px-1,py-18,2,36,c.text); } },
    box(ctx,x,y,s,done,c){ frame(ctx,x,y,s,s,c.text,2); if(done){ ctx.beginPath(); ctx.moveTo(x,y+s); ctx.lineTo(x+s,y); ctx.moveTo(x,y); ctx.lineTo(x+s,y+s); stroke(ctx,c.accent,4); } },
    bar(ctx,x,y,w,h,p,c){ frame(ctx,x,y,w,h,c.text,2); ctx.save(); ctx.beginPath(); ctx.rect(x,y,w*p,h); ctx.clip(); for(let k=-h;k<w;k+=12){ ctx.beginPath(); ctx.moveTo(x+k,y+h); ctx.lineTo(x+k+h,y); stroke(ctx,c.accent,3); } ctx.restore(); },
    dial:dialBlocks(48,8,true),
    rule(ctx,x,y,w,c){ rect(ctx,x,y+5,w,1.5,c.accent); for(const px of [x,x+w]) rect(ctx,px-1,y-4,2,20,c.accent); }
  }),

  skin({ id:"northern", name:"Northern Realm", era:"2011 open-world RPG", blurb:"Thin silver rules, small caps, a compass on top.", icons:"thin", caps:true, headOffset:36,
    words:{ recap:"Day Concluded", done:"Quests Completed", stats:"Skills", quests:"Quest Journal", journal:"Chronicle", media:"Discoveries" },
    fonts:[font("Cinzel + Garamond","Cinzel, serif",'"EB Garamond", Georgia, serif',{ weightHead:600, bodyScale:1.14 }), font("Palatino",'"Palatino Linotype", Palatino, serif')],
    note:"A monochrome menu: lettering, rules and markers share one ink. Only the stat bar takes a second colour.",
    slots:[["bg","Night sky"],["text","Silver ink"],["accent2","Stat bar"]],
    presets:[preset("Nordic",{bg:"#0c0e10",text:"#e8e6df",accent2:"#8fa9b8"}), preset("Sovereign gold",{bg:"#100d08",text:"#e9d9ac",accent2:"#c9a24a"}), preset("Blood moon",{bg:"#130709",text:"#efe0dd",accent2:"#b3343c"}), preset("Snowfield",{bg:"#cfd6da",text:"#1d2327",accent2:"#4d6b7d"})],
    derive:v=>({ bg:v.bg, bg2:mix(v.bg,v.text,.09), panel:mix(v.bg,lum(v.bg)>.5?"#ffffff":"#000000",.55), text:v.text, muted:mix(v.text,v.bg,.38), accent:v.text, accent2:v.accent2, line:mix(v.text,v.bg,.68) }),
    panel(ctx,x,y,w,h,c){ rect(ctx,x,y,w,h,c.panel+"d0"); frame(ctx,x,y,w,h,c.line); frame(ctx,x+9,y+9,w-18,h-18,c.line); for(const [px,py] of [[x,y],[x+w,y],[x,y+h],[x+w,y+h]]){ diamond(ctx,px,py,11); fill(ctx,c.accent); } },
    box(ctx,x,y,s,done,c){ diamond(ctx,x+s/2,y+s/2,s*.55); stroke(ctx,c.accent,3); if(done){ diamond(ctx,x+s/2,y+s/2,s*.3); fill(ctx,c.accent); } },
    bar(ctx,x,y,w,h,p,c){ frame(ctx,x,y,w,h,c.line); rect(ctx,x+4+(w-8)*(1-p)/2,y+4,(w-8)*p,h-8,c.accent2); for(const px of [x,x+w]){ diamond(ctx,px,y+h/2,h*.75); fill(ctx,c.accent); } },
    rule(ctx,x,y,w,c){ rect(ctx,x,y+2,w,2,c.line); diamond(ctx,x+w/2,y+3,10); fill(ctx,c.accent); }
  }),

  skin({ id:"paper", name:"Pen & Paper", era:"school notebook", blurb:"Ruled pages, handwriting, hand-drawn boxes.", icons:"sketch",
    words:{ recap:"Dear diary…", done:"Crossed off", stats:"Tallies", quests:"Side projects", journal:"Notes to self", media:"Clippings" },
    fonts:[font("Caveat + Patrick Hand",'Caveat, cursive','"Patrick Hand", cursive',{ headScale:1.35, bodyScale:1.18, weightBody:400 }), font("Indie Flower",'"Indie Flower", cursive','"Indie Flower", cursive',{ headScale:1.1, bodyScale:1.1, weightHead:400, weightBody:400 }), font("Typewriter",'"Special Elite", monospace','"Special Elite", monospace',{ weightHead:400, weightBody:400 })],
    note:"Paper, two pen colours and the printed lines.",
    slots:[["bg","Paper"],["text","Writing ink"],["accent","Marking pen"],["accent2","Printed rules"]],
    presets:[preset("Notebook",{bg:"#f7f1e1",text:"#1f2a44",accent:"#c0392b",accent2:"#2554a8"}), preset("Legal pad",{bg:"#f8e98a",text:"#222a33",accent:"#c22f2f",accent2:"#5b7db1"}), preset("Blackboard",{bg:"#223a30",text:"#eef2e6",accent:"#ffd86b",accent2:"#8fb7a5"}), preset("Blueprint",{bg:"#1b4b8f",text:"#eaf3ff",accent:"#ffe27a",accent2:"#9cc3ff"})],
    options:[{ k:"ruling", label:"Page ruling", type:"select", def:"ruled", choices:[["ruled","Ruled"],["grid","Graph squares"],["dots","Dot grid"],["plain","Plain"]] }],
    derive:v=>({ bg:v.bg, bg2:mix(v.bg,v.text,.05), panel:mix(v.bg,"#ffffff",lum(v.bg)>.5?.7:.07), text:v.text, muted:mix(v.text,v.bg,.35), accent:v.accent, accent2:v.accent2, line:mix(v.accent2,v.bg,.55) }),
    panel(ctx,x,y,w,h,c){
      ctx.save(); ctx.shadowColor = "#0000002e"; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10; rect(ctx,x,y,w,h,c.panel+"ee"); ctx.restore();
      sketch(ctx,[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]],c.text,2,Math.round(x+y+w));
      ctx.save(); ctx.translate(x+w/2,y); ctx.rotate(-.03); rect(ctx,-85,-22,170,44,"#e8d48a99"); ctx.restore();
    },
    box(ctx,x,y,s,done,c){ sketch(ctx,[[x,y],[x+s,y+2],[x+s-1,y+s],[x+1,y+s-2],[x,y]],c.text,2.5,Math.round(x*3+y)); if(done) sketch(ctx,[[x+s*.15,y+s*.5],[x+s*.42,y+s*.8],[x+s*1.15,y-s*.15]],c.accent,5,Math.round(y+7)); },
    bar(ctx,x,y,w,h,p,c){ sketch(ctx,[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]],c.text,2,Math.round(x+y)); for(let hx=x+8; hx<x+w*p; hx+=14) sketch(ctx,[[hx,y+h-3],[Math.min(hx+h*.6,x+w),y+3]],c.accent2,3,Math.round(hx)); },
    dial(ctx,cx,cy,r,p,c){ const pts = a=>Array.from({length:25},(_,i)=>{ const t = -Math.PI/2+a*i/24; return [cx+Math.cos(t)*r, cy+Math.sin(t)*r]; }); sketch(ctx,pts(Math.PI*2),c.line,5,3); if(p>0) sketch(ctx,pts(Math.PI*2*p),c.accent,9,9); },
    ruleWidth:w=>w*.62, rule(ctx,x,y,w,c){ sketch(ctx,[[x,y+6],[x+w*.3,y+2],[x+w*.62,y+9]],c.accent,4,21); }
  }),

  skin({ id:"pixel", name:"Pixel Quest", era:"16-bit consoles", blurb:"Chunky dialog boxes under a starry overworld.", icons:"pixel", caps:true,
    words:{ recap:"Stage Clear!", done:"Items Get", stats:"Status", quests:"Quest Log", journal:"Save Data", media:"Treasure" },
    fonts:[font("Press Start + VT323",'"Press Start 2P", monospace','VT323, monospace',{ headScale:.62, bodyScale:1.3, weightHead:400, weightBody:400 }), font("Silkscreen",'Silkscreen, monospace','Silkscreen, monospace',{ headScale:.85, bodyScale:.9, weightBody:400 }), font("Pixelify Sans",'"Pixelify Sans", monospace')],
    note:"Flat 16-bit colours with hard edges. Dialog borders always use the lettering colour.",
    slots:[["bg","Night"],["panel","Dialog box"],["text","Lettering"],["accent","Coins"],["accent2","Health"]],
    presets:[preset("Overworld",P("#1a1c3b","#10112a","#ffffff","#ffd23f","#4be38a")), preset("Dungeon",P("#1d1410","#0d0908","#f4e4c8","#ff9f43","#e8505b")), preset("Ocean stage",P("#0d4a63","#062a3a","#eaffff","#ffe66d","#4ef0d0")), preset("Candy land",P("#f7c1dd","#fff4fa","#4a1f47","#e0338f","#3aa76d"))],
    panel(ctx,x,y,w,h,c){ rect(ctx,x,y,w,h,c.panel); ctx.fillStyle = c.text; ctx.fillRect(x+8,y-8,w-16,8); ctx.fillRect(x+8,y+h,w-16,8); ctx.fillRect(x-8,y+8,8,h-16); ctx.fillRect(x+w,y+8,8,h-16); for(const [px,py] of [[x,y],[x+w-8,y],[x,y+h-8],[x+w-8,y+h-8]]) ctx.fillRect(px,py,8,8); },
    box(ctx,x,y,s,done,c){ frame(ctx,x,y,s,s,c.text,6); if(done) rect(ctx,x+9,y+9,s-18,s-18,c.accent2); },
    bar(ctx,x,y,w,h,p,c){ segments(ctx,x,y,w,h,p,20,5,c.accent2,c.text+"22"); },
    dial:dialBlocks(28,24),
    ruleWidth:w=>168, rule(ctx,x,y,w,c){ for(let i=0;i<8;i++) rect(ctx,x+i*22,y,14,8,c.accent); }
  }),

  skin({ id:"terminal", name:"Wasteland Terminal", era:"vault computer", blurb:"Single-phosphor CRT with scanlines.", icons:"pixel", caps:true,
    words:{ recap:"Daily Log", done:"Objectives Met", stats:"S.T.A.T.S.", quests:"Data > Quests", journal:"Holotape", media:"Recovered Files" },
    fonts:[font("VT323",'VT323, monospace','VT323, monospace',{ headScale:1.3, bodyScale:1.3, weightHead:400, weightBody:400 }), font("Share Tech Mono",'"Share Tech Mono", monospace','"Share Tech Mono", monospace',{ weightHead:400, weightBody:400 })],
    note:"A monochrome tube: pick one phosphor and every line, letter and bar is a shade of it.",
    slots:[["accent","Phosphor"]],
    presets:[preset("Green",{accent:"#4dff88"}), preset("Amber",{accent:"#ffb52e"}), preset("White",{accent:"#dfe9ff"}), preset("Blue",{accent:"#58d5ff"})],
    options:[{ k:"scan", label:"Scanline strength", type:"range", def:.45, min:0, max:1, step:.05 }],
    derive:v=>{ const p = v.accent; return { bg:mix("#000000",p,.07), bg2:mix("#000000",p,.12), panel:mix("#000000",p,.13), text:p, muted:mix(p,"#000000",.35), accent:mix(p,"#ffffff",.4), accent2:mix(p,"#000000",.15), line:mix(p,"#000000",.55) }; },
    panel(ctx,x,y,w,h,c){ rect(ctx,x,y,w,h,c.panel+"d8"); frame(ctx,x,y,w,h,c.accent2,3); rect(ctx,x,y,w,10,c.accent2); },
    box(ctx,x,y,s,done,c){ ctx.fillStyle = c.text; ctx.textAlign = "left"; ctx.font = `${s*1.15}px VT323, monospace`; ctx.fillText(done?"[x]":"[ ]",x-4,y+s*.9); },
    bar(ctx,x,y,w,h,p,c){ frame(ctx,x,y,w,h,c.accent2); for(let bx=x+4; bx<x+4+(w-8)*p-6; bx+=12) rect(ctx,bx,y+4,8,h-8,c.accent2); }
  }),

  skin({ id:"synth", name:"Synthwave '84", era:"80s arcade posters", blurb:"Sunset, neon grid, chrome lettering.", caps:true,
    words:{ recap:"Night Drive", done:"Tracks Cleared", stats:"Tape Deck", quests:"Missions", journal:"Liner Notes", media:"Now Playing" },
    fonts:[font("Orbitron",'Orbitron, sans-serif','"Chakra Petch", sans-serif',{ headScale:.9 }), font("Audiowide",'Audiowide, sans-serif','"Chakra Petch", sans-serif',{ headScale:.85, weightHead:400 })],
    note:"Always a dark sky so the neon can glow. Choose the sky and the two tubes.",
    slots:[["bg","Sky"],["accent","Neon tube A"],["accent2","Neon tube B"]],
    presets:[preset("Sunset",{bg:"#170b2e",accent:"#ff3d9a",accent2:"#21e6ff"}), preset("Miami",{bg:"#0b1e3a",accent:"#ff8ad1",accent2:"#4dffd2"}), preset("Outrun",{bg:"#1c0713",accent:"#ffb000",accent2:"#ff2e63"}), preset("Laser lime",{bg:"#0a0a14",accent:"#b8ff2e",accent2:"#a64dff"})],
    derive:v=>({ bg:v.bg, bg2:mix(v.bg,v.accent,.3), panel:mix(v.bg,"#000000",.3), text:"#fdf4ff", muted:mix("#fdf4ff",v.bg,.4), accent:v.accent, accent2:v.accent2, line:mix(v.accent2,v.bg,.55) }),
    panel(ctx,x,y,w,h,c){ ctx.save(); ctx.shadowColor = c.accent2; ctx.shadowBlur = 24; chamfer(ctx,x,y,w,h,30); fill(ctx,c.panel+"e6"); stroke(ctx,c.accent2,3); ctx.restore(); },
    box(ctx,x,y,s,done,c){ chamfer(ctx,x,y,s,s,s*.3); if(done) fill(ctx,c.accent); else stroke(ctx,c.accent2,3); },
    bar(ctx,x,y,w,h,p,c){ segments(ctx,x,y,w,h,p,24,4,c.accent,"#ffffff1c"); },
    ruleWidth:w=>200, rule(ctx,x,y,w,c){ rect(ctx,x,y,200,5,c.accent); rect(ctx,x,y+10,140,5,c.accent2); }
  }),

  skin({ id:"phantom", name:"Phantom Menu", era:"stylish school-life JRPG", blurb:"Loud colour against black and white, everything tilted.", icons:"bold", caps:true,
    words:{ recap:"Take Your Time", done:"Targets Down", stats:"Social Stats", quests:"Requests", journal:"Confidential", media:"Evidence" },
    fonts:[font("Anton + Oswald",'Anton, Impact, sans-serif','Oswald, sans-serif',{ headScale:1.15, bodyScale:1.08, weightHead:400 })],
    note:"Three-colour rule: black, white and one loud colour. Only the loud one can change.",
    slots:[["accent","Loud colour"]],
    presets:[preset("Thief red",{accent:"#d0021b"}), preset("Midnight blue",{accent:"#0a5cff"}), preset("TV yellow",{accent:"#f5c400"}), preset("Velvet violet",{accent:"#7b2ff2"})],
    derive:v=>({ bg:v.accent, bg2:mix(v.accent,"#000000",.3), panel:"#0b0b0b", text:"#ffffff", muted:"#c9c9c9", accent:mix(v.accent,"#ffffff",lum(v.accent)<.3?.18:0), accent2:"#ffffff", line:"#5c5c5c" }),
    panel(ctx,x,y,w,h,c){ poly(ctx,[[x-10,y+8],[x+w+4,y-9],[x+w+11,y+h-4],[x+3,y+h+11]]); fill(ctx,"#fff"); poly(ctx,[[x-1,y+7],[x+w-1,y],[x+w+3,y+h-4],[x+6,y+h+3]]); fill(ctx,c.panel); },
    box(ctx,x,y,s,done,c){ ctx.save(); ctx.translate(x+s/2,y+s/2); ctx.rotate(-.18); if(done) rect(ctx,-s/2,-s/2,s,s,c.accent); frame(ctx,-s/2,-s/2,s,s,"#fff",4); ctx.restore(); },
    bar(ctx,x,y,w,h,p,c){ const k = h*.6, q = (pw,col)=>{ poly(ctx,[[x+k,y],[x+pw+k,y],[x+pw,y+h],[x,y+h]]); fill(ctx,col); }; q(w-k,"#ffffff2a"); if(p>0) q((w-k)*p,c.accent); },
    ruleWidth:w=>240, rule(ctx,x,y,w,c){ poly(ctx,[[x,y+10],[x+240,y-4],[x+225,y+14]]); fill(ctx,c.accent); }
  }),

  skin({ id:"desktop95", name:"Desktop '95", era:"beige-box PCs", blurb:"Grey bevels, title bars, a teal desktop.", icons:"pixel",
    words:{ recap:"My Day.exe", done:"Recycle Bin: Empty", stats:"Properties", quests:"My Projects", journal:"Notepad", media:"My Pictures" },
    fonts:[font("Tahoma",'Tahoma, "MS Sans Serif", Geneva, sans-serif'), font("Pixel",'Silkscreen, monospace','Silkscreen, monospace',{ headScale:.82, bodyScale:.88, weightBody:400 })],
    note:"Bevel highlights and shadows are computed from the window colour, and window text stays black or white for contrast.",
    slots:[["bg","Desktop"],["panel","Window face"],["accent","Title bar"]],
    presets:[preset("Teal",{bg:"#008080",panel:"#c0c0c0",accent:"#000080"}), preset("Plum",{bg:"#5a3a6e",panel:"#c7bfd0",accent:"#4b1f6f"}), preset("Brick",{bg:"#7a3b2e",panel:"#d4c9b8",accent:"#7a1f10"}), preset("Night shift",{bg:"#101418",panel:"#3a3f46",accent:"#1f6f5c"})],
    derive:v=>{ const t = readable(v.panel)==="#111111" ? "#000000" : "#ffffff"; return { bg:v.bg, bg2:v.bg, panel:v.panel, text:t, muted:mix(t,v.panel,.3), accent:v.accent, accent2:mix(v.accent,"#ffffff",.35), line:mix(v.panel,"#000000",.4) }; },
    panel(ctx,x,y,w,h,c){ rect(ctx,x,y,w,h,c.panel); bevel(ctx,x,y,w,h,mix(c.panel,"#ffffff",.8),"#000000",5); rect(ctx,x+9,y+9,w-18,16,grad(ctx,x,0,x+w,0,c.accent,c.accent2)); },
    box(ctx,x,y,s,done){ rect(ctx,x,y,s,s,"#ffffff"); bevel(ctx,x,y,s,s,"#404040","#ffffff",3); if(done) tick(ctx,x,y,s,"#000000",5); },
    bar(ctx,x,y,w,h,p,c){ rect(ctx,x,y,w,h,"#ffffff"); bevel(ctx,x,y,w,h,"#606060","#ffffff",3); segments(ctx,x+5,y+5,w-10,h-10,p,22,3,c.accent,"#ffffff"); },
    dial:dialBlocks(24,26),
    rule(){}
  }),

  skin({ id:"pocket", name:"Pocket LCD", era:"1989 handheld", blurb:"Four shades on a tiny screen.", icons:"pixel", caps:true,
    words:{ recap:"Game Over? No.", done:"Caught Today", stats:"Trainer Card", quests:"Field Guide", journal:"Link Log", media:"Snapshots" },
    fonts:[font("Press Start",'"Press Start 2P", monospace','"Press Start 2P", monospace',{ headScale:.6, bodyScale:.62, weightHead:400, weightBody:400 }), font("VT323",'VT323, monospace','VT323, monospace',{ headScale:1.2, bodyScale:1.3, weightHead:400, weightBody:400 })],
    note:"The screen only had four shades. Pick the tint and all four are derived from it.",
    slots:[["accent","Screen tint"]],
    presets:[preset("Olive green",{accent:"#9bbc0f"}), preset("Pocket grey",{accent:"#c4cfa1"}), preset("Indigo light",{accent:"#7fe0d0"}), preset("Berry shell",{accent:"#ff8fb0"}), preset("Lemon",{accent:"#ffd83a"})],
    derive:v=>{ const light = v.accent, a = mix(light,"#0f380f",.3), b = mix(light,"#0f380f",.68), d = mix(light,"#06140c",.86); return { bg:light, bg2:a, panel:mix(light,"#ffffff",.12), text:d, muted:b, accent:d, accent2:b, line:a }; },
    panel(ctx,x,y,w,h,c){ rect(ctx,x+10,y+10,w,h,c.line); rect(ctx,x,y,w,h,c.panel); frame(ctx,x,y,w,h,c.text,6); frame(ctx,x+12,y+12,w-24,h-24,c.text,2); },
    box(ctx,x,y,s,done,c){ frame(ctx,x,y,s,s,c.text,5); if(done) rect(ctx,x+8,y+8,s-16,s-16,c.text); },
    bar(ctx,x,y,w,h,p,c){ frame(ctx,x,y,w,h,c.text,4); rect(ctx,x+6,y+6,(w-12)*p,h-12,c.accent2); },
    dial:dialBlocks(20,28),
    rule(ctx,x,y,w,c){ rect(ctx,x,y,w,4,c.text); rect(ctx,x,y+8,w,2,c.text); }
  }),

  skin({ id:"aero", name:"Aero Glass", era:"2007 desktops", blurb:"Glossy glass, blue skies, green hills, bubbles.",
    words:{ recap:"Today, Refreshed", done:"Done & Dusted", stats:"Gadgets", quests:"Sidebar", journal:"Sticky Note", media:"Photo Gallery" },
    fonts:[font("Segoe UI",'"Segoe UI", Calibri, sans-serif','"Segoe UI", Calibri, sans-serif',{ weightHead:600 }), font("Nunito",'Nunito, sans-serif')],
    note:"Glass stays white and translucent; choose the sky, the glass glow and the hills. Corner roundness applies.",
    slots:[["bg","Sky"],["accent","Glass glow"],["accent2","Meadow"]], round:16,
    presets:[preset("Blue sky",{bg:"#6ec6ff",accent:"#1173d4",accent2:"#6fbf2e"}), preset("Aurora",{bg:"#2a8f8f",accent:"#0b6b8f",accent2:"#38c48a"}), preset("Sunset gloss",{bg:"#ff9e6b",accent:"#c2367a",accent2:"#f2b134"}), preset("Orchid",{bg:"#b79cff",accent:"#6b3fd0",accent2:"#35b7a4"})],
    derive:v=>({ bg:v.bg, bg2:mix(v.bg,"#ffffff",.65), panel:"#f4fbff", text:"#0d2a44", muted:"#4b6880", accent:v.accent, accent2:v.accent2, line:mix(v.accent,"#ffffff",.6) }),
    panel(ctx,x,y,w,h){ ctx.save(); ctx.shadowColor = "#00224455"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; rr(ctx,x,y,w,h,28); fill(ctx,"#ffffffd9"); ctx.restore(); stroke(ctx,"#ffffff",3); rr(ctx,x+6,y+6,w-12,Math.min(70,h*.4),22); fill(ctx,grad(ctx,0,y,0,y+76,"#ffffffff","#ffffff00")); },
    box(ctx,x,y,s,done,c){ rr(ctx,x,y,s,s,s*.3); fill(ctx,done?grad(ctx,0,y,0,y+s,mix(c.accent2,"#ffffff",.45),c.accent2):"#ffffff"); stroke(ctx,c.line,2); if(done) tick(ctx,x,y,s,"#ffffff",5); },
    bar(ctx,x,y,w,h,p,c){ rr(ctx,x,y,w,h,h/2); fill(ctx,"#dbeaf5"); if(p>0){ rr(ctx,x,y,Math.max(h,w*p),h,h/2); fill(ctx,grad(ctx,0,y,0,y+h,mix(c.accent2,"#ffffff",.55),c.accent2,mix(c.accent2,"#000000",.15))); } },
    ruleWidth:w=>180, rule(ctx,x,y,w,c){ rr(ctx,x,y,180,8,4); fill(ctx,grad(ctx,x,0,x+180,0,c.accent,c.accent+"00")); }
  }),

  skin({ id:"channel", name:"Channel Menu", era:"2006 living-room console", blurb:"Soft white tiles, rounded buttons, gentle blue glow.",
    words:{ recap:"Today's Channel", done:"Channels Cleared", stats:"Player Stats", quests:"Disc Channel", journal:"Message Board", media:"Photo Channel" },
    fonts:[font("Varela Round",'"Varela Round", Nunito, sans-serif','"Varela Round", Nunito, sans-serif',{ weightHead:400 }), font("Nunito",'Nunito, sans-serif')],
    note:"The menu is always white and grey; only the glow colour changes. Corner roundness applies.",
    slots:[["accent","Glow"]], round:24,
    presets:[preset("Menu blue",{accent:"#27b4e8"}), preset("Sports green",{accent:"#59b32d"}), preset("Music orange",{accent:"#f39a1f"}), preset("Fit pink",{accent:"#e9548f"})],
    derive:v=>({ bg:"#eceef0", bg2:"#d6dade", panel:"#ffffff", text:"#4a4f55", muted:"#8b9198", accent:v.accent, accent2:mix(v.accent,"#ffffff",.45), line:"#c9ced4" }),
    panel(ctx,x,y,w,h,c){ ctx.save(); ctx.shadowColor = "#0000002a"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8; rr(ctx,x,y,w,h,44); fill(ctx,c.panel); ctx.restore(); stroke(ctx,c.line,5); },
    box(ctx,x,y,s,done,c){ circle(ctx,x+s/2,y+s/2,s/2); fill(ctx,done?c.accent:"#fff"); stroke(ctx,done?c.accent2:c.line,4); if(done) tick(ctx,x,y,s,"#fff",5); },
    dial:dialBlocks(20,34,true),
    ruleWidth:w=>110, rule(ctx,x,y,w,c){ for(let i=0;i<4;i++){ circle(ctx,x+10+i*30,y+6,8); fill(ctx,i?c.line:c.accent); } }
  }),

  skin({ id:"memcard", name:"Memory Card", era:"2000 console boot screen", blurb:"Deep blue void, drifting lights, glassy towers.", icons:"thin",
    words:{ recap:"Save Complete", done:"Data Written", stats:"System Configuration", quests:"Browser", journal:"Memory Card 1", media:"Replays" },
    fonts:[font("Michroma",'Michroma, sans-serif','Montserrat, sans-serif',{ headScale:.72, weightHead:400 }), font("Montserrat",'Montserrat, sans-serif')],
    note:"Always dark, so the lights can float. Choose the void and the light.",
    slots:[["bg","Void"],["accent","Light"]],
    presets:[preset("Boot blue",{bg:"#030516",accent:"#5b7cff"}), preset("Crimson disc",{bg:"#140308",accent:"#ff5470"}), preset("Emerald",{bg:"#02130f",accent:"#32e0a1"}), preset("Silver slim",{bg:"#0d0f14",accent:"#c6d3ea"})],
    derive:v=>({ bg:v.bg, bg2:mix(v.bg,v.accent,.18), panel:mix(v.bg,v.accent,.12), text:"#eef1ff", muted:mix("#eef1ff",v.bg,.45), accent:v.accent, accent2:mix(v.accent,"#ffffff",.5), line:mix(v.bg,v.accent,.4) }),
    panel(ctx,x,y,w,h,c){ rr(ctx,x,y,w,h,10); fill(ctx,grad(ctx,x,y,x,y+h,c.panel+"e8",c.bg+"d8")); stroke(ctx,c.line,2); rect(ctx,x+20,y,w-40,3,grad(ctx,x,0,x+w,0,"#ffffff00",c.accent2,"#ffffff00")); },
    box(ctx,x,y,s,done,c){ if(done){ orb(ctx,x+s/2,y+s/2,s*.9,c.accent+"cc"); circle(ctx,x+s/2,y+s/2,s*.28); fill(ctx,"#fff"); } else { circle(ctx,x+s/2,y+s/2,s*.42); stroke(ctx,c.line,3); } },
    ruleWidth:w=>w*.6, rule(ctx,x,y,w,c){ rect(ctx,x,y+3,w*.6,3,grad(ctx,x,0,x+w*.6,0,c.accent,c.accent+"00")); }
  }),

  skin({ id:"vhs", name:"Rental Tape", era:"VCR on-screen menus", blurb:"Blue screen, blocky captions, tracking noise.", icons:"pixel", caps:true,
    words:{ recap:"▶ PLAY", done:"Be Kind, Rewind", stats:"Tape Counter", quests:"Programmed Rec", journal:"Label", media:"Bonus Features" },
    fonts:[font("VCR",'VT323, monospace','VT323, monospace',{ headScale:1.35, bodyScale:1.3, weightHead:400, weightBody:400 }), font("Jersey",'"Jersey 10", monospace','"Jersey 10", monospace',{ headScale:1.3, bodyScale:1.25, weightHead:400, weightBody:400 })],
    note:"On-screen display: one screen colour, white lettering, one highlight for the counter.",
    slots:[["bg","Screen"],["accent","Highlight"]],
    presets:[preset("Blue screen",{bg:"#1725a8",accent:"#ffe14d"}), preset("Black leader",{bg:"#0c0c0e",accent:"#4dff7a"}), preset("Rental purple",{bg:"#3b176b",accent:"#ff7ad9"}), preset("Test pattern",{bg:"#0b5f64",accent:"#ffd166"})],
    options:[{ k:"noise", label:"Tracking noise", type:"range", def:.6, min:0, max:1, step:.05 }],
    derive:v=>({ bg:v.bg, bg2:mix(v.bg,"#000000",.25), panel:mix(v.bg,"#000000",.22), text:"#f4f4f4", muted:mix("#f4f4f4",v.bg,.35), accent:v.accent, accent2:"#f4f4f4", line:mix(v.bg,"#ffffff",.45) }),
    panel(ctx,x,y,w,h,c){ rect(ctx,x+8,y+8,w,h,"#00000088"); rect(ctx,x,y,w,h,c.panel); frame(ctx,x,y,w,h,c.text,4); },
    box(ctx,x,y,s,done,c){ if(done){ poly(ctx,[[x+4,y],[x+s,y+s/2],[x+4,y+s]]); fill(ctx,c.accent); } else frame(ctx,x+4,y+4,s-8,s-8,c.text,4); },
    bar(ctx,x,y,w,h,p,c){ segments(ctx,x,y,w,h,p,30,6,c.accent,c.line); },
    dial:dialBlocks(30,18),
    rule(ctx,x,y,w,c){ rect(ctx,x,y,w,4,c.text); rect(ctx,x,y+10,150,8,c.accent); }
  }),

  skin({ id:"blocks", name:"Block Crafter", era:"2011 sandbox builder", blurb:"Dirt walls, stone slots, an XP bar.", icons:"pixel",
    words:{ recap:"Day Survived", done:"Items Crafted", stats:"Statistics", quests:"Advancements", journal:"Book and Quill", media:"Item Frames" },
    fonts:[font("Silkscreen",'Silkscreen, monospace','Silkscreen, monospace',{ headScale:.82, bodyScale:.88, weightBody:400 }), font("Pixelify Sans",'"Pixelify Sans", monospace'), font("VT323",'VT323, monospace','VT323, monospace',{ headScale:1.2, bodyScale:1.3, weightHead:400, weightBody:400 })],
    note:"The wall texture is generated from the block colour; inventory panels are bevelled from the stone colour.",
    slots:[["bg","Wall block"],["panel","Inventory"],["accent","XP bar"]],
    presets:[preset("Dirt",{bg:"#6b4a2f",panel:"#c6c6c6",accent:"#7fd321"}), preset("Deep stone",{bg:"#3a3d42",panel:"#8b8e93",accent:"#4ee6e0"}), preset("Nether",{bg:"#5a1f1f",panel:"#b98f86",accent:"#ff9f1c"}), preset("End",{bg:"#1b1230",panel:"#d9d6a8",accent:"#a45cff"})],
    derive:v=>{ const t = readable(v.panel)==="#111111" ? "#1e1e1e" : "#ffffff"; return { bg:v.bg, bg2:mix(v.bg,"#000000",.3), panel:v.panel, text:t, muted:mix(t,v.panel,.28), accent:v.accent, accent2:mix(v.accent,"#000000",.3), line:mix(v.panel,"#000000",.45) }; },
    panel(ctx,x,y,w,h,c){ rect(ctx,x-6,y-6,w+12,h+12,"#000000"); rect(ctx,x,y,w,h,c.panel); bevel(ctx,x,y,w,h,mix(c.panel,"#ffffff",.75),mix(c.panel,"#000000",.45),9); },
    box(ctx,x,y,s,done,c){ rect(ctx,x,y,s,s,mix(c.panel,"#000000",.3)); bevel(ctx,x,y,s,s,"#00000088","#ffffffcc",4); if(done) rect(ctx,x+9,y+9,s-18,s-18,c.accent); },
    bar(ctx,x,y,w,h,p,c){ rect(ctx,x,y,w,h,"#1e1e1e"); segments(ctx,x+3,y+3,w-6,h-6,p,18,3,c.accent,"#3c3c3c"); },
    dial:dialBlocks(24,30),
    ruleWidth:w=>200, rule(ctx,x,y,w,c){ rect(ctx,x,y,200,10,c.accent); rect(ctx,x,y+10,200,4,c.accent2); }
  }),

  skin({ id:"hero", name:"Hero's Quest", era:"golden-age adventure games", blurb:"Forest green, gilded frames, heart containers.", icons:"thin",
    words:{ recap:"A Day's Legend", done:"Deeds Done", stats:"Hearts & Gems", quests:"Side Quests", journal:"Traveller's Notes", media:"Treasures Found" },
    fonts:[font("IM Fell",'"IM Fell English SC", serif','"IM Fell English", serif',{ weightHead:400, weightBody:400, headScale:1.08, bodyScale:1.1 }), font("Metamorphous",'Metamorphous, serif','"EB Garamond", serif',{ weightHead:400, headScale:.9, bodyScale:1.12 })],
    note:"A storybook palette: tunic, parchment, gold trim and hearts.",
    slots:[["bg","Tunic"],["panel","Parchment"],["accent","Gold trim"],["accent2","Hearts"]],
    presets:[preset("Forest",{bg:"#1f4d2b",panel:"#f2e3b6",accent:"#b8860b",accent2:"#c8272d"}), preset("Ocean voyage",{bg:"#14466b",panel:"#f4ead0",accent:"#b07d1e",accent2:"#d1453b"}), preset("Twilight",{bg:"#2b2140",panel:"#d9d0e8",accent:"#8a6a1f",accent2:"#a23a6d"}), preset("Desert",{bg:"#8a5a2b",panel:"#fbeecb",accent:"#9a6a10",accent2:"#b53527"})],
    derive:v=>{ const t = readable(v.panel)==="#111111" ? "#2d2410" : "#fff8e1"; return { bg:v.bg, bg2:mix(v.bg,"#000000",.4), panel:v.panel, text:t, muted:mix(t,v.panel,.32), accent:v.accent, accent2:v.accent2, line:mix(v.accent,v.panel,.45) }; },
    panel(ctx,x,y,w,h,c){ rr(ctx,x,y,w,h,18); fill(ctx,c.panel); stroke(ctx,c.accent,7); rr(ctx,x+12,y+12,w-24,h-24,10); stroke(ctx,c.accent,2); for(const [px,py] of [[x,y],[x+w,y],[x,y+h],[x+w,y+h]]){ circle(ctx,px,py,13); fill(ctx,c.accent); } },
    box(ctx,x,y,s,done,c){ heart(ctx,x,y,s); if(done) fill(ctx,c.accent2); stroke(ctx,done?"#5a0f12":c.muted,3); },
    bar(ctx,x,y,w,h,p,c){ const n = 12, s = Math.min(h*1.6,w/n-4); for(let i=0;i<n;i++){ heart(ctx,x+i*(w/n),y+h/2-s/2,s); fill(ctx,i<Math.round(p*n)?c.accent2:c.line); } },
    rule(ctx,x,y,w,c){ rect(ctx,x,y+3,w,3,c.accent); diamond(ctx,x+w/2,y+4,14); fill(ctx,c.accent2); }
  }),

  skin({ id:"profile", name:"Profile 2006", era:"early social networks", blurb:"Orange headers, blue links, glitter stars.",
    words:{ recap:"Current Mood", done:"Top 8 Tasks", stats:"Profile Stats", quests:"About Me", journal:"Latest Blog Entry", media:"My Pics & Vids" },
    fonts:[font("Verdana",'Verdana, Geneva, sans-serif','Verdana, Geneva, sans-serif',{ headScale:.85, bodyScale:.9 }), font("Comic",'"Comic Sans MS", "Comic Neue", cursive','"Comic Sans MS", "Comic Neue", cursive',{ headScale:.9, bodyScale:.95 })],
    note:"Customise it like a profile page: every colour is yours.",
    slots:[["bg","Page"],["panel","Table cells"],["text","Text"],["accent","Links"],["accent2","Section headers"]],
    presets:[preset("Default",P("#b9d1ea","#ffffff","#111111","#003399","#f7a54a")), preset("Scene kid",P("#0d0d0d","#1b1b1b","#f5f5f5","#ff4fb4","#8a2be2")), preset("Glitter pink",P("#ffc9e8","#fff0f9","#58103f","#c2007a","#ff6fc4")), preset("Skater",P("#2f3a2f","#e8e4d8","#1c1c1c","#2f6b2f","#c23b22"))],
    panel(ctx,x,y,w,h,c){ rect(ctx,x,y,w,h,c.panel); frame(ctx,x,y,w,h,c.accent2,4); rect(ctx,x,y,w,18,c.accent2); },
    box(ctx,x,y,s,done,c){ star(ctx,x+s/2,y+s/2,s*.62); if(done) fill(ctx,c.accent2); stroke(ctx,done?c.accent:c.muted,3); },
    bar(ctx,x,y,w,h,p,c){ rect(ctx,x,y,w,h,c.line); rect(ctx,x,y,w*p,h,c.accent); },
    rule(ctx,x,y,w,c){ rect(ctx,x,y,w,6,c.accent2); }
  }),

  skin({ id:"arcade", name:"Insert Coin", era:"arcade cabinets", blurb:"Black glass, marquee lights, high-score lettering.", icons:"bold", caps:true,
    words:{ recap:"High Score", done:"Enemies Cleared", stats:"Scoreboard", quests:"Bonus Rounds", journal:"Enter Initials", media:"Attract Mode" },
    fonts:[font("Press Start + Silkscreen",'"Press Start 2P", monospace','Silkscreen, monospace',{ headScale:.62, bodyScale:.9, weightHead:400, weightBody:400 }), font("Jersey",'"Jersey 10", monospace','"Jersey 10", monospace',{ headScale:1.2, bodyScale:1.2, weightHead:400, weightBody:400 })],
    note:"The screen is always black glass. Choose the two marquee lamps and the cabinet paint.",
    slots:[["accent","Lamp 1"],["accent2","Lamp 2"],["panel","Cabinet paint"]],
    presets:[preset("Maze chase",{accent:"#ffe600",accent2:"#2440ff",panel:"#000000"}), preset("Space wave",{accent:"#39ff14",accent2:"#ff2bd6",panel:"#1a0840"}), preset("Barrel jump",{accent:"#ff6a00",accent2:"#00d0ff",panel:"#3a0c02"}), preset("Fighter",{accent:"#ff2a2a",accent2:"#ffd000",panel:"#141432"})],
    derive:v=>{ const panel = mix(v.panel,"#000000",.4); return { bg:"#000000", bg2:mix("#000000",v.accent2,.18), panel, text:"#ffffff", muted:"#a9a9c4", accent:v.accent, accent2:v.accent2, line:mix(panel,v.accent2,.7) }; },
    panel(ctx,x,y,w,h,c){ rect(ctx,x,y,w,h,c.panel); frame(ctx,x,y,w,h,c.accent2,8); frame(ctx,x+14,y+14,w-28,h-28,c.accent,2); },
    box(ctx,x,y,s,done,c){ circle(ctx,x+s/2,y+s/2,s/2); fill(ctx,done?c.accent:c.panel); stroke(ctx,done?"#ffffff":c.line,4); },
    bar(ctx,x,y,w,h,p,c){ segments(ctx,x,y,w,h,p,16,8,c.accent,c.line); },
    dial:dialBlocks(26,26,true),
    ruleWidth:w=>324, rule(ctx,x,y,w,c){ for(let i=0;i<12;i++){ circle(ctx,x+8+i*28,y+6,7); fill(ctx,i%2?c.accent:c.accent2); } }
  }),

  skin({ id:"flip", name:"Flip Phone", era:"2003 mobiles", blurb:"A tiny colour screen, signal bars and soft keys.", icons:"pixel",
    words:{ recap:"1 New Message", done:"Sent Items", stats:"Call Log", quests:"Organiser", journal:"Drafts", media:"Picture Messages" },
    fonts:[font("Silkscreen",'Silkscreen, monospace','Silkscreen, monospace',{ headScale:.82, bodyScale:.88, weightBody:400 }), font("VT323",'VT323, monospace','VT323, monospace',{ headScale:1.2, bodyScale:1.3, weightHead:400, weightBody:400 })],
    note:"Pick the casing, the screen backlight and the colour of the menu highlight.",
    slots:[["bg","Casing"],["panel","Screen"],["accent","Menu highlight"]],
    presets:[preset("Silver",{bg:"#8d97a3",panel:"#dcecf7",accent:"#1f55a5"}), preset("Hot pink",{bg:"#c2367a",panel:"#fff0f6",accent:"#9a1f60"}), preset("Midnight",{bg:"#141a2e",panel:"#0e1c33",accent:"#ffb02e"}), preset("Lime",{bg:"#5f8f1f",panel:"#eef8d8",accent:"#355c0c"})],
    derive:v=>{ const t = readable(v.panel)==="#111111" ? "#101820" : "#f2f7ff"; return { bg:v.bg, bg2:mix(v.bg,"#000000",.35), panel:v.panel, text:t, muted:mix(t,v.panel,.3), accent:v.accent, accent2:mix(v.accent,t,.35), line:mix(v.panel,t,.25) }; },
    panel(ctx,x,y,w,h,c){ rr(ctx,x,y,w,h,14); fill(ctx,c.panel); stroke(ctx,"#00000066",6); rect(ctx,x+8,y+6,w-16,10,c.accent); },
    box(ctx,x,y,s,done,c){ rect(ctx,x,y,s,s,done?c.accent:"transparent"); frame(ctx,x,y,s,s,c.accent,4); if(done) tick(ctx,x,y,s,readable(c.accent),5); },
    bar(ctx,x,y,w,h,p,c){ segments(ctx,x,y,w,h,p,14,5,c.accent,c.line); },
    dial:dialBlocks(20,28),
    rule(ctx,x,y,w,c){ rect(ctx,x,y,w,6,c.accent); }
  }),

  skin({ id:"buddy", name:"Buddy List", era:"2002 instant messengers", blurb:"Away messages and small chat windows.",
    words:{ recap:"Away Message", done:"Signed Off", stats:"Buddy Info", quests:"Chat Rooms", journal:"Direct Connect", media:"Files Received" },
    fonts:[font("Tahoma",'Tahoma, Arimo, Geneva, sans-serif'), font("Trebuchet",'"Trebuchet MS", Arimo, sans-serif'), font("Comic",'"Comic Sans MS", "Comic Neue", cursive')],
    note:"Message windows stay white with black text; choose the desktop, the title bar and the away-note colour.",
    slots:[["bg","Desktop"],["accent","Title bar"],["accent2","Away note"]],
    presets:[preset("Sunny",{bg:"#3a6ea5",accent:"#0a4fb3",accent2:"#ffe27a"}), preset("Grape",{bg:"#5b3b8c",accent:"#4b2a85",accent2:"#f3c4ff"}), preset("Skater",{bg:"#22333b",accent:"#a4262c",accent2:"#d8f3a0"}), preset("Aqua",{bg:"#0f7c86",accent:"#05606a",accent2:"#c8f7ff"})],
    derive:v=>({ bg:v.bg, bg2:mix(v.bg,"#000000",.25), panel:"#ffffff", text:"#111111", muted:"#555a66", accent:v.accent, accent2:v.accent2, line:mix(v.accent,"#ffffff",.65) }),
    panel(ctx,x,y,w,h,c){ rect(ctx,x+8,y+8,w,h,"#00000044"); rect(ctx,x,y,w,h,c.panel); frame(ctx,x,y,w,h,c.accent,6); rect(ctx,x,y,w,14,c.accent); },
    box(ctx,x,y,s,done,c){ circle(ctx,x+s/2,y+s/2,s/2); fill(ctx,done?"#2fae4a":"#d8dbe2"); stroke(ctx,"#00000055",2); },
    bar(ctx,x,y,w,h,p,c){ rect(ctx,x,y,w,h,c.line); rect(ctx,x,y,w*p,h,c.accent); frame(ctx,x,y,w,h,c.accent,2); },
    rule(ctx,x,y,w,c){ rect(ctx,x,y,w,10,c.accent2); }
  }),

  skin({ id:"mixtape", name:"Mixtape", era:"cassette decks", blurb:"Tape labels, marker titles, side A and side B.",
    words:{ recap:"Side A", done:"Track Listing", stats:"Liner Stats", quests:"Side B", journal:"Dedication", media:"Bonus Tracks" },
    fonts:[font("Marker + Courier",'"Permanent Marker", cursive','"Courier Prime", "Courier New", monospace',{ weightHead:400, weightBody:700 }), font("Indie Flower",'"Indie Flower", cursive','"Indie Flower", cursive',{ headScale:1.1, bodyScale:1.1, weightHead:400, weightBody:400 })],
    note:"A tape deck: desk colour, label card, marker ink and the two label stripes.",
    slots:[["bg","Desk"],["panel","Label card"],["text","Marker ink"],["accent","Stripe A"],["accent2","Stripe B"]],
    presets:[preset("Chrome tape",P("#26231f","#f3ead3","#191512","#c4421a","#e3a21a")), preset("Neon dub",P("#171327","#fdf3ff","#221539","#c02874","#0f9fb8")), preset("Garage",P("#3b4636","#eae6d8","#1c2118","#8c2f23","#40663a")), preset("Blank tape",P("#c9c3b4","#ffffff","#141414","#1d4ed8","#dc2626"))],
    derive:v=>({ bg:v.bg, bg2:mix(v.bg,"#000000",.3), panel:v.panel, text:v.text, muted:mix(v.text,v.panel,.3), accent:v.accent, accent2:v.accent2, line:mix(v.text,v.panel,.75) }),
    panel(ctx,x,y,w,h,c){ rect(ctx,x+10,y+10,w,h,"#0000004d"); rr(ctx,x,y,w,h,10); fill(ctx,c.panel); rect(ctx,x,y+10,w,12,c.accent); rect(ctx,x,y+24,w,6,c.accent2); },
    box(ctx,x,y,s,done,c){ circle(ctx,x+s/2,y+s/2,s/2); stroke(ctx,c.text,4); if(done){ circle(ctx,x+s/2,y+s/2,s*.24); fill(ctx,c.accent); } },
    bar(ctx,x,y,w,h,p,c){ rr(ctx,x,y,w,h,h/2); stroke(ctx,c.text,3); rr(ctx,x+4,y+4,Math.max(0,(w-8)*p),h-8,h/2); fill(ctx,c.accent); },
    rule(ctx,x,y,w,c){ rect(ctx,x,y,w,8,c.accent); rect(ctx,x,y+12,w,5,c.accent2); }
  })
];

/* the order looks are offered in, under headings that say what kind of thing each is */
const GROUPS = [
  ["Classic and refined", ["classic","stoic","noir","gallery","blueprint"]],
  ["Adventure worlds", ["northern","hero","blocks","pixel"]],
  ["Game menus and consoles", ["phantom","terminal","memcard","channel"]],
  ["Arcade and pocket screens", ["arcade","pocket","flip"]],
  ["Early desktops and the web", ["desktop95","aero","profile","buddy"]],
  ["Paper, tape and neon", ["paper","mixtape","vhs","synth"]]
];
const ORDER = GROUPS.flatMap(g=>g[1]);
SKINS.sort((a,b)=>ORDER.indexOf(a.id)-ORDER.indexOf(b.id));

/* how each look composes its slides and its Create post screen */
const LAYOUTS = {"menu": ["stoic", "noir", "northern", "memcard"], "terminal": ["terminal", "vhs", "pocket", "flip"], "journal": ["gallery", "blueprint", "paper", "hero", "mixtape"], "window": ["desktop95", "aero", "channel", "profile", "buddy", "classic"], "score": ["pixel", "arcade", "blocks"], "poster": ["phantom", "synth"]};
for(const [layout, ids] of Object.entries(LAYOUTS)) for(const d of SKINS) if(ids.includes(d.id)) d.layout = layout;

/* ================= resolving the player's choices ================= */
const BASE_OPTIONS = [
  { k:"text", label:"Text size", type:"range", def:1, min:.85, max:1.25, step:.05 },
  { k:"density", label:"Spacing", type:"range", def:1, min:.7, max:1.35, step:.05 },
  { k:"texture", label:"Background detail", type:"range", def:1, min:0, max:1, step:.05 },
  { k:"motion", label:"Animated effects", type:"toggle", def:true }
];
const byId = id => SKINS.find(s=>s.id===id) || SKINS[0];
const optionsFor = d => [...BASE_OPTIONS, ...(d.round ? [{ k:"radius", label:"Corner roundness", type:"range", def:d.round, min:0, max:36, step:2 }] : []), ...d.options];
const saved = id => state.skinStyle?.[id] || {};
function choices(d){
  const s = saved(d.id);
  return {
    v: { ...d.presets[0].v, ...s.v },
    o: { ...Object.fromEntries(optionsFor(d).map(o=>[o.k,o.def])), ...s.o },
    font: d.fonts.find(f=>f.label===s.font) || d.fonts[0]
  };
}
const css = (name, fb)=> getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fb;
const hex6 = (v, fb)=>{ try{ return toHexAlpha(v).hex; }catch(_e){ return fb; } };
/* Classic follows whatever Theme Studio currently shows. */
function classicColors(){
  /* Classic is whatever Theme Studio says, so read it with the active look's colours switched off. */
  const root = document.documentElement, was = root.getAttribute("data-skin"), skinned = root.classList.contains("skinned");
  if(skinned){ styleEl.disabled = true; root.setAttribute("data-skin","classic"); root.classList.remove("skinned"); }
  try{ return readClassic(); }
  finally{ if(skinned){ styleEl.disabled = false; root.setAttribute("data-skin",was); root.classList.add("skinned"); } }
}
function readClassic(){
  const bg = hex6(css("--bg"),"#f6f7f9"), surface = hex6(css("--surface"),"#ffffff");
  return { bg, bg2:surface, panel:surface, text:hex6(css("--text"),"#111316"), muted:hex6(css("--muted"),"#646a73"),
    accent:hex6(css("--accent"),"#316aff"), accent2:hex6(css("--fx-mint"),"#13d9a2"), line:hex6(css("--border"),"#e3e6eb") };
}
/* A look with the player's colours, font and options applied: what the slide renderer uses. */
function resolve(id){
  const d = byId(id), { v, o, font:f } = choices(d);
  const colors = d.id==="classic" ? classicColors() : safe(d.derive(v));
  colors.ink = legible(colors.accent, colors.panel, colors.text);
  return { ...d, ...f, id:d.id, colors, opts:o,
    words:{ ...d.words, recap:window.DTLElements?.recapTitle(d) ?? d.words.recap },
    headScale:f.headScale*o.text, bodyScale:f.bodyScale*o.text,
    element:k=>saved(d.id).el?.[k]?.v,
    bg(ctx,W,H,c){ if(d.id==="classic") d.fill(ctx,W,H,c); window.DTLScenes.paint(ctx,W,H,this,c); }
  };
}
const current = ()=> resolve(state.ui?.skin);

const styleEl = document.createElement("style");
document.head.appendChild(styleEl);
let applied = "";
function applySkin(){
  const d = byId(state.ui?.skin), root = document.documentElement;
  const key = d.id + JSON.stringify(saved(d.id));
  if(key === applied) return;
  applied = key;
  root.setAttribute("data-skin", d.id);
  root.classList.toggle("skinned", d.id!=="classic");
  if(d.id === "classic"){ styleEl.textContent = ""; delete root.dataset.motion; return; }
  const { v, o, font:f } = choices(d), c = safe(d.derive(v));
  root.dataset.motion = o.motion ? "on" : "off";
  root.dataset.ruling = o.ruling || "";
  styleEl.textContent = `html[data-skin="${d.id}"]{--bg:${c.bg};--bg2:${c.bg2};--surface:${c.panel};--card2:${c.panel};--text:${c.text};--muted:${c.muted};--border:${c.line};`+
    `--ink:${legible(c.accent,c.panel,c.text)};--accent:${c.accent};--accent2:${c.accent2};--on-accent:${readable(c.accent)};--on-accent2:${readable(c.accent2)};--accent-weak:${c.accent}2e;--check:${c.accent};--warn:${legible("#fbbf24",c.panel,c.text)};--err:${legible("#ef4444",c.panel,c.text)};`+
    `--lineA:${c.accent};--lineB:${c.accent2};--grid:${c.line};--cal-red:${c.panel};--cal-mid:${mix(c.panel,c.accent,.25)};--cal-green:${mix(c.panel,c.accent,.6)};`+
    `--fx-cyan:${c.accent};--fx-mint:${c.accent2};--fx-sky:${c.accent};--hi:${mix(c.panel,"#ffffff",.8)};--lo:${mix(c.panel,"#000000",.55)};`+
    `--skin-head:${f.head};--skin-body:${f.body};--sk-head-scale:${f.headScale};`+
    /* the app's Font slider writes --font-size inline, so scale it rather than replace it */
    `--font-size:calc((16px + var(--ui-step-px)) * ${(o.text*Math.min(1.2,Math.max(.8,f.bodyScale))).toFixed(3)}) !important;`+
    `--sk-d:${o.density};--sk-tex:${o.texture};--sk-scan:${o.scan ?? 0};--sk-noise:${o.noise ?? 0};--sk-radius:${o.radius ?? 0}px;}`;
}
function changed(){ applied = ""; applySkin(); window.dispatchEvent(new Event("skinchange")); }
function setSkin(id){ state.ui.skin = id; saveState(); changed(); }
/* edit one part of the current look: edit(s=>s.v.accent = "#f00") */
function edit(fn, commit=true){
  const id = byId(state.ui?.skin).id;
  state.skinStyle ??= {};
  const s = state.skinStyle[id] ??= {};
  s.v ??= {}; s.o ??= {};
  fn(s);
  if(commit) saveState();
  changed();
}

/* Make sure web fonts are ready before drawing on canvas. */
async function loadFonts(s){
  await Promise.all([s.head, s.body, "Cinzel", "VT323"].map(f=>document.fonts.load(`600 40px ${f}`).catch(()=>{})));
}

/* ---------- preview card ---------- */
function paintSample(cv, s){
  const ctx = cv.getContext("2d"), c = s.colors;
  ctx.save(); ctx.scale(cv.width/1080, cv.height/720);
  s.bg(ctx,1080,720,c); s.panel(ctx,110,150,860,450,c);
  ctx.fillStyle = c.text; ctx.textAlign = "left";
  ctx.font = `${s.weightHead} ${Math.round(72*s.headScale)}px ${s.head}`;
  ctx.fillText(s.caps ? s.words.recap.toUpperCase() : s.words.recap, 165, 285, 750);
  ["Stretch","Read 10 pages"].forEach((t,i)=>{
    s.box(ctx,170,340+i*85,46,i===0,c);
    ctx.fillStyle = c.text; ctx.textAlign = "left"; ctx.font = `${s.weightBody} ${Math.round(40*s.bodyScale)}px ${s.body}`;
    ctx.fillText(t,245,378+i*85,680);
  });
  s.bar(ctx,170,525,740,30,.65,c);
  ctx.restore();
}
function swatch(id){
  const cv = document.createElement("canvas"); cv.width = 360; cv.height = 240;
  const s = resolve(id);
  paintSample(cv, s);
  loadFonts(s).then(()=>paintSample(cv, s));
  return cv;
}
function openSkinPicker(){
  let dlg = document.getElementById("skinDialog");
  if(!dlg){ dlg = el("dialog", { id:"skinDialog", class:"dtl-dialog" }); document.body.appendChild(dlg); }
  const scroll = dlg.scrollTop;
  dlg.textContent = "";
  const grid = el("div", { class:"skin-groups" });
  const chosen = byId(state.ui?.skin).id;
  for(const [heading, ids] of GROUPS){
    const row = el("div", { class:"skin-grid" });
    for(const s of ids.map(byId)){
      row.append(el("button", { type:"button", class:"skin-card"+(chosen===s.id?" active":""), "data-skin-id":s.id, onclick:()=>{ setSkin(s.id); openSkinPicker(); } },
        swatch(s.id), el("strong", {}, s.name), el("span", { class:"muted small" }, s.era ? `${s.era}. ${s.blurb}` : s.blurb)));
    }
    grid.append(el("h4", { class:"skin-group-head" }, heading), row);
  }
  dlg.append(el("div", { class:"dlg-head" }, "Aesthetic", el("button", { class:"dlg-close", type:"button", "data-close-dialog":"", "aria-label":"Close" }, "✕")),
    el("div", { class:"dlg-body" },
      el("button", { class:"btn primary", type:"button", onclick:()=>{ dlg.close(); window.DTLEditor ? DTLEditor.active || DTLEditor.open() : openThemeDialog(); } }, "Edit this look on the page"),
      grid));
  window.dispatchEvent(new CustomEvent("skinpicker", { detail:dlg.querySelector(".dlg-body") }));
  if(!dlg.open) dlg.showModal();
  dlg.scrollTop = scroll;
}

window.DTLSkins = { contrast, mix, readable, list:SKINS, byId, resolve, current, palette:s=>s.colors, choices, optionsFor, loadFonts, paintSample, setSkin, edit, apply:applySkin, openSkinPicker, rr, rng };

/* undo, redo and imports replace state, so re-apply after each render */
const baseRender = window.render;
window.render = function(){ applySkin(); return baseRender.apply(this, arguments); };
applySkin();
})();
