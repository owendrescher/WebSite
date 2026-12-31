/* Each look's own heads-up display above the page, and data the calendar CSS draws from. */
(function(){
"use strict";
const S = window.DTLSkins;

function numbers(){
  const iso = toISODate(curDate), score = computeScore(iso);
  let all = 0;
  for(const day of Object.values(state.logs||{})) for(const e of Object.values(day)) if(e.completed) all++;
  const streak = DTLPlan.dayStreak(iso);
  const days = Array.from({length:7},(_,n)=>{ const s = computeScore(toISODate(addDays(curDate,n-6))); return s.totalAll ? Math.round(s.doneAll/s.totalAll*100) : 0; });
  const done = score.doneAll, total = score.totalAll, pct = total ? Math.round(done/total*100) : 0;
  return { done, total, left:total-done, pct, streak, all, level:Math.floor(all/50)+1, xp:(all%50)*2, week:Math.round(days.reduce((a,b)=>a+b,0)/7), days,
    day:curDate.toLocaleDateString(undefined,{ weekday:"long" }),
    date:curDate.toLocaleDateString(undefined,{ weekday:"long", month:"short", day:"numeric" }),
    short:curDate.toLocaleDateString(undefined,{ month:"short", day:"2-digit" }),
    time:new Date().toLocaleTimeString(undefined,{ hour:"numeric", minute:"2-digit" }) };
}

let hud;
function drawHud(){
  if(!hud){
    const top = document.querySelector(".topbar");
    if(!top) return;
    hud = el("div", { id:"skinHud" });
    top.after(hud);   // below the toolbar, so the buttons sit in the same spot in every look
  }
  const html = window.DTLElements.hudHTML(numbers());   // typed wording is escaped there
  hud.style.display = html ? "" : "none";
  hud.innerHTML = html;
  window.dispatchEvent(new Event("hudchange"));
}

/* ---------- calendar ---------- */
function decorateCalendar(){
  const grid = document.getElementById("calGrid");
  const days = [...grid.querySelectorAll(".cal-day:not(.blank)")];
  const skinned = S.byId(state.ui?.skin).id !== "classic";
  const month = [];
  days.forEach((btn,i)=>{
    const date = new Date(calMonth.getFullYear(), calMonth.getMonth(), i+1);
    const future = date > today();
    const s = computeScore(toISODate(date));
    const p = !future && s.totalAll ? s.doneAll/s.totalAll : 0;
    btn.style.setProperty("--p", Math.round(p*100)+"%");
    btn.style.setProperty("--f", p.toFixed(2));
    btn.dataset.lv = future ? "x" : p===0 ? "0" : p<.34 ? "1" : p<.67 ? "2" : p<1 ? "3" : "4";
    btn.dataset.pct = p ? Math.round(p*100)+"%" : "";
    if(skinned){ btn.style.backgroundColor = ""; btn.style.color = ""; btn.style.backgroundImage = ""; }
    if(p) month.push({ d:i+1, p });
  });
  let line = document.getElementById("calSummary");
  if(!line){ line = el("div", { id:"calSummary" }); grid.before(line); }
  if(!month.length){ line.textContent = "Nothing logged this month yet."; return; }
  const best = month.reduce((a,b)=>b.p>a.p?b:a), avg = month.reduce((a,b)=>a+b.p,0)/month.length;
  line.textContent = `${month.length} days logged · average ${Math.round(avg*100)}% · ${month.filter(x=>x.p===1).length} perfect · best ${Math.round(best.p*100)}% on the ${best.d}`;
}

const baseRender = window.render;
window.render = function(){ const r = baseRender.apply(this, arguments); drawHud(); return r; };
const baseCal = window.renderCalendar;
window.renderCalendar = function(){ const r = baseCal.apply(this, arguments); decorateCalendar(); drawHud(); return r; };
window.addEventListener("skinchange", ()=>window.renderCalendar());
document.addEventListener("click", e=>{ if(e.target.closest(".chk")) drawHud(); });
drawHud();
const hint = document.getElementById("calHint");
if(hint) hint.textContent = "Click a day to open it. Double-click to flag. Ctrl/Cmd-click two days to excuse a range (striped).";
})();
