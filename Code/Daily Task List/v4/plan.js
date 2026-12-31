/* Schedules and amounts: which days a task is due, streaks that skip rest days, and counted tasks. */
window.DTLPlan = (function(){
"use strict";
const DAY_NAMES = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const done = (iso, id) => getStatus(iso, id);
const shift = (iso, n) => toISODate(addDays(fromISODate(iso), n));

/* schedule: nothing (every day), {days:[0-6]} or {perWeek:n}. Weeks start on Monday. */
function due(task, rev, iso){
  const s = rev.schedule;
  if(!s) return true;
  const weekday = fromISODate(iso).getDay();
  if(s.days) return s.days.includes(weekday);
  const index = (weekday + 6) % 7;   // Monday = 0
  let before = 0;
  for(let i=1;i<=index;i++) if(done(shift(iso,-i), task.id)) before++;
  return Math.max(0, s.perWeek - before) >= 7 - index;   // only once there are no spare days left
}
/* a rest day only counts when something was done on it */
const counted = iso => tasksPresentForDate(iso).filter(x=>done(iso, x.task.id) || due(x.task, x.rev, iso));
const resting = iso => tasksPresentForDate(iso).length > 0 && counted(iso).length === 0;

/* consecutive due days done, ending on iso; with open=true an unfinished iso is not a miss yet */
function streak(taskId, iso, open=true){
  const task = state.tasks.find(t=>t.id===taskId);
  if(!task) return 0;
  let n = 0;
  for(let i=0;i<999;i++){
    const d = shift(iso,-i), rev = getRevisionForDate(task, d);
    if(!rev || rev.deleted) break;
    if(done(d, taskId)) n++;
    else if(due(task, rev, d) && !(open && i===0)) break;
  }
  return n;
}
/* days in a row with anything done; days with nothing due are stepped over */
function dayStreak(iso, limit=999){
  const any = d => Object.values(state.logs?.[d] || {}).some(e=>e.completed);
  let n = 0;
  for(let i = any(iso) ? 0 : 1; i < limit; i++){
    const d = shift(iso,-i);
    if(any(d)) n++;
    else if(!resting(d)) break;
  }
  return n;
}

const amountOf = (iso, id) => Number(getLogEntry(iso, id)?.amount) || 0;
function setAmount(iso, id, value){
  state.logs[iso] ??= {};
  const key = String(id), prev = state.logs[iso][key] || {};
  state.logs[iso][key] = { ...prev, amount:Math.max(0, value), ts:new Date().toISOString() };
  saveState();
}
const unitText = rev => rev.amount.unit ? " " + rev.amount.unit : "";
/* the task name, with the amount for tasks that count something */
function label(iso, x){
  const n = x.rev.amount ? amountOf(iso, x.task.id) : 0;
  return n ? `${x.rev.name} (${n}${unitText(x.rev)})` : x.rev.name;
}
/* ticking an amount task by hand means the target was met */
function onCheck(iso, id, rev, want){
  if(want && rev.amount && amountOf(iso, id) < rev.amount.target) setAmount(iso, id, rev.amount.target);
}

function scheduleText(rev){
  const s = rev.schedule;
  if(!s) return "";
  if(s.perWeek) return `${s.perWeek}× a week`;
  const list = [...s.days].sort((a,b)=>(a+6)%7 - (b+6)%7);
  if(list.join() === "1,2,3,4,5") return "Weekdays";
  if(list.join() === "6,0") return "Weekends";
  return list.map(d=>DAY_NAMES[d]).join(", ");
}
function weekCount(id, iso){
  const index = (fromISODate(iso).getDay() + 6) % 7;
  let n = 0;
  for(let i=0;i<=index;i++) if(done(shift(iso,-i), id)) n++;
  return n;
}

/* the line under a task name: schedule, and the counter for amounts */
function rowExtras(task, rev, iso, locked){
  if(!rev.schedule && !rev.amount) return null;
  const box = el("div", { class:"plan-line" });
  if(rev.amount){
    const have = amountOf(iso, task.id), { target, unit } = rev.amount;
    const step = target >= 200 ? 50 : target >= 60 ? 10 : target >= 25 ? 5 : 1;
    const put = value => {
      setAmount(iso, task.id, value);
      const met = amountOf(iso, task.id) >= target;
      const gated = (rev.requireRecord && (getLogEntry(iso, task.id)?.record || "").trim().length < Math.max(1, rev.recordMin||0))
        || (rev.requireMedia && !hasAnyMedia(iso, task.id, rev));
      if(met !== done(iso, task.id) && !(met && gated)) setStatus(iso, task.id, met);
      render(); renderCalendar();
    };
    const input = el("input", { class:"input amount-input", type:"number", min:"0", inputmode:"decimal", value:have || "", placeholder:"0",
      "aria-label":`${rev.name}: ${unit || "amount"}`, disabled:locked ? "true" : null, onchange:e=>put(Number(e.target.value) || 0) });
    const less = el("button", { class:"btn amount-step", type:"button", title:`${step} less`, disabled:locked ? "true" : null, onclick:()=>put(have - step) }, "−");
    const more = el("button", { class:"btn amount-step", type:"button", title:`${step} more`, disabled:locked ? "true" : null, onclick:()=>put(have + step) }, "+");
    const bar = el("span", { class:"amount-bar" }, el("i", { style:`width:${Math.min(100, have/target*100)}%` }));
    box.append(el("span", { class:"amount" }, less, input, more), el("span", { class:"amount-of" }, `of ${target} ${unit || ""}`), bar);
  }
  if(rev.schedule){
    let text = scheduleText(rev);
    if(rev.schedule.perWeek) text += `, ${weekCount(task.id, iso)} done this week`;
    else if(!due(task, rev, iso)) text += ", rest day";
    box.append(el("span", { class:"plan-note" }, text));
  }
  box.addEventListener("click", e=>e.stopPropagation());
  return box;
}
const isRest = (task, rev, iso) => !done(iso, task.id) && !due(task, rev, iso);

/* ---------- task dialog ---------- */
const $f = id => document.getElementById(id);
function syncForm(){
  const mode = $f("repeatMode").value;
  $f("repeatDaysRow").hidden = mode !== "days";
  $f("repeatWeekRow").hidden = mode !== "week";
}
function fillForm(rev){
  const s = rev?.schedule;
  $f("repeatMode").value = !s ? "daily" : s.perWeek ? "week" : s.days.join() === "1,2,3,4,5" ? "weekdays" : "days";
  document.querySelectorAll("#repeatDaysRow input").forEach(c=>c.checked = !!s?.days?.includes(Number(c.value)));
  $f("repeatTimes").value = s?.perWeek || 3;
  $f("amountTarget").value = rev?.amount?.target ?? "";
  $f("amountUnit").value = rev?.amount?.unit ?? "";
  syncForm();
}
/* returns {schedule, amount}, or null after telling the user what's wrong */
function readForm(){
  const mode = $f("repeatMode").value;
  let schedule = null, amount = null;
  if(mode === "weekdays") schedule = { days:[1,2,3,4,5] };
  if(mode === "days"){
    const days = [...document.querySelectorAll("#repeatDaysRow input:checked")].map(c=>Number(c.value));
    if(!days.length){ alert("Pick at least one day."); return null; }
    if(days.length < 7) schedule = { days };
  }
  if(mode === "week"){
    const n = Number($f("repeatTimes").value);
    if(!Number.isInteger(n) || n < 1 || n > 6){ alert("Times a week should be a whole number from 1 to 6."); return null; }
    schedule = { perWeek:n };
  }
  const raw = $f("amountTarget").value.trim();
  if(raw !== ""){
    if(!(Number(raw) > 0)){ alert("The daily amount should be more than zero."); return null; }
    amount = { target:Number(raw), unit:$f("amountUnit").value.trim() };
  }
  return { schedule, amount };
}
document.addEventListener("change", e=>{ if(e.target.id === "repeatMode") syncForm(); });

return { due, counted, resting, streak, dayStreak, amountOf, setAmount, label, onCheck, rowExtras, isRest, scheduleText, fillForm, readForm };
})();
