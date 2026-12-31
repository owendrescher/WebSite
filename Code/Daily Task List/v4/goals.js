/* Long-term goals: a total to add up to, or a personal best to reach, fed by a daily task. */
window.DTLGoals = (function(){
"use strict";
const list = ()=> state.goals ??= [];
const iso = ()=> toISODate(today());
const round = n => Math.round(n*10)/10;
const dayGap = (a,b)=> Math.round((fromISODate(b)-fromISODate(a))/864e5);
const when = d => d.toLocaleDateString(undefined,{ month:"short", day:"numeric", year:"numeric" });
const taskOf = g => state.tasks.find(t=>t.id===g.taskId);

/* what each day added, in the goal's own unit */
function additions(g){
  const out = {};
  const task = taskOf(g);
  if(task && g.type === "total") for(const [d, day] of Object.entries(state.logs||{})){
    const e = day[String(task.id)];
    if(!e || d < g.since || d > iso()) continue;
    const counts = getRevisionForDate(task, d)?.amount || latestRevision(task)?.amount;
    const raw = counts ? Number(e.amount)||0 : e.completed ? 1 : 0;
    if(raw) out[d] = raw / (counts ? g.per||1 : 1);
  }
  for(const x of g.logs||[]) if(g.type === "total") out[x.d] = (out[x.d]||0) + x.v;
  return out;
}

function progress(g){
  const now = iso(), task = taskOf(g);
  const practised = task ? Array.from({length:28},(_,i)=>toISODate(addDays(today(),-i))).filter(d=>getStatus(d, task.id)).length : null;
  let value, perDay = 0, waiting = "";
  if(g.type === "total"){
    const added = additions(g);
    value = (g.start||0) + Object.values(added).reduce((a,v)=>a+v,0);
    const span = Math.min(28, Math.max(7, dayGap(g.since, now)+1));
    perDay = Object.entries(added).filter(([d])=>dayGap(d, now) < span).reduce((a,[,v])=>a+v,0) / span;
    if(!perDay) waiting = "A finish date appears once there is recent progress.";
  }else{
    const logs = [...(g.logs||[])].sort((a,b)=>a.d.localeCompare(b.d));
    value = Math.max(g.start||0, ...logs.map(x=>x.v));
    let best = g.start||0;
    const points = logs.map(x=>({ x:dayGap(g.since, x.d), y:best = Math.max(best, x.v) }));
    if(points.length >= 3 && points.at(-1).x - points[0].x >= 7){
      const mx = points.reduce((a,p)=>a+p.x,0)/points.length, my = points.reduce((a,p)=>a+p.y,0)/points.length;
      const spread = points.reduce((a,p)=>a+(p.x-mx)**2,0);
      perDay = spread ? Math.max(0, points.reduce((a,p)=>a+(p.x-mx)*(p.y-my),0)/spread) : 0;
      if(!perDay) waiting = "No improvement in the logged results yet.";
    }else waiting = "Log three results at least a week apart to see a date.";
  }
  const done = value >= g.target;
  const days = perDay ? Math.ceil((g.target - value)/perDay) : null;
  const finish = done || days === null ? null : days > 1100 ? "More than three years away at this pace." : `On pace for ${when(addDays(today(), days))}.`;
  return { value:round(value), done, frac:Math.min(1, value/g.target), practised,
    note: done ? "Reached." : finish || waiting };
}

function logValue(g, v){
  (g.logs ??= []).push({ d:iso(), v });
  saveState(); draw();
}

/* ---------- the card under the task list ---------- */
const card = el("div", { id:"goalsCard", class:"card group-card" });
function draw(){
  if(!list().length){ card.remove(); return; }
  if(!card.isConnected) (document.getElementById("libraryBar") || document.getElementById("listRoot")).before(card);
  card.textContent = "";
  card.append(el("div", { class:"group-head" },
    el("div", { class:"group-left" }, el("div", { class:"group-title" }, "Goals"), el("div", { class:"muted" }, `${list().length}`)),
    el("button", { type:"button", class:"btn", onclick:()=>edit() }, "＋ Add")));
  for(const g of list()){
    const p = progress(g), task = taskOf(g);
    const input = el("input", { class:"input goal-input", type:"number", step:"any", min:"0", "aria-label":g.type==="best" ? `Today's result for ${g.title}` : `Add to ${g.title}`, placeholder:g.type==="best" ? "today" : "add" });
    const add = ()=>{ const v = Number(input.value); if(v > 0) logValue(g, v); };
    input.addEventListener("keydown", e=>{ if(e.key === "Enter") add(); });
    card.append(el("div", { class:"goal", "data-gid":String(g.id) },
      el("div", { class:"goal-top" },
        el("button", { type:"button", class:"goal-title", title:"Edit goal", onclick:()=>edit(g) }, g.title),
        el("span", { class:"goal-count" }, `${p.value} of ${g.target} ${g.unit}`)),
      el("span", { class:"goal-bar" }, el("i", { style:`width:${p.frac*100}%` })),
      el("div", { class:"goal-foot" },
        el("span", { class:"muted small" }, [p.note, task ? `${latestRevision(task).name}: ${p.practised} of the last 28 days.` : ""].filter(Boolean).join(" ")),
        el("span", { class:"goal-log" }, input, el("button", { type:"button", class:"btn small", onclick:add }, g.type==="best" ? "Log" : "Add")))));
  }
  window.dispatchEvent(new Event("goalsdrawn"));
}

/* ---------- add and edit ---------- */
let dialog;
function edit(g){
  if(!dialog){ dialog = el("dialog", { id:"goalDialog" }); document.body.append(dialog); }
  const field = (label, control) => el("div", { class:"dlg-row" }, el("label", { for:control.id }, label), control);
  const input = (id, attrs) => el("input", { class:"input", id, ...attrs });
  const title = input("goalTitle", { value:g?.title || "", placeholder:"Read 20 books" });
  const type = el("select", { class:"select", id:"goalType" }, el("option", { value:"total" }, "Add up to a total"), el("option", { value:"best" }, "Reach a personal best"));
  type.value = g?.type || "total";
  const target = input("goalTarget", { type:"number", step:"any", min:"0", value:g?.target ?? "", placeholder:"20" });
  const unit = input("goalUnit", { value:g?.unit || "", placeholder:"books, seconds, km" });
  const task = el("select", { class:"select", id:"goalTask" }, el("option", { value:"" }, "No linked task"),
    ...tasksPresentForDate(iso()).map(x=>el("option", { value:String(x.task.id) }, x.rev.name)));
  task.value = g?.taskId ? String(g.taskId) : "";
  const per = input("goalPer", { type:"number", step:"any", min:"0", value:g?.per || 1 });
  const perRow = field("", per);
  const start = input("goalStart", { type:"number", step:"any", min:"0", value:g?.start || "", placeholder:"0" });
  const since = input("goalSince", { type:"date", value:g?.since || iso(), max:iso() });
  const help = el("div", { class:"muted small" });
  const sync = ()=>{
    const linked = state.tasks.find(t=>t.id===Number(task.value)), counts = linked && latestRevision(linked).amount;
    perRow.hidden = !(counts && type.value === "total");
    if(counts) perRow.firstChild.textContent = `${counts.unit || "Amount"} per 1 ${unit.value.trim() || "unit"}`;
    help.textContent = type.value === "best" ? "Log your result from the goal whenever you test it."
      : !linked ? "Add progress by hand from the goal."
      : counts ? "The task's daily amounts add up toward the goal." : "Each day you complete the task adds 1.";
  };
  for(const n of [type, task, unit]) n.addEventListener("change", sync);

  const save = ()=>{
    if(!title.value.trim()){ alert("Give the goal a name."); return; }
    if(!(Number(target.value) > 0)){ alert("The target should be more than zero."); return; }
    const next = { id:g?.id || Date.now(), title:title.value.trim(), type:type.value, target:Number(target.value), unit:unit.value.trim(),
      taskId:Number(task.value) || null, per:Number(per.value) || 1, start:Number(start.value) || 0, since:since.value || iso(), logs:g?.type === type.value ? g.logs : [] };
    const at = list().findIndex(x=>x.id===next.id);
    if(at < 0) list().push(next); else list()[at] = next;
    saveState(); dialog.close(); draw();
  };
  const remove = ()=>{
    if(!confirm(`Delete the goal “${g.title}”? The task and its history stay.`)) return;
    state.goals = list().filter(x=>x.id!==g.id);
    saveState(); dialog.close(); draw();
  };

  dialog.replaceChildren(
    el("div", { class:"dlg-head" }, g ? "Edit goal" : "New goal", el("button", { class:"dlg-close", type:"button", "aria-label":"Close", onclick:()=>dialog.close() }, "✕")),
    el("div", { class:"dlg-body" }, field("Goal", title), field("Kind", type), field("Target", target), field("Unit", unit),
      field("Daily task", task), perRow, field("Already done", start), field("Count from", since), help),
    el("div", { class:"dlg-foot" }, g ? el("button", { type:"button", class:"btn", onclick:remove }, "Delete") : null,
      el("button", { type:"button", class:"btn", onclick:()=>dialog.close() }, "Cancel"),
      el("button", { type:"button", class:"btn primary", onclick:save }, "Save")));
  sync();
  dialog.showModal();
}

/* ways in: the row of buttons under the list, and the Tasks menu */
function addButton(){
  const bar = document.getElementById("libraryBar");
  if(bar && !bar.querySelector(".goal-add") && !bar.querySelector(".lib-welcome") && !list().length)
    bar.append(el("button", { type:"button", class:"btn goal-add", onclick:()=>edit() }, "Add a goal"));
}
const menu = document.querySelector("#actionMenuToolbar [data-menu] .menu-list");
if(menu) menu.prepend(el("button", { class:"menu-item", type:"button", onclick:e=>{ e.target.closest(".menu").classList.remove("open"); edit(); } }, "New goal…"));

const baseRender = window.render;
window.render = function(){ const r = baseRender.apply(this, arguments); addButton(); draw(); return r; };

return { list, progress, edit, draw };
})();
