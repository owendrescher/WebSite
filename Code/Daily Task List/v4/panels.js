/* Where quests and weekly tasks live: tabs, a compact strip, a full-screen journal, or the old sidebars. */
(function(){
"use strict";
const LAYOUTS = [
  ["tabs", "Tabs", "Today, Quests and Week share the middle column."],
  ["strip", "Strip", "Weekly chips and quest tickets above today's tasks."],
  ["journal", "Journal", "Hidden until you open it."],
  ["sidebars", "Sidebars", "The original side columns."]
];
const root = document.documentElement;
const current = ()=> LAYOUTS.some(l=>l[0]===state.ui.panels) ? state.ui.panels : "tabs";
let host, bar, box, tab = "today";

function ensureHost(){
  if(host) return;
  bar = el("nav", { id:"dtlTabs", "aria-label":"Sections" });
  box = el("div", { id:"dtlPanels" });
  host = el("div", { id:"dtlHost" }, bar, box);
  document.getElementById("panelDock").before(host);
}

function counts(){
  const week = state.weeklyBoard?.weeks?.[isoWeekKeyFromDate(curDate)]?.done || {};
  const weekly = state.weeklyBoard?.templates || [];
  const score = computeScore(toISODate(curDate));
  return {
    today: `${score.doneAll}/${score.totalAll}`,
    quests: String((state.quests?.items || []).filter(q=>!q.failedAt && !q.completedAt).length),
    week: `${weekly.filter(t=>week[t.id]).length}/${weekly.length}`
  };
}

function drawBar(){
  if(!bar) return;
  const mode = current(), n = counts();
  bar.textContent = "";
  const btn = (label, count, on, click)=> el("button", { type:"button", class:"dtl-tab"+(on?" on":""), onclick:click }, label, el("span", {}, count));
  if(mode === "tabs"){
    for(const [id,label] of [["today","Today"],["quests","Quests"],["week","Week"]])
      bar.append(btn(label, n[id], tab===id, ()=>{ tab = id; root.dataset.tab = id; drawBar(); }));
  }else if(mode === "journal"){
    const open = root.classList.contains("journal-open");
    bar.append(btn(open ? "Close journal" : "Open journal (J)", `${n.quests} quests · ${n.week} week`, open, toggleJournal));
  }
}
function toggleJournal(){ root.classList.toggle("journal-open"); drawBar(); }

function mount(){
  ensureHost();
  const mode = current();
  root.dataset.panels = mode;
  root.dataset.tab = tab;
  if(mode !== "journal") root.classList.remove("journal-open");
  if(mode === "sidebars"){ host.style.display = "none"; return; }
  host.style.display = "";
  _rememberPanelHomes();
  for(const id of ["questBoard","weeklyBoardCard"]){
    const n = document.getElementById(id);
    if(n && n.parentNode !== box) box.append(n);
  }
  root.dataset.layoutState = "flow";
  root.dataset.view = "flow";
  root.dataset.drawerOpen = "";
  drawBar();
}

const baseLayout = window.applyResponsiveLayout;
window.applyResponsiveLayout = function(){
  mount();
  if(current() !== "sidebars") return;
  restorePanelsFromFlow();
  baseLayout.apply(this, arguments);
  restorePanelsFromFlow();
};
const baseView = window.applyViewportView;
window.applyViewportView = function(){
  if(current() === "sidebars") return baseView.apply(this, arguments);
  root.dataset.view = "flow";
};
for(const name of ["render","renderQuestBoard"]){
  const base = window[name];
  window[name] = function(){ const r = base.apply(this, arguments); drawBar(); return r; };
}

document.addEventListener("keydown", e=>{
  if(current() !== "journal" || document.querySelector("dialog[open]") || isTypingContext(document.activeElement)) return;
  if(e.key.toLowerCase()==="j" && !e.ctrlKey && !e.metaKey && !e.altKey) toggleJournal();
  else if(e.key==="Escape" && root.classList.contains("journal-open")) toggleJournal();
});

window.addEventListener("skinpicker", e=>{
  const list = el("div", { class:"layout-grid" });
  for(const [id,name,desc] of LAYOUTS){
    list.append(el("button", { type:"button", class:"skin-card"+(current()===id?" active":""), onclick:()=>{
      state.ui.panels = id; saveState(); window.applyResponsiveLayout();
      list.querySelectorAll("button").forEach(b=>b.classList.toggle("active", b.dataset.id===id));
    }, "data-id":id }, el("strong", {}, name), el("span", { class:"muted small" }, desc)));
  }
  e.detail.append(el("h4", {}, "Quests & weekly tasks"), list);
});

mount();
})();
