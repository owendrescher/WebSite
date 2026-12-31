/* Ready-made sections: add a whole category at once, or a bundle of them to start from nothing. */
(function(){
"use strict";

/* "Name|minutes|flag": flag j asks for a short note, p offers a photo, l offers a link.
   A leading - means the task is listed but not ticked to begin with. */
const SECTIONS = [
  ["Morning routine","Before the day starts",["Get up at your alarm|1","Make the bed|2","Glass of water|1","No phone for 30 minutes|30","Morning light outside|10|p","-Cold shower|3","Write the one thing that matters today|3|j"]],
  ["Evening routine","Before bed",["Tidy for ten minutes|10","Lay out tomorrow's clothes|3","Plan tomorrow|5|j","Screens off an hour before bed|1","-Skincare|5","In bed by your bedtime|1"]],
  ["Fitness","Exercise and movement",["Workout|45|p","Walk 8,000 steps|40","Stretch or mobility|10","-Cardio|25","-Sport or class|60","-Progress photo|1|p"]],
  ["Nutrition","Food and water",["Hit your protein target|0","Drink 2 litres of water|0","Vegetables with two meals|0","Cook a meal at home|30|p","-No sugary drinks|0","-Take supplements|1","-Log your food|5"]],
  ["Sleep & recovery","Sleep and rest",["7+ hours of sleep|0","No caffeine after 2pm|0","Same bedtime as yesterday|0","-Nap under 30 minutes|20","-Foam roll|10"]],
  ["Health","Medication, teeth and upkeep",["Take medication|1","Floss|2","Brush teeth twice|4","Sunscreen|1","-Posture check|1","-Book the appointment you're putting off|10"]],
  ["Mental health","Mood and stress",["Meditate|10","Three things you're grateful for|3|j","Time outdoors|20|p","Check in: how do you feel?|2|j","-Breathing exercise|5","-Therapy homework|15|j"]],
  ["Mindset & discipline","Focus and screen time",["Clear notifications|5","Do the hardest thing first|30|j","No doomscrolling|0","Screen time under your limit|0","-Read your goals|3","-Cold exposure|3"]],
  ["Deep work","Focused work",["Two focused hours|120","Top three tasks written down|5|j","Inbox to zero|15","Ship or send something|30|l","-Phone in another room|0","-End-of-day review|5|j"]],
  ["Study & school","Classes and homework",["Attend class|60","Review today's notes|20","Finish an assignment|45","Flashcards|15","-Office hours or ask a question|15","-Pack tomorrow's bag|3"]],
  ["Career","Job search and skills",["Apply or reach out|20|l","Work on portfolio|45|p","Learn a work skill|20","-Update resume or profile|15","-Message someone in your field|5"]],
  ["Learning","Reading and study",["Read 10 pages|15","Learn something and write it down|10|j","Read one article|10|l","-Podcast or lecture|30|l","-Brain training or puzzle|10"]],
  ["Language","Daily practice",["Vocabulary review|10","Listening practice|15|l","Speak out loud|10","-Grammar lesson|15","-Write a few sentences|10|j","-Chat with a native speaker|30"]],
  ["Music","Instrument practice",["Practise scales|10","Work on a piece|30","-Ear training|10","-Record a take|15|p","-Write or compose|30","-Listen to a full album|40|l"]],
  ["Creative","Art, writing and photos",["Create for 30 minutes|30|p","Sketch something|15|p","Write 300 words|20|j","-Edit photos or video|30|p","-Collect inspiration|10|l","-Publish something|20|l"]],
  ["Content creation","Filming, editing and posting",["Film a clip|20|p","Edit one piece|40|p","Publish a post|15|l","Reply to comments|10","-Write tomorrow's script|20|j"]],
  ["Home","Chores",["Dishes|10","Ten-minute reset|10","Laundry|20","-Water the plants|3","-Take out the trash|3","-Clean one zone|20|p"]],
  ["Money","Spending and saving",["Log today's spending|3","No impulse purchases|0","Check account balances|3","-Move money to savings|2","-Work on a side income|45"]],
  ["Relationships","Friends and family",["Message a friend|5","Call family|15","Quality time, no phones|30","-Do something kind|10","-Plan something to look forward to|10|j"]],
  ["Pets","Feeding, walks and cleaning",["Feed|3","Walk or play|20|p","-Clean litter or cage|5","-Training session|10"]],
  ["Outdoors & hobbies","Time away from screens",["Go outside for 30 minutes|30|p","-Climb|90|p","-Cycle or run outside|45|p","-Garden|20|p","-Practise a craft|30|p"]]
];

const BUNDLES = [
  ["A balanced life", ["Morning routine","Fitness","Learning","Mental health","Home"]],
  ["Student", ["Study & school","Morning routine","Sleep & recovery","Fitness","Money"]],
  ["Athlete", ["Fitness","Nutrition","Sleep & recovery","Health"]],
  ["Creator", ["Creative","Content creation","Deep work","Learning"]],
  ["Desk job reset", ["Deep work","Fitness","Nutrition","Evening routine"]],
  ["Calm & steady", ["Mental health","Sleep & recovery","Outdoors & hobbies","Relationships"]]
];

const parse = line => {
  const off = line.startsWith("-"), [name, minutes, flag] = line.replace(/^-/,"").split("|");
  return { name, minutes:Number(minutes)||null, flag:flag||"", off };
};
const active = ()=> tasksPresentForDate(toISODate(today()));
const has = (category, name)=> active().some(x=>(x.rev.category||"")===category && x.rev.name.toLowerCase()===name.toLowerCase());

/* add the picked tasks under a category, skipping any already there */
function addTasks(category, tasks){
  const eff = toISODate(today());
  let added = 0;
  /* hold the undo history while adding, so commit() records the whole batch as one step */
  const held = historyState.lock;
  historyState.lock = true;
  try{ for(const t of tasks){
    if(has(category, t.name)) continue;
    const id = state.tasks.length ? Math.max(...state.tasks.map(x=>x.id))+1 : 1;
    const fields = { name:t.name, category, minutes:t.minutes, requireRecord:t.flag==="j", recordMin:t.flag==="j" ? 1 : 0,
      recordPlaceholder:t.flag==="j" ? "A sentence or two" : "", requireMedia:false, attach:t.flag==="p" ? ["image"] : t.flag==="l" ? ["link"] : [], deleted:false };
    state.tasks.push({ id, revisions:[{ effective:eff, ...fields }] });
    addChangelog({ ts:new Date().toISOString(), action:"add", taskId:id, before:null, after:fields, effective:eff });
    added++;
  } }finally{ historyState.lock = held; }
  return added;
}
function commit(){
  saveState(); refreshCategoryFilter(); render(); renderCalendar();
  try{ applyResponsiveLayout(); }catch(_e){}
}
function addSection(name, picked){
  const def = SECTIONS.find(s=>s[0]===name); if(!def) return 0;
  const tasks = def[2].map(parse).filter(t=>picked ? picked.includes(t.name) : !t.off);
  const n = addTasks(name, tasks);
  commit();
  return n;
}
function addBundle(names){
  let n = 0;
  for(const name of names){ const def = SECTIONS.find(s=>s[0]===name); n += addTasks(name, def[2].map(parse).filter(t=>!t.off)); }
  commit();
  return n;
}

/* ---------- the dialog ---------- */
let dlg, open = "";
const note = t => { const n = dlg?.querySelector(".lib-msg"); if(n) n.textContent = t; };

function card([name, blurb, lines]){
  const tasks = lines.map(parse), here = tasks.filter(t=>has(name, t.name)).length;
  const box = el("div", { class:"lib-card"+(open===name?" open":""), "data-section":name });
  box.append(el("button", { type:"button", class:"lib-head", "aria-expanded":String(open===name), onclick:()=>{ open = open===name ? "" : name; draw(); } },
    el("strong", {}, name), el("span", { class:"muted small" }, blurb + (here ? ` · ${here} added` : ` · ${tasks.filter(t=>!t.off).length} tasks`))));
  if(open !== name) return box;
  const picks = tasks.map(t=>{
    const there = has(name, t.name), input = el("input", { type:"checkbox", value:t.name });
    input.checked = there || !t.off; input.disabled = there;
    box.append(el("label", { class:"lib-task" }, input, el("span", {}, t.name), el("span", { class:"muted small" }, there ? "already there" : t.minutes ? t.minutes+" min" : "")));
    return input;
  });
  const own = el("input", { class:"input", placeholder:"Add your own to this section", maxlength:"80" });
  box.append(own, el("button", { type:"button", class:"btn primary", "data-add":name, onclick:()=>{
    const chosen = picks.filter(i=>i.checked && !i.disabled).map(i=>i.value);
    let n = addTasks(name, tasks.filter(t=>chosen.includes(t.name)));
    if(own.value.trim()) n += addTasks(name, [{ name:own.value.trim(), minutes:null, flag:"" }]);
    commit(); draw(); note(n ? `Added ${n} to ${name}.` : "Nothing new to add.");
  } }, "Add to my list"));
  return box;
}
function draw(){
  const body = dlg.querySelector(".dlg-body"), scroll = body.scrollTop;
  body.textContent = "";
  const bundles = el("div", { class:"lib-bundles" });
  for(const [label, names] of BUNDLES) bundles.append(el("button", { type:"button", class:"btn", title:names.join(", "), onclick:()=>{ const n = addBundle(names); draw(); note(n ? `Added ${n} tasks in ${names.length} sections.` : "You already have all of those."); } }, label));
  body.append(el("h4", {}, "Start with a bundle"), bundles,
    el("div", { class:"lib-msg", role:"status" }),
    el("h4", {}, "Or pick sections"), el("div", { class:"lib-grid" }, ...SECTIONS.map(card)),
    el("h4", {}, "Training"),
    el("button", { type:"button", class:"btn", onclick:()=>{ dlg.close(); window.DTLTraining?.setup(); } }, "Set up a lifting split and goals"));
  body.scrollTop = scroll;
}
function show(){
  if(!dlg){
    dlg = el("dialog", { id:"libraryDialog", class:"dtl-dialog" },
      el("div", { class:"dlg-head" }, "Ready-made sections", el("button", { class:"dlg-close", type:"button", "data-close-dialog":"", "aria-label":"Close" }, "✕")),
      el("div", { class:"dlg-body" }));
    document.body.appendChild(dlg);
  }
  draw();
  if(!dlg.open) dlg.showModal();
}

/* ---------- ways in ---------- */
const bar = el("div", { id:"libraryBar" });
document.getElementById("listRoot").after(bar);
function drawBar(){
  bar.textContent = "";
  if(!active().length){
    const bundles = el("div", { class:"lib-bundles" });
    for(const [label, names] of BUNDLES) bundles.append(el("button", { type:"button", class:"btn", title:names.join(", "), onclick:()=>addBundle(names) }, label));
    bar.append(el("div", { class:"card lib-welcome" },
      el("h3", {}, "Start your list"),
      el("p", { class:"muted" }, "Take a ready-made bundle, or choose single sections. Everything can be edited or removed afterwards."),
      bundles,
      el("button", { type:"button", class:"btn primary", onclick:show }, "Browse all sections")));
    return;
  }
  bar.append(el("button", { type:"button", class:"btn", onclick:show }, "＋ Add a ready-made section"),
    el("button", { type:"button", class:"btn", onclick:()=>window.DTLTraining?.setup() }, "Lifting plan"));
}
const menu = document.querySelector("#actionMenuToolbar [data-menu] .menu-list");
if(menu) menu.prepend(el("button", { class:"menu-item", type:"button", onclick:e=>{ e.target.closest(".menu").classList.remove("open"); show(); } }, "Ready-made sections…"));

const baseRender = window.render;
window.render = function(){ const r = baseRender.apply(this, arguments); drawBar(); return r; };

window.DTLLibrary = { SECTIONS, BUNDLES, show, addSection, addBundle, addTasks, commit };
})();
