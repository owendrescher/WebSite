/* Focus timer: start it on a task, and the minutes are logged to that day when you stop. */
window.DTLFocus = (function(){
"use strict";
const KEY = "dtl_focus";
let run = null, bar = null, tick = null;
try{ run = JSON.parse(localStorage.getItem(KEY)); }catch(_){}

const save = ()=> run ? localStorage.setItem(KEY, JSON.stringify(run)) : localStorage.removeItem(KEY);
const seconds = ()=> run ? Math.floor((run.banked + (run.since ? Date.now()-run.since : 0))/1000) : 0;
const clock = s => `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
const inMinutes = rev => /^min/i.test(rev.amount?.unit || "");
const goalFor = rev => inMinutes(rev) ? rev.amount.target : Number(rev.minutes) || 0;
const current = ()=>{
  const task = run && state.tasks.find(t=>t.id===run.taskId);
  const rev = task && getRevisionForDate(task, run.iso);
  return rev ? { task, rev } : null;
};
const spentOn = (iso, id)=> Number(getLogEntry(iso, id)?.spent) || 0;

function start(taskId){
  const iso = toISODate(today());
  if(run && run.taskId !== taskId) finish();
  if(!run){ run = { taskId, iso, since:Date.now(), banked:0 }; save(); }
  draw();
}
function pause(){
  if(run.since){ run.banked += Date.now()-run.since; run.since = null; }
  else run.since = Date.now();
  save(); draw();
}
function discard(){ run = null; save(); draw(); render(); }

/* logs the minutes, and ticks the task once its time target is met */
function finish(){
  const x = current(), mins = Math.round(seconds()/60);
  const { iso, taskId } = run || {};
  run = null; save(); draw();
  if(!x || mins < 1){ render(); return; }
  state.logs[iso] ??= {};
  const prev = state.logs[iso][String(taskId)] || {};
  state.logs[iso][String(taskId)] = { ...prev, spent:(Number(prev.spent)||0) + mins, ts:new Date().toISOString() };
  if(inMinutes(x.rev)) DTLPlan.setAmount(iso, taskId, DTLPlan.amountOf(iso, taskId) + mins);
  saveState();
  const goal = goalFor(x.rev);
  const met = goal && (inMinutes(x.rev) ? DTLPlan.amountOf(iso, taskId) : spentOn(iso, taskId)) >= goal;
  const gated = (x.rev.requireRecord && (getLogEntry(iso, taskId)?.record || "").trim().length < Math.max(1, x.rev.recordMin||0))
    || (x.rev.requireMedia && !hasAnyMedia(iso, taskId, x.rev));
  if(met && !gated && !getStatus(iso, taskId)) setStatus(iso, taskId, true);
  render(); renderCalendar();
}

function timeText(){
  const x = current(), goal = x ? goalFor(x.rev) : 0;
  return goal ? `${clock(seconds())} of ${goal}:00` : clock(seconds());
}
function draw(){
  const x = current();
  if(!x){
    if(run){ run = null; save(); }
    bar?.remove(); bar = null; clearInterval(tick); tick = null;
    return;
  }
  bar?.remove();
  const goal = goalFor(x.rev);
  bar = el("div", { id:"focusBar", class:"card", role:"region", "aria-label":"Focus timer" },
    el("div", { class:"focus-what" }, el("div", { class:"focus-name" }, x.rev.name), el("div", { class:"focus-time" }, timeText())),
    el("button", { class:"btn", type:"button", onclick:pause }, run.since ? "Pause" : "Resume"),
    el("button", { class:"btn primary", type:"button", onclick:finish }, "Log time"),
    el("button", { class:"btn", type:"button", title:"Stop without logging", onclick:discard }, "Discard"),
    el("i", { class:"focus-fill", style:`width:${goal ? Math.min(100, seconds()/goal/60*100) : 0}%` }));
  document.body.append(bar);
  clearInterval(tick);
  tick = run.since ? setInterval(update, 1000) : null;
}
function update(){
  const x = current();
  if(!x || !bar) return draw();
  const goal = goalFor(x.rev);
  bar.querySelector(".focus-time").textContent = timeText();
  bar.querySelector(".focus-fill").style.width = (goal ? Math.min(100, seconds()/goal/60*100) : 0) + "%";
  bar.classList.toggle("reached", !!goal && seconds() >= goal*60);
}

/* the clock button on a task row, today only */
function button(task, rev, iso){
  if(iso !== toISODate(today())) return null;
  return el("button", { class:"btn icon focus-start" + (goalFor(rev) ? " timed" : "") + (run?.taskId===task.id ? " running" : ""), type:"button",
    title:"Start a timer", "aria-label":`Start a timer for ${rev.name}`, onclick:e=>{ e.stopPropagation(); start(task.id); render(); } }, "🕒");
}

draw();
return { start, finish, discard, button, spentOn };
})();
