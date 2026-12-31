/* Lifting: pick a split, give each workout its days, and log as much or as little as you like:
   just the day, the exercises, the sets, or every weight and rep. Goals come with the last one.
   Everything lives in state.training, so it travels with JSON export and undo. */
(function(){
"use strict";

/* one exercise per line: "Name 3x8" */
const SPLITS = {
  full:{ label:"Full body (3 days)", week:{1:"Full body A",3:"Full body B",5:"Full body C"}, workouts:{
    "Full body A":"Squat 3x5\nBench press 3x5\nBarbell row 3x8\nPlank 3x1", "Full body B":"Deadlift 2x5\nOverhead press 3x6\nPull-up 3x6\nLunge 3x10", "Full body C":"Front squat 3x6\nIncline dumbbell press 3x10\nCable row 3x10\nRomanian deadlift 3x8" } },
  ul:{ label:"Upper / Lower (4 days)", week:{1:"Upper A",2:"Lower A",4:"Upper B",5:"Lower B"}, workouts:{
    "Upper A":"Bench press 4x6\nBarbell row 4x6\nOverhead press 3x8\nPull-up 3x8\nCurl 3x10\nTriceps pushdown 3x10", "Lower A":"Squat 4x6\nRomanian deadlift 3x8\nLeg press 3x10\nLeg curl 3x10\nCalf raise 4x12",
    "Upper B":"Incline dumbbell press 4x8\nCable row 4x10\nDumbbell shoulder press 3x10\nLat pulldown 3x10\nLateral raise 3x12", "Lower B":"Deadlift 3x5\nFront squat 3x8\nWalking lunge 3x10\nLeg extension 3x12\nHanging leg raise 3x12" } },
  ppl:{ label:"Push / Pull / Legs (6 days)", week:{1:"Push",2:"Pull",3:"Legs",4:"Push",5:"Pull",6:"Legs"}, workouts:{
    "Push":"Bench press 4x6\nOverhead press 3x8\nIncline dumbbell press 3x10\nLateral raise 3x15\nTriceps pushdown 3x12", "Pull":"Deadlift 3x5\nPull-up 3x8\nBarbell row 3x8\nFace pull 3x15\nCurl 3x12",
    "Legs":"Squat 4x6\nRomanian deadlift 3x8\nLeg press 3x12\nLeg curl 3x12\nCalf raise 4x15" } },
  bro:{ label:"Body-part split (5 days)", week:{1:"Chest",2:"Back",3:"Shoulders",4:"Legs",5:"Arms"}, workouts:{
    "Chest":"Bench press 4x8\nIncline dumbbell press 3x10\nCable fly 3x12\nDip 3x10", "Back":"Deadlift 3x5\nPull-up 4x8\nCable row 3x10\nLat pulldown 3x12", "Shoulders":"Overhead press 4x8\nLateral raise 4x15\nRear delt fly 3x15\nShrug 3x12",
    "Legs":"Squat 4x8\nLeg press 3x12\nLeg curl 3x12\nCalf raise 4x15", "Arms":"Barbell curl 4x10\nSkull crusher 4x10\nHammer curl 3x12\nTriceps pushdown 3x12" } },
  five:{ label:"5×5 strength (3 days)", week:{1:"Workout A",3:"Workout B",5:"Workout A"}, workouts:{
    "Workout A":"Squat 5x5\nBench press 5x5\nBarbell row 5x5", "Workout B":"Squat 5x5\nOverhead press 5x5\nDeadlift 1x5" } },
  phul:{ label:"PHUL power + size (4 days)", week:{1:"Upper power",2:"Lower power",4:"Upper size",5:"Lower size"}, workouts:{
    "Upper power":"Bench press 4x4\nBarbell row 4x4\nOverhead press 3x6\nPull-up 3x6", "Lower power":"Squat 4x4\nDeadlift 3x4\nLeg press 3x10\nCalf raise 4x8",
    "Upper size":"Incline dumbbell press 4x10\nCable row 4x10\nLateral raise 3x12\nCurl 3x12\nSkull crusher 3x12", "Lower size":"Front squat 4x10\nWalking lunge 3x12\nLeg curl 3x12\nLeg extension 3x12" } },
  custom:{ label:"My own split", week:{1:"Day 1",3:"Day 2",5:"Day 3"}, workouts:{ "Day 1":"", "Day 2":"", "Day 3":"" } }
};
const DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const EXERCISES = {
  Chest:["Bench press","Incline bench press","Incline dumbbell press","Dumbbell bench press","Cable fly","Dumbbell fly","Chest press machine","Pec deck","Dip","Push-up"],
  Back:["Deadlift","Barbell row","Dumbbell row","Cable row","T-bar row","Pull-up","Chin-up","Lat pulldown","Face pull","Shrug","Back extension"],
  Shoulders:["Overhead press","Dumbbell shoulder press","Arnold press","Lateral raise","Front raise","Rear delt fly","Upright row"],
  Legs:["Squat","Front squat","Romanian deadlift","Leg press","Hack squat","Lunge","Walking lunge","Bulgarian split squat","Hip thrust","Leg curl","Leg extension","Calf raise"],
  Arms:["Curl","Barbell curl","Hammer curl","Preacher curl","Triceps pushdown","Skull crusher","Overhead triceps extension","Close-grip bench press"],
  Core:["Plank","Hanging leg raise","Cable crunch","Ab wheel rollout","Russian twist","Sit-up"],
  Power:["Power clean","Clean and jerk","Snatch","Push press","Kettlebell swing","Box jump"]
};
const ALL = Object.values(EXERCISES).flat();
const BARBELL = /^(bench press|incline bench press|close-grip bench press|squat|front squat|deadlift|romanian deadlift|overhead press|push press|barbell row|barbell curl|hip thrust|power clean|clean and jerk|snatch|upright row|skull crusher)$/i;

const data = ()=> state.training;
const parseLines = text => String(text||"").split(/\n+/).map(l=>{
  const m = l.trim().match(/^(.*?)\s*(\d+)\s*[x×]\s*(\d+)$/i);
  return m ? { ex:m[1].trim(), sets:Math.min(12,+m[2]), reps:+m[3] } : { ex:l.trim(), sets:3, reps:8 };
}).filter(e=>e.ex);
const e1rm = (w,r)=> r>1 ? w*(1+r/30) : w;
const score = s => s.w>0 ? e1rm(s.w,s.r) : s.r/1000;
const iso = ()=> toISODate(curDate);
const scheduled = day => data()?.week[fromISODate(day).getDay()] || "";
const workoutFor = day => data()?.logs[day]?.workout ?? scheduled(day);
const exercises = name => parseLines(data()?.workouts[name]);
const setsFor = (day, ex)=> data()?.logs[day]?.sets?.[ex] || [];
const done = s => !!s && s.r > 0;                       /* a set with numbers: feeds history, PRs and goals */
const ticked = s => !!s && (s.r > 0 || !!s.done);        /* a set that happened, numbers or not */
const LEVELS = [["split","Day","Just that you did it"],["exercises","Exercises","Which exercises you did"],["sets","Sets","Exercises and sets"],["full","Weights","Sets, weights and reps, with goals"]];
/* a plan from before this choice existed keeps showing numbers if it has any */
const level = (T = data())=> T?.detail || (Object.values(T?.logs||{}).some(l=>Object.values(l.sets||{}).some(a=>a.some(done))) ? "full" : "split");
const entryFor = day => data().logs[day] ??= { workout:scheduled(day), sets:{} };
const exDone = (day, e)=> data()?.logs[day]?.ex?.[e.ex] ?? setsFor(day,e.ex).filter(ticked).length >= e.sets;
function dayDone(day){
  const T = data(), name = workoutFor(day);
  if(!T || !name) return false;
  if(T.taskId && getStatus(day, T.taskId)) return true;
  const list = exercises(name);
  return T.logs[day]?.did ?? (list.length > 0 && list.every(e=>exDone(day,e)));
}
/* make a change, then carry a change of "done" over to the linked daily task */
function change(day, fn){
  const was = dayDone(day);
  fn(entryFor(day));
  const t = data().taskId, now = data().logs[day]?.did ?? (()=>{ const list = exercises(workoutFor(day)); return list.length > 0 && list.every(e=>exDone(day,e)); })();
  if(t && now !== was && getStatus(day,t) !== now){ setStatus(day, t, now); saveState(); render(); }
  else { saveState(); draw(); }
}

/* every logged day of one lift, oldest first, with its best set */
function history(ex, upTo){
  return Object.keys(data()?.logs||{}).sort().filter(d=>!upTo || d<=upTo).map(d=>{
    const sets = setsFor(d, ex).filter(done);
    if(!sets.length) return null;
    const best = sets.reduce((a,b)=>score(b)>score(a) ? b : a);
    return { d, ...best, est:e1rm(best.w,best.r), score:score(best), all:sets };
  }).filter(Boolean);
}
function goalState(g, upTo){
  const past = history(g.ex, upTo);
  const best = past.length ? past.reduce((a,b)=>b.score>a.score?b:a) : null;
  const hit = Object.keys(data().logs).some(d=>(!upTo||d<=upTo) && setsFor(d,g.ex).some(s=>s && s.w>=g.weight && s.r>=g.reps));
  return { best, past, hit, p: hit ? 1 : best ? Math.min(.99, best.est/e1rm(g.weight,g.reps)) : 0 };
}
/* what happened on one day, for the card and the recap slide */
function summary(day){
  if(!data()) return null;
  const entry = data().logs[day], names = [...new Set([...Object.keys(entry?.ex||{}), ...Object.keys(entry?.sets||{})])];
  const rows = names.map(ex=>{
    const sets = setsFor(day,ex), count = sets.filter(ticked).length, good = sets.filter(done);
    if(entry.ex?.[ex] === false || (!count && !entry.ex?.[ex])) return null;
    const top = good.length ? good.reduce((a,b)=>score(b)>score(a) ? b : a) : null;
    const before = history(ex).filter(h=>h.d<day).reduce((a,h)=>Math.max(a,h.score),0);
    return { ex, sets:count, top, pr: !!top && before>0 && score(top)>before, volume:good.reduce((a,s)=>a+s.w*s.r,0) };
  }).filter(Boolean);
  const did = dayDone(day);
  if(!rows.length && !did) return null;
  let week = 0; for(let n=0;n<7;n++){ const d = toISODate(addDays(fromISODate(day),-n)); if(dayDone(d) || Object.values(data().logs[d]?.sets||{}).some(a=>a.some(ticked))) week++; }
  return { workout:workoutFor(day)||"Workout", unit:data().unit, rows, week, did, volume:rows.reduce((a,r)=>a+r.volume,0), sets:rows.reduce((a,r)=>a+r.sets,0), prs:rows.filter(r=>r.pr).length,
    goals:level() === "full" ? data().goals.map(g=>({ ...g, ...goalState(g, day) })) : [] };
}

function log(day, ex, i, patch){
  change(day, entry=>{
    const sets = entry.sets[ex] ??= [];
    while(sets.length <= i) sets.push({ w:0, r:0 });
    Object.assign(sets[i], patch);
    if(entry.ex) delete entry.ex[ex];
    delete entry.did;
  });
}
/* the two lighter levels: tick a whole lift, or one set, without any numbers */
function toggleExercise(day, e){
  const on = !exDone(day,e), bySets = level() === "sets";
  change(day, entry=>{
    delete entry.did;
    const sets = entry.sets[e.ex] ??= [];
    if(bySets && on) for(let i=0;i<e.sets;i++){ while(sets.length <= i) sets.push({ w:0, r:0 }); sets[i].done = true; }
    if(!on) sets.forEach(s=>delete s.done);
    (entry.ex ??= {})[e.ex] = on;
  });
}
function toggleSet(day, e, i){
  const on = !ticked(setsFor(day,e.ex)[i]) && !data().logs[day]?.ex?.[e.ex];
  change(day, entry=>{
    delete entry.did;
    const sets = entry.sets[e.ex] ??= [];
    while(sets.length < e.sets) sets.push({ w:0, r:0 });
    /* a lift ticked as a whole counts as all its sets */
    if(entry.ex?.[e.ex]) sets.slice(0,e.sets).forEach(s=>s.done = true);
    if(entry.ex) delete entry.ex[e.ex];
    if(ticked(sets[i])) Object.assign(sets[i], { w:0, r:0, done:false }); else sets[i].done = true;
  });
  if(on) restEnd = Date.now() + 90000;
  tick();
}

/* ---------- on the page: one more section in the list, built like the others ---------- */
const card = el("div", { id:"trainingCard", class:"card group-card" });
let open = null, editing = null, note = "", restEnd = 0, shut = false;
const dials = {};                       /* what the inputs currently read, per lift */
const forget = ()=> Object.keys(dials).forEach(k=>delete dials[k]);
const stepOf = ()=> data().unit === "kg" ? 2.5 : 5;
const num = n => Math.round(n*100)/100;
const setText = s => s.w > 0 ? `${s.w} × ${s.r}` : `${s.r} reps`;
const levelButtons = (current, pick)=> el("div", { class:"tr-row tr-level", role:"group", "aria-label":"How much to log" }, el("span", { class:"muted small" }, "Track"),
  ...LEVELS.map(([k,l,tip])=>el("button", { type:"button", class:"btn small"+(current===k?" on":""), "data-level":k, "aria-pressed":String(current===k), title:tip, onclick:()=>pick(k) }, l)));

/* the best anyone has done on this lift, leaving out one set (the one being entered) */
function bestExcept(ex, day, index){
  let best = 0;
  for(const [d, entry] of Object.entries(data().logs)) if(d <= day) (entry.sets?.[ex] || []).forEach((s,i)=>{ if(done(s) && !(d===day && i===index)) best = Math.max(best, score(s)); });
  return best;
}
/* what the inputs start on: the set being edited, today's previous set, or last time (a step up if every set was made) */
function start(e, day, index, last){
  const cur = setsFor(day,e.ex)[index];
  if(done(cur)) return { w:cur.w, r:cur.r };
  const before = setsFor(day,e.ex).slice(0,index).filter(done).at(-1);
  if(before) return { w:before.w, r:before.r };
  if(!last) return { w:0, r:e.reps, blank:true };
  const made = last.all.length >= e.sets && last.all.every(s=>s.r >= e.reps) && last.w > 0;
  return { w:num(last.w + (made ? stepOf() : 0)), r:e.reps, up:made };
}
function logSet(e, day, index, v){
  if(!(v.r > 0)) return;
  const before = bestExcept(e.ex, day, index);
  const hits = ()=> data().goals.filter(g=>goalState(g,day).hit).length;
  const wasHit = hits(), fresh = !done(setsFor(day,e.ex)[index]);
  log(day, e.ex, index, { w:v.w, r:v.r });
  note = hits() > wasHit ? `Goal reached: ${e.ex} ${setText(v)}` : before > 0 && score(v) > before ? `New PR: ${e.ex} ${setText(v)}` : "";
  if(note) navigator.vibrate?.([60,40,120]);
  editing = null;
  if(fresh) restEnd = Date.now() + 90000;
}
/* the checkbox: log every set still open as planned; with nothing to go on, open the lift instead */
function fill(e, day, last){
  for(let i=0;i<e.sets;i++){
    if(done(setsFor(day,e.ex)[i])) continue;
    const v = start(e, day, i, last);
    if(v.blank){ open = e.ex; draw(); card.querySelector(".tr-entry input")?.focus(); return; }
    logSet(e, day, i, v);
  }
  restEnd = 0; open = null; draw();
}

function field(e, key, label, step){
  const v = dials[e.ex];
  const input = el("input", { type:"number", class:"input", min:"0", step:key==="w" ? "0.5" : "1", inputmode:key==="w" ? "decimal" : "numeric", "aria-label":`${e.ex} ${label}` });
  if(v[key] || !v.blank) input.value = v[key];
  input.placeholder = "0";
  input.oninput = ()=> v[key] = Math.max(0, +input.value||0);
  const bump = d => { v[key] = Math.max(0, num((+input.value||0) + d)); input.value = v[key]; };
  return el("span", { class:"tr-field" },
    el("button", { type:"button", class:"btn small", "aria-label":`Less ${label}`, onclick:()=>bump(-step) }, "−"),
    input, el("span", { class:"muted small" }, label),
    el("button", { type:"button", class:"btn small", "aria-label":`More ${label}`, onclick:()=>bump(step) }, "+"));
}
function panel(e, day, last){
  const sets = setsFor(day,e.ex), past = history(e.ex).filter(h=>h.d<day);
  let next = 0; while(next < e.sets && done(sets[next])) next++;
  if(next >= e.sets) next = e.sets-1;
  const index = editing?.ex === e.ex ? editing.i : Math.min(next, e.sets-1), logged = done(sets[index]);
  if(!dials[e.ex] || dials[e.ex].key !== day+"|"+index) dials[e.ex] = { ...start(e, day, index, last), key:day+"|"+index };
  const chips = el("div", { class:"tr-chips" });
  for(let i=0;i<e.sets;i++){
    const s = sets[i], good = done(s);
    /* a set is a PR when it beat everything logged before it */
    const pr = good && past.length > 0 && score(s) > Math.max(0, ...[...past.flatMap(h=>h.all), ...sets.slice(0,i).filter(done)].map(score));
    chips.append(el("button", { type:"button", class:"btn small tr-chip"+(good?" done":"")+(i===index?" sel":""), "aria-label":`${e.ex} set ${i+1}` + (good ? `: ${setText(s)}${pr?", personal record":""}` : ""),
      onclick:()=>{ editing = { ex:e.ex, i }; delete dials[e.ex]; draw(); } }, good ? setText(s) + (pr?" · PR":"") : ticked(s) ? `Set ${i+1} ✓` : `Set ${i+1}`));
  }
  const best = bestExcept(e.ex, day, index);
  const hint = !best ? "First time logging this lift." : dials[e.ex].up ? `All sets made last time: up ${stepOf()} ${data().unit}.` : "";
  return el("div", { class:"tr-panel" }, chips,
    el("div", { class:"tr-entry" }, field(e, "w", data().unit, stepOf()), field(e, "r", "reps", 1),
      el("button", { type:"button", class:"btn primary tr-log", onclick:()=>{
        logSet(e, day, index, dials[e.ex]);
        if(setsFor(day,e.ex).slice(0,e.sets).filter(done).length >= e.sets && !logged) open = null;
        draw(); card.querySelector(".tr-log")?.focus({ preventScroll:true });
      } }, logged ? `Save set ${index+1}` : `Log set ${index+1}`),
      logged ? el("button", { type:"button", class:"btn small", onclick:()=>{ log(day, e.ex, index, { w:0, r:0 }); delete dials[e.ex]; editing = null; note = ""; draw(); } }, "Clear") : null),
    hint ? el("div", { class:"muted small" }, hint) : null);
}

/* where the section sits: after a training or fitness section if there is one */
function place(){
  const root = document.getElementById("listRoot");
  const near = root.querySelector('.group-card[data-cat="Training"], .group-card[data-cat="Fitness"]');
  if(near) near.after(card); else root.appendChild(card);
}
function draw(){
  card.textContent = "";
  const T = data(), filter = document.getElementById("categoryFilter")?.value || "All";
  card.hidden = !T || !["All","Training","Fitness"].includes(filter);
  if(!T){ card.remove(); return; }
  place();
  const day = iso(), name = workoutFor(day), list = exercises(name), unit = T.unit, locked = isLockedDate(curDate);
  const pick = el("select", { class:"select", "aria-label":"Today's workout", onchange:()=>{ (T.logs[day] ??= { sets:{} }).workout = pick.value; open = editing = null; note = ""; forget(); saveState(); draw(); } },
    el("option", { value:"" }, "Rest day"), ...Object.keys(T.workouts).map(w=>el("option", { value:w }, w)));
  pick.value = name; pick.disabled = locked;
  card.append(el("div", { class:"group-head" },
    el("div", { class:"group-left" },
      el("button", { type:"button", class:"tr-title group-title", "aria-expanded":String(!shut), onclick:()=>{ shut = !shut; draw(); } }, "Lifting"),
      el("div", { class:"muted" }, `${list.length} lifts`)),
    el("div", { class:"tr-tools" }, pick, el("button", { type:"button", class:"btn tr-plan", onclick:setup }, "Plan"))));
  if(shut) return finish();
  const lvl = level(), full = lvl === "full";
  if(!name) card.append(el("p", { class:"muted tr-empty" }, "Rest day."));
  else {
    /* the one tap that is always enough */
    const did = dayDone(day);
    const chk = el("button", { type:"button", class:"chk", dataset:{ checked:String(did) }, "aria-label":did ? `${name} done, tap to undo` : `Mark ${name} done`, title:did ? "Done" : "Mark the workout done",
      onclick:()=>{
        const t = T.taskId;
        change(day, entry=>entry.did = !did);
        if(t && getStatus(day,t) !== !did){ setStatus(day, t, !did); saveState(); render(); }
      } }, did ? "✓" : "");
    if(locked) chk.setAttribute("disabled","true");
    card.append(el("div", { class:"row tr-day" }, chk,
      el("div", { class:"tr-name" }, el("div", { class:"name" }, `Did ${name}`),
        el("div", { class:"meta" }, lvl === "split" && list.length ? list.map(e=>e.ex).join(", ") : did ? "Workout done" : "Tap if that is all you want to log")),
      el("span")));
    if(!list.length && lvl !== "split") card.append(el("p", { class:"muted tr-empty" }, "No exercises in this workout yet. Open Plan to add some."));
  }
  for(const e of lvl === "split" || !name ? [] : list){
    const past = history(e.ex).filter(h=>h.d<day), last = past.at(-1), sets = setsFor(day,e.ex);
    const complete = exDone(day,e), count = complete ? e.sets : sets.slice(0,e.sets).filter(full ? done : ticked).length, isOpen = full && open === e.ex && !locked;
    const toggle = ()=>{ open = isOpen ? null : e.ex; editing = null; draw(); };
    const press = !full ? ()=>toggleExercise(day,e) : complete ? toggle : ()=>fill(e, day, last);
    const chk = el("button", { type:"button", class:"chk", dataset:{ checked:String(complete) }, "aria-label":complete ? `${e.ex} done` : full ? `${e.ex}: log all sets as planned` : `${e.ex}: mark done`, title:complete ? "Done" : full ? "Log all sets as planned" : "Mark done",
      onclick:press }, complete ? "✓" : "");
    if(locked) chk.setAttribute("disabled","true");
    let extra = el("span");
    if(full) extra = el("button", { type:"button", class:"btn small tr-open", "aria-expanded":String(isOpen), disabled:locked ? "true" : null, onclick:toggle }, isOpen ? "Close" : "Log");
    else if(lvl === "sets") extra = el("span", { class:"tr-dots" }, ...Array.from({length:e.sets},(_,i)=>{
      const on = !!T.logs[day]?.ex?.[e.ex] || ticked(sets[i]);
      return el("button", { type:"button", class:"btn small tr-chip"+(on?" done":""), "aria-pressed":String(on), "aria-label":`${e.ex} set ${i+1}`, disabled:locked ? "true" : null, onclick:()=>toggleSet(day,e,i) }, on ? "✓" : String(i+1));
    }));
    card.append(el("div", { class:"row", "data-ex":e.ex }, chk,
      el("div", { class:"tr-name", onclick:full ? toggle : locked ? null : ()=>toggleExercise(day,e) }, el("div", { class:"name" }, e.ex),
        el("div", { class:"meta" }, lvl === "exercises" ? `${e.sets} × ${e.reps}` : `${e.sets} × ${e.reps}` + (count && !complete ? ` · ${count}/${e.sets} ${full?"logged":"done"}` : full && last && !count ? ` · last ${setText(last)}` : ""))),
      extra));
    if(isOpen) card.append(panel(e, day, last));
  }
  if(full && note) card.append(el("div", { class:"tr-note", role:"status" }, "★ " + note));
  card.append(el("div", { class:"tr-rest muted small" }, el("span"),
    el("button", { type:"button", class:"btn small", onclick:()=>{ restEnd = 0; tick(); } }, "Skip")));
  for(const g of full ? T.goals : []){
    const s = goalState(g, day);
    card.append(el("div", { class:"tr-goal"+(s.hit?" hit":"") },
      el("div", {}, el("span", {}, `Goal: ${g.ex} ${g.weight} ${unit} × ${g.reps}`), el("span", { class:"muted small" }, s.hit ? "Reached" : Math.round(s.p*100)+"%")),
      el("div", { class:"tr-bar" }, el("i", { style:`width:${Math.round(s.p*100)}%` }))));
  }
  card.append(levelButtons(lvl, k=>{ T.detail = k; open = editing = null; note = ""; restEnd = 0; saveState(); draw(); }));
  finish();
}
/* let the look's own count style apply to this section too */
function finish(){ tick(); window.DTLElements?.apply(); }
function tick(){
  const box = card.querySelector(".tr-rest"); if(!box) return;
  const left = Math.ceil((restEnd - Date.now())/1000);
  box.hidden = !(left > 0);
  if(left > 0) box.firstChild.textContent = `Rest ${Math.floor(left/60)}:${String(left%60).padStart(2,"0")}`;
}
setInterval(tick, 500);

/* ---------- setting it up ---------- */
let dlg, draft, tab = "", cache = {};
const clone = o => JSON.parse(JSON.stringify(o));
function fromSplit(key, keep){
  const s = SPLITS[key];
  return { split:key, detail:keep?.detail||"split", week:clone(s.week), workouts:clone(s.workouts), unit:keep?.unit||"lb", goals:keep?.goals||[], logs:keep?.logs||{}, taskId:keep?.taskId||null, link:keep?.link };
}
const writeLines = (name, rows)=> draft.workouts[name] = rows.map(r=>`${r.ex} ${r.sets}x${r.reps}`).join("\n");
function choose(value, values, label, onchange){
  const all = [...new Set([...values, value])].sort((a,b)=>a-b);
  const sel = el("select", { class:"select", "aria-label":label }, ...all.map(n=>el("option", { value:String(n) }, String(n))));
  sel.value = String(value); sel.onchange = ()=>onchange(+sel.value);
  return sel;
}
function exerciseSelect(value, onchange, label){
  const mine = [...new Set(Object.values(draft.workouts).flatMap(parseLines).map(e=>e.ex))].filter(n=>!ALL.includes(n));
  if(value && !ALL.includes(value) && !mine.includes(value)) mine.push(value);
  const group = (name, list)=> el("optgroup", { label:name }, ...list.map(x=>el("option", { value:x }, x)));
  const sel = el("select", { class:"select", "aria-label":label }, ...(mine.length ? [group("Yours", mine)] : []), ...Object.entries(EXERCISES).map(([g,list])=>group(g,list)), el("option", { value:"__own" }, "Type my own…"));
  sel.value = value;
  sel.onchange = ()=>{
    if(sel.value !== "__own") return onchange(sel.value);
    const input = el("input", { class:"input", placeholder:"Exercise name", maxlength:"50", "aria-label":label });
    input.onchange = ()=>{ const v = input.value.trim(); if(v) onchange(v); };
    input.onblur = ()=>{ if(!input.value.trim()) drawSetup(); };
    sel.replaceWith(input); input.focus();
  };
  return sel;
}
const SETS = Array.from({length:10},(_,i)=>i+1), REPS = [1,2,3,4,5,6,8,10,12,15,20,25,30];

function workoutEditor(){
  const names = Object.keys(draft.workouts);
  if(!names.includes(tab)) tab = names[0] || "";
  const tabs = el("div", { class:"tr-row tr-tabs" }, ...names.map(n=>el("button", { type:"button", class:"btn small"+(n===tab?" on":""), "data-workout":n, onclick:()=>{ tab = n; drawSetup(); } }, n)),
    el("button", { type:"button", class:"btn small", "data-new":"", onclick:()=>{ let n = 1; while(draft.workouts["Extra "+n] !== undefined) n++; tab = "Extra "+n; draft.workouts[tab] = ""; drawSetup(); } }, "＋ Workout"));
  if(!tab) return [tabs];
  const rows = parseLines(draft.workouts[tab]), lines = el("div", { class:"tr-lines" });
  const change = ()=>{ writeLines(tab, rows); drawSetup(); };
  rows.forEach((r,i)=>lines.append(el("div", { class:"tr-line" },
    exerciseSelect(r.ex, v=>{ r.ex = v; change(); }, `Exercise ${i+1}`),
    choose(r.sets, SETS, "Sets", v=>{ r.sets = v; change(); }), el("span", {}, "×"),
    choose(r.reps, REPS, "Reps", v=>{ r.reps = v; change(); }),
    el("button", { type:"button", class:"btn small", "aria-label":"Remove "+r.ex, onclick:()=>{ rows.splice(i,1); change(); } }, "✕"))));
  const rename = el("input", { class:"input", value:tab, maxlength:"24", "aria-label":"Workout name" });
  rename.onchange = ()=>{
    const v = rename.value.trim();
    if(!v || draft.workouts[v] !== undefined){ rename.value = tab; return; }
    draft.workouts = Object.fromEntries(Object.entries(draft.workouts).map(([k,x])=>[k===tab?v:k, x]));
    for(const d in draft.week) if(draft.week[d]===tab) draft.week[d] = v;
    tab = v; drawSetup();
  };
  return [tabs, el("div", { class:"tr-row" }, el("label", {}, "Name ", rename),
    el("button", { type:"button", class:"btn small", onclick:()=>{ delete draft.workouts[tab]; for(const d in draft.week) if(draft.week[d]===tab) delete draft.week[d]; drawSetup(); } }, "Delete workout")),
    lines, el("div", {}, el("button", { type:"button", class:"btn small", "data-add-exercise":"", onclick:()=>{ const used = rows.map(r=>r.ex); rows.push({ ex:ALL.find(x=>!used.includes(x)), sets:3, reps:8 }); change(); } }, "＋ Add exercise"))];
}
function drawSetup(){
  const body = dlg.querySelector(".dlg-body"), scroll = body.scrollTop;
  body.textContent = "";
  const splits = el("div", { class:"tr-splits" }, ...Object.entries(SPLITS).map(([k,s])=>el("button", { type:"button", class:"btn tr-split"+(draft.split===k?" on":""), "data-split":k, "aria-pressed":String(draft.split===k), onclick:()=>{
    if(k === draft.split) return;
    cache[draft.split] = { week:draft.week, workouts:draft.workouts };
    draft = { ...fromSplit(k, draft), pick:draft.pick, ...cache[k] }; drawSetup();
  } }, el("strong", {}, s.label.replace(/\s*\(.*\)/, "")), el("small", {}, `${Object.keys(s.week).length} days a week`))));
  const units = el("div", { class:"tr-row" }, el("span", {}, "Weights in"), ...["lb","kg"].map(u=>el("button", { type:"button", class:"btn small"+(draft.unit===u?" on":""), onclick:()=>{ draft.unit = u; drawSetup(); } }, u)));
  const week = el("div", { class:"tr-week" });
  DAYS.forEach((d,i)=>{
    const sel = el("select", { class:"select", "data-day":String(i), "aria-label":d, onchange:()=>{ if(sel.value) draft.week[i] = sel.value; else delete draft.week[i]; } }, el("option", { value:"" }, "Rest"), ...Object.keys(draft.workouts).map(w=>el("option", { value:w }, w)));
    sel.value = draft.week[i] || "";
    week.append(el("label", {}, el("span", {}, d.slice(0,3)), sel));
  });
  const goals = el("div", { class:"tr-lines" });
  draft.goals.forEach((g,i)=>goals.append(el("div", { class:"tr-goalrow" }, el("strong", {}, `${g.ex}: ${g.weight} ${draft.unit} × ${g.reps}`),
    el("button", { type:"button", class:"btn small", onclick:()=>{ draft.goals.splice(i,1); drawSetup(); } }, "Remove"))));
  draft.pick ??= Object.values(draft.workouts).flatMap(parseLines)[0]?.ex || "Bench press";
  const gw = el("input", { type:"number", class:"input", min:"1", inputmode:"decimal", "data-goal":"weight", placeholder:draft.unit, "aria-label":"Goal weight" });
  let reps = 1;
  goals.append(el("div", { class:"tr-goalrow" }, exerciseSelect(draft.pick, v=>{ draft.pick = v; drawSetup(); }, "Goal exercise"), gw, el("span", {}, "×"),
    choose(1, REPS, "Goal reps", v=>reps = v),
    el("button", { type:"button", class:"btn", "data-goal":"add", onclick:()=>{
      if(!(+gw.value > 0)){ gw.focus(); return; }
      draft.goals.push({ ex:draft.pick, weight:+gw.value, reps }); drawSetup();
    } }, "Add goal")));

  const link = el("input", { type:"checkbox", "data-link":"", onchange:()=>draft.link = link.checked }); link.checked = draft.link ?? !!draft.taskId;
  body.append(
    el("h4", {}, "1. Pick a split"), splits, units,
    el("h4", {}, "2. How much do you want to log?"), levelButtons(draft.detail, k=>{ draft.detail = k; drawSetup(); }),
    el("div", { class:"muted small" }, LEVELS.find(x=>x[0]===draft.detail)[2] + ". You can change this any time."),
    el("h4", {}, "3. Which day is which"), week,
    el("h4", {}, "4. Exercises (sets × reps)"), ...workoutEditor(),
    ...(draft.detail === "full" ? [el("h4", {}, "5. Goals"), goals] : []),
    el("label", { class:"tr-row" }, link, "Add a “Lift” task to my daily list, ticked when the workout is done"),
    el("div", { class:"tr-row tr-foot" }, el("button", { type:"button", class:"btn primary", "data-save":"", onclick:save }, "Save plan"),
      data() ? el("button", { type:"button", class:"btn danger", onclick:()=>{ if(!confirm("Turn off the lifting card? Your logged sets and goals are deleted.")) return; delete state.training; saveState(); dlg.close(); render(); } }, "Remove lifting") : el("span")));
  body.scrollTop = scroll;
}
function save(){
  const link = draft.link ?? !!draft.taskId;
  delete draft.link; delete draft.pick;
  const live = draft.taskId && tasksPresentForDate(toISODate(today())).some(x=>x.task.id===draft.taskId);
  if(link && !live){
    window.DTLLibrary.addTasks("Training", [{ name:"Lift", minutes:60, flag:"" }]);
    draft.taskId = tasksPresentForDate(toISODate(today())).find(x=>x.rev.name==="Lift" && x.rev.category==="Training")?.task.id || null;
  }
  if(!link) draft.taskId = null;
  state.training = draft;
  shut = false; open = editing = null; note = ""; forget();
  dlg.close();
  window.DTLLibrary.commit();
}
function setup(){
  if(!dlg){
    dlg = el("dialog", { id:"trainingDialog", class:"dtl-dialog" },
      el("div", { class:"dlg-head" }, "Lifting plan", el("button", { class:"dlg-close", type:"button", "data-close-dialog":"", "aria-label":"Close" }, "✕")),
      el("div", { class:"dlg-body" }));
    document.body.appendChild(dlg);
  }
  draft = data() ? { ...clone(data()), detail:level() } : fromSplit("ppl");
  cache = {}; tab = "";
  drawSetup();
  if(!dlg.open) dlg.showModal();
}

const menu = document.querySelector("#actionMenuToolbar [data-menu] .menu-list");
if(menu) menu.prepend(el("button", { class:"menu-item", type:"button", onclick:e=>{ e.target.closest(".menu").classList.remove("open"); setup(); } }, "Lifting plan…"));

const baseRender = window.render;
window.render = function(){ const r = baseRender.apply(this, arguments); draw(); return r; };

window.DTLTraining = { setup, summary, SPLITS, LEVELS, draw };
})();
