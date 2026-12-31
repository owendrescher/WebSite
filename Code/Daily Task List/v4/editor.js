/* The margin editor. "Theme" turns the page itself into the editor: the left margin lists every
   piece with a show/hide switch, the right margin holds the look (palette, colours, lettering)
   or the five takes on whichever piece was clicked. Narrow screens get one sheet at the bottom. */
(function(){
"use strict";
const S = window.DTLSkins, E = window.DTLElements;
const root = document.documentElement;
let on = false, picked = null, pane = "pieces", left, right, classicStudio = window.openThemeDialog;

const items = ()=> E.list();
const current = ()=> items().find(i=>i.id===picked) || null;

/* ---------- marking the page ---------- */
function mark(){
  document.querySelectorAll("[data-edit]").forEach(n=>{ n.removeAttribute("data-edit"); n.removeAttribute("data-edit-on"); n.removeAttribute("data-edit-label"); });
  if(!on) return;
  for(const it of items()){
    if(!it.selector || it.id==="recap" || it.id==="rowbuttons" && items().some(i=>i.id==="rowstyle")) continue;
    let nodes; try{ nodes = document.querySelectorAll(it.selector); }catch(_e){ continue; }
    nodes.forEach(n=>{
      if(n.closest("#edLeft, #edRight") || n.dataset.edit) return;
      n.dataset.edit = it.id; n.dataset.editLabel = it.label;
      if(it.id===picked) n.dataset.editOn = "";
    });
  }
}

/* ---------- panels ---------- */
function pick(id, scroll){
  picked = id; pane = id ? "piece" : "look";
  draw();
  if(scroll && id) document.querySelector(`[data-edit="${id}"]`)?.scrollIntoView({ block:"center", behavior:"smooth" });
}
function toggle(it){ E.update(it, { off:!E.hidden(it) }); draw(); }

function pieces(){
  const box = el("div", { class:"ed-scroll" });
  box.append(el("p", { class:"ed-help" }, "Click a piece here or on the page. Untick to remove it."));
  let group = "";
  for(const it of items()){
    if(it.group !== group){ group = it.group; box.append(el("h4", {}, group)); }
    const gone = E.hidden(it);
    const tick = el("input", { type:"checkbox", "aria-label":"Show "+it.label });
    tick.checked = !gone;
    if(it.id==="background" || it.id==="counttext" || it.id==="calendar" && !it.feature || it.id==="checkbox" || it.id==="rowstyle") tick.style.visibility = "hidden";
    tick.onchange = ()=>toggle(it);
    const name = it.feature ? el("span", { class:"ed-name" }, it.label)
      : el("button", { type:"button", class:"ed-name", onclick:()=>pick(it.id, true) }, it.label, el("small", {}, it.names[E.variant(it)] || ""));
    box.append(el("div", { class:"ed-item"+(picked===it.id && !it.feature?" on":"")+(gone?" gone":""), "data-item":it.id+(it.feature?"-show":"") }, tick, name));
  }
  box.append(el("button", { class:"btn", type:"button", onclick:()=>{ E.restoreAll(); draw(); } }, "Restore everything"));
  return box;
}

function piece(it){
  const box = el("div", { class:"ed-scroll" });
  const gone = E.hidden(it), v = E.variant(it), s = E.saved(it.id);
  box.append(el("button", { class:"btn small", type:"button", onclick:()=>pick(null) }, "‹ Whole look"), el("h3", {}, it.label));
  const list = el("div", { class:"ed-variants" });
  it.names.forEach((name,i)=>{
    list.append(el("button", { type:"button", class:"ed-variant"+(!gone && !s.text && v===i ? " on" : ""), "data-v":String(i), onclick:()=>{ E.update(it, { v:i, off:false, text:"" }); draw(); } },
      el("b", {}, String(i+1)), el("span", {}, name)));
  });
  box.append(list);
  if(it.text){
    const input = el("input", { class:"input", value:s.text || "", placeholder:it.text[v], maxlength:"90", "aria-label":"Your own wording" });
    input.onchange = ()=>{ E.update(it, { text:input.value.trim(), off:false }); draw(); };
    box.append(el("h4", {}, "Say something else"), input);
    if(it.id !== "recap") box.append(el("p", { class:"ed-help" }, "Live numbers: {level} {done} {total} {left} {pct} {streak} {all} {date} {day} {time}"));
  }
  if(it.id !== "background" && it.id !== "counttext" && it.id !== "checkbox" && it.id !== "rowstyle" && it.id !== "calendar")
    box.append(el("button", { class:"btn", type:"button", "data-remove":"", onclick:()=>toggle(it) }, gone ? "Put it back" : "Remove it"));
  return box;
}

function lookPane(){
  const d = S.byId(state.ui.skin), box = el("div", { class:"ed-scroll" });
  box.append(el("h3", {}, d.name), el("button", { class:"btn", type:"button", onclick:()=>S.openSkinPicker() }, "Change look"));
  if(d.id === "classic"){
    box.append(el("p", { class:"ed-help" }, "The original look has its own colour studio."),
      el("button", { class:"btn primary", type:"button", onclick:()=>classicStudio() }, "Open colour studio"));
    return box;
  }
  const { v, o, font } = S.choices(d);
  const presets = el("div", { class:"ed-presets" });
  for(const p of d.presets){
    const c = d.derive(p.v), sel = d.slots.every(([k])=>v[k]===p.v[k]);
    presets.append(el("button", { type:"button", class:"btn ts-preset"+(sel?" primary":""), onclick:()=>{ S.edit(s=>s.v = { ...p.v }); E.apply(); draw(); } },
      el("span", { class:"ts-chips" }, ...[c.bg,c.panel,c.text,c.accent,c.accent2].map(x=>el("i", { style:"background:"+x }))), p.name));
  }
  box.append(el("h4", {}, "Palettes"), presets, el("h4", {}, "Colours"));
  for(const [key,label] of d.slots){
    const input = el("input", { type:"color", value:v[key], "data-slot":key });
    input.oninput = ()=>S.edit(s=>s.v[key] = input.value, false);
    input.onchange = ()=>{ S.edit(s=>s.v[key] = input.value); draw(); };
    box.append(el("label", { class:"ed-row" }, el("span", {}, label), input));
  }
  box.append(el("h4", {}, "Feel"));
  if(d.fonts.length > 1){
    const sel = el("select", { class:"select" }, ...d.fonts.map(f=>el("option", { value:f.label }, f.label)));
    sel.value = font.label; sel.onchange = ()=>{ S.edit(s=>s.font = sel.value); draw(); };
    box.append(el("label", { class:"ed-row col" }, el("span", {}, "Lettering"), sel));
  }
  for(const opt of S.optionsFor(d)){
    let input;
    if(opt.type === "select"){
      input = el("select", { class:"select" }, ...opt.choices.map(([val,label])=>el("option", { value:val }, label)));
      input.value = o[opt.k]; input.onchange = ()=>S.edit(s=>s.o[opt.k] = input.value);
    }else if(opt.type === "toggle"){
      input = el("input", { type:"checkbox" }); input.checked = !!o[opt.k];
      input.onchange = ()=>S.edit(s=>s.o[opt.k] = input.checked);
    }else{
      input = el("input", { type:"range", class:"range", min:String(opt.min), max:String(opt.max), step:String(opt.step) });
      input.value = o[opt.k];
      input.oninput = ()=>S.edit(s=>s.o[opt.k] = Number(input.value), false);
      input.onchange = ()=>S.edit(s=>s.o[opt.k] = Number(input.value));
    }
    input.dataset.opt = opt.k;
    box.append(el("label", { class:"ed-row col" }, el("span", {}, opt.label), input));
  }
  box.append(el("button", { class:"btn", type:"button", onclick:()=>{ S.edit(s=>{ s.v = {}; s.o = {}; delete s.font; delete s.el; }); render(); renderCalendar(); draw(); } }, "Reset this look"));
  return box;
}

const wide = ()=> window.innerWidth >= 1100;
/* between the margins the whole page is shown in miniature, background and all */
const PANEL = 264;
function fitPage(){
  const vw = document.documentElement.clientWidth, k = on && wide() ? (vw - PANEL*2)/vw : 1;
  const next = k === 1 ? "" : k.toFixed(4);
  if((root.style.getPropertyValue("--ed-k") || "") === next) return;
  if(next){ root.style.setProperty("--ed-k", next); root.dataset.fit = ""; }
  else{ root.style.removeProperty("--ed-k"); delete root.dataset.fit; }
  window.DTLScenes?.redraw();
}
function draw(){
  if(!on) return;
  fitPage();
  const keep = [left, right].map(p=>p.querySelector(".ed-scroll")?.scrollTop || 0);
  const it = current();
  if(picked && (!it || it.feature)) picked = null;
  const detail = current() ? piece(current()) : lookPane();
  left.textContent = ""; right.textContent = "";
  const done = el("button", { class:"btn primary", type:"button", "data-done":"", onclick:close }, "Done");
  if(wide()){
    right.hidden = false;
    left.append(el("header", {}, el("strong", {}, "Pieces")), pieces());
    right.append(el("header", {}, el("strong", {}, "Edit"), done), detail);
  }else{
    right.hidden = true;
    if(pane === "piece" && !current()) pane = "look";
    const tab = (id,label)=> el("button", { class:"btn small"+((pane===id || id==="look" && pane==="piece")?" primary":""), type:"button", onclick:()=>{ pane = id; if(id==="look") picked = null; draw(); } }, label);
    left.append(el("header", {}, tab("pieces","Pieces"), tab("look","Edit"), done), pane==="pieces" ? pieces() : detail);
  }
  [left, right].forEach((p,i)=>{ const s = p.querySelector(".ed-scroll"); if(s) s.scrollTop = keep[i]; });
  mark();
}

/* clicks on the page choose a piece instead of doing their usual job */
function intercept(e){
  if(!on || e.target.closest("#edLeft, #edRight, dialog, #themeBtn, #styleBtn")) return;
  const hit = e.target.closest("[data-edit]");
  e.preventDefault(); e.stopPropagation();
  if(!hit || e.type !== "click") return;
  const it = items().find(i=>i.id===hit.dataset.edit);
  if(!it) return;
  if(it.feature){ picked = null; pane = "pieces"; draw(); left.querySelector(`[data-item="${it.id}-show"]`)?.scrollIntoView({ block:"center" }); left.querySelector(`[data-item="${it.id}-show"]`)?.classList.add("on"); }
  else pick(it.id);
}

function open(){
  if(!left){
    left = el("aside", { id:"edLeft", class:"ed-panel", "aria-label":"Page pieces" });
    right = el("aside", { id:"edRight", class:"ed-panel", "aria-label":"Edit" });
    document.body.append(left, right);
    for(const t of ["click","dblclick","pointerdown","mousedown","contextmenu"]) document.addEventListener(t, intercept, true);
    document.addEventListener("keydown", e=>{ if(on && e.key==="Escape" && !document.querySelector("dialog[open]")) close(); });
    window.addEventListener("resize", ()=>draw());
    window.addEventListener("hudchange", ()=>mark());
    window.addEventListener("skinchange", ()=>{ if(on){ E.apply(); mark(); } });
  }
  on = true; picked = null; pane = "look";
  left.dataset.skin = state.ui.skin;
  root.classList.add("editing");
  left.hidden = false;
  draw();
}
function close(){
  on = false; picked = null;
  root.classList.remove("editing");
  left.hidden = right.hidden = true;
  fitPage();
  mark();
}

/* the page redraws itself often: keep the outlines on the new nodes */
for(const name of ["render","renderCalendar"]){
  const base = window[name];
  window[name] = function(){ const r = base.apply(this, arguments); if(on) mark(); return r; };
}
/* picking another look changes what there is to edit */
window.addEventListener("skinchange", ()=>{ if(on && left.dataset.skin !== state.ui.skin){ left.dataset.skin = state.ui.skin; picked = null; draw(); } });

window.openThemeDialog = ()=> on ? close() : open();
window.DTLEditor = { open, close, pick:id=>pick(id), get active(){ return on; } };
})();
