/* One task's history: a year of days, streaks, which weekdays get missed, and amount or time trends. */
window.DTLHistory = (function(){
"use strict";
const WEEKDAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const NS = "http://www.w3.org/2000/svg";
const monthDay = d => d.toLocaleDateString(undefined,{ month:"short", day:"numeric", ...(d.getFullYear() === new Date(toISODate(today())+"T00:00").getFullYear() ? {} : { year:"numeric" }) });
const svg = (tag, attrs={}, ...kids)=>{
  const n = document.createElementNS(NS, tag);
  for(const [k,v] of Object.entries(attrs)) n.setAttribute(k, v);
  n.append(...kids);
  return n;
};

/* every day from the task's first until today */
function days(task){
  const first = (task.revisions||[]).map(r=>r.effective).sort()[0];
  const logged = Object.keys(state.logs||{}).filter(d=>getStatus(d, task.id)).sort()[0];
  const appStart = Object.keys(state.logs||{}).filter(d=>Object.keys(state.logs[d]).length).sort()[0] || toISODate(today());
  const out = [], end = toISODate(today());
  // a task dated before any logging starts where the log does
  let iso = first && first > appStart ? first : appStart;
  if(logged && logged < iso) iso = logged;
  for(let i=0;i<3000 && iso<=end;i++){
    const rev = getRevisionForDate(task, iso) || latestRevision(task);
    const entry = getLogEntry(iso, task.id);
    const done = !!entry?.completed;
    out.push({ iso, date:fromISODate(iso), done, due:!rev.deleted && DTLPlan.due(task, rev, iso), amount:Number(entry?.amount)||0, spent:Number(entry?.spent)||0 });
    iso = toISODate(addDays(fromISODate(iso), 1));
  }
  return out;
}
function summarise(list){
  let best = 0, run = 0, done = 0, due = 0;
  const week = Array.from({length:7},()=>({ due:0, missed:0 }));
  const today_ = toISODate(today());
  for(const d of list){
    if(d.done){ run++; done++; best = Math.max(best, run); }
    else if(d.due && d.iso !== today_) run = 0;
    if(d.done || (d.due && d.iso !== today_)){
      due++;
      const w = week[(d.date.getDay()+6)%7];
      w.due++; if(!d.done) w.missed++;
    }
  }
  return { best, done, due, rate: due ? Math.round(done/due*100) : 0, week };
}

function heatmap(list){
  const byDay = new Map(list.map(d=>[d.iso,d]));
  const end = today(), monday = addDays(end, -((end.getDay()+6)%7));
  const start = addDays(monday, -52*7);
  const g = svg("svg", { class:"heat", viewBox:"0 0 689 107", width:"689", height:"107", role:"img", "aria-label":"The last year, one square a day" });
  let month = -1, labelled = -99;
  for(let w=0;w<53;w++){
    const top = addDays(start, w*7);
    if(top.getMonth() !== month){
      month = top.getMonth();
      if(w - labelled >= 3 && w < 51){ g.append(svg("text", { x:w*13, y:10, "font-size":10, fill:"currentColor" }, top.toLocaleDateString(undefined,{ month:"short" }))); labelled = w; }
    }
    for(let i=0;i<7;i++){
      const date = addDays(top,i), iso = toISODate(date);
      if(date > end) continue;
      const d = byDay.get(iso);
      const state_ = d?.done ? "done" : d?.due ? "missed" : d ? "rest" : "before";
      g.append(svg("rect", { x:w*13, y:16+i*13, width:11, height:11, class:state_ },
        svg("title", {}, `${monthDay(date)}: ${({done:"done",missed:"not done",rest:"rest day",before:"not tracked"})[state_]}`)));
    }
  }
  return g;
}

/* a line of daily values, with the target dashed across */
function trend(points, target, unit){
  const W = 640, H = 130, top = Math.max(target||0, ...points.map(p=>p.v), 1) * 1.1;
  const x = i => points.length > 1 ? 4 + i*(W-8)/(points.length-1) : W/2, y = v => H-18 - v/top*(H-28);
  const g = svg("svg", { class:"trend", viewBox:`0 0 ${W} ${H}`, role:"img", "aria-label":`${unit} per day` });
  if(target) g.append(svg("line", { x1:0, x2:W, y1:y(target), y2:y(target), stroke:"currentColor", "stroke-dasharray":"5 5", opacity:".55" }),
    svg("text", { x:W, y:y(target)-4, "text-anchor":"end", "font-size":11, fill:"currentColor" }, `target ${target}`));
  g.append(svg("polyline", { points:points.map((p,i)=>`${x(i)},${y(p.v)}`).join(" "), fill:"none", stroke:"currentColor", "stroke-width":2 }));
  points.forEach((p,i)=>g.append(svg("circle", { cx:x(i), cy:y(p.v), r:2.5, fill:"currentColor" }, svg("title", {}, `${monthDay(p.date)}: ${p.v} ${unit}`))));
  g.append(svg("text", { x:0, y:H-2, "font-size":11, fill:"currentColor" }, monthDay(points[0].date)),
    svg("text", { x:W, y:H-2, "text-anchor":"end", "font-size":11, fill:"currentColor" }, monthDay(points.at(-1).date)));
  return g;
}

let dialog;
function open(taskId){
  const task = state.tasks.find(t=>t.id===taskId);
  if(!task) return;
  const rev = latestRevision(task);
  const list = days(task), s = summarise(list);
  if(!dialog){
    dialog = el("dialog", { id:"historyDialog" });
    document.body.append(dialog);
  }
  const stat = (n, label) => el("div", { class:"hist-stat" }, el("b", {}, String(n)), el("span", {}, label));
  const body = el("div", { class:"dlg-body" },
    el("div", { class:"muted" }, [rev.category, DTLPlan.scheduleText(rev) || "Every day", list.length ? "since " + monthDay(list[0].date) : ""].filter(Boolean).join(", ")),
    el("div", { class:"hist-stats" },
      stat(DTLPlan.streak(taskId, toISODate(today())), "current streak"), stat(s.best, "best streak"),
      stat(s.rate + "%", "of due days"), stat(s.done, "times done")),
    el("div", { class:"heat-scroll" }, heatmap(list)));

  /* weekdays */
  const rated = s.week.map((w,i)=>({ ...w, i, p: w.due ? w.missed/w.due : 0 }));
  const worst = rated.filter(w=>w.due>=3 && w.missed>=2).sort((a,b)=>b.p-a.p)[0];
  body.append(el("h4", {}, "Missed by weekday"),
    el("div", { class:"hist-week" }, ...rated.map(w=>el("div", { title: w.due ? `${w.missed} of ${w.due} missed` : "No days yet" },
      el("span", { class:"hist-bar" }, el("i", { style:`height:${Math.round(w.p*100)}%` })),
      el("span", {}, WEEKDAYS[w.i].slice(0,3))))),
    el("div", { class:"muted" }, s.due < 7 ? "A week or two of history will show a pattern here."
      : worst ? `${WEEKDAYS[worst.i]} is missed most: ${worst.missed} of ${worst.due}.` : "No weekday stands out."));

  /* amounts and time */
  const series = (key, target, unit, title)=>{
    const points = list.filter((d,i)=>i >= list.length-60 && (d[key] || d.due)).map(d=>({ date:d.date, v:d[key] }));
    if(!points.some(p=>p.v)) return;
    body.append(el("h4", {}, title), trend(points, target, unit));
  };
  if(rev.amount) series("amount", rev.amount.target, rev.amount.unit || "", (rev.amount.unit ? rev.amount.unit[0].toUpperCase() + rev.amount.unit.slice(1) : "Amount") + " per day");
  series("spent", Number(rev.minutes)||0, "minutes", "Timed minutes per day");

  dialog.replaceChildren(
    el("div", { class:"dlg-head" }, rev.name, el("button", { class:"dlg-close", type:"button", "aria-label":"Close", onclick:()=>dialog.close() }, "✕")),
    body,
    el("div", { class:"dlg-foot" }, el("button", { class:"btn", type:"button", onclick:()=>{ dialog.close(); openEdit(taskId); } }, "Edit task"),
      rev.deleted ? null : el("button", { class:"btn", type:"button", onclick:()=>{ dialog.close(); window.DTLFocus?.start(taskId); render(); } }, "Start timer"),
      el("button", { class:"btn primary", type:"button", onclick:()=>dialog.close() }, "Close")));
  dialog.showModal();
  const scroll = dialog.querySelector(".heat-scroll");
  scroll.scrollLeft = scroll.scrollWidth;
}
return { open };
})();
