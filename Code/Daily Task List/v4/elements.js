/* Every piece of the page the player can restyle, reword or remove, and five takes on each
   for every look. Choices are saved per look (state.skinStyle[id].el); page features that are
   switched off are saved once for all looks (state.ui.hide). */
(function(){
"use strict";
const S = window.DTLSkins;
const esc = t => String(t).replace(/[&<>"]/g, ch=>({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[ch]));
/* {level} {done} {total} {left} {pct} {streak} {all} {week} {date} {day} {short} {time} */
const fill = (t, n) => esc(t).replace(/\{(\w+)\}/g, (m,k)=> n[k] === undefined ? m : esc(n[k]));

/* five headlines, five message lines, five recap titles, a pip glyph and five ornaments per look.
   A leading * on the ornament or meter means that look shows it unless told otherwise. */
const L = {
  stoic:{ head:"{day}|The Porch, day {streak}|Know the Day|{date}|Level {level}", pip:"◆",
    msg:["{done} of {total} duties met, {left} to go.","Day {streak} without a break.","{streak} days in a row.","{left} tasks left today.","7-day average: {week}%"],
    title:"The Evening Reflection|Meditations|Examined Day|Of This Day|Daily Measure",
    orn:["Laurel",["band","❦  ·  ❧"],"Greek key",["band","▛▘▛▘▛▘▛▘▛▘▛▘▛▘▛▘"],"Columns",["week"],"Date stone",["date"],"Tally",["pips","|"]] },
  noir:{ head:"{day}|The Edit|{date}|No. {streak}|Atelier", pip:"●",
    msg:["{done} of {total}, {left} remaining","Day {streak}","{pct}% complete","{left} to do","7 days: {week}%"],
    title:"Édition du Jour|The Daily Edit|Lookbook|Atelier Notes|Today, Composed",
    orn:["Hairline",["band","———————  ·  ———————"],"Monogram",["band","⟡"],"Week",["week"],"Date",["date"],"Dots",["pips","•"]] },
  gallery:{ head:"{day}, on view|Room {streak}|Untitled (Day {streak})|{date}|Now Showing", pip:"●",
    msg:["{done} of {total} finished","{streak} days running","{pct}% finished","{left} not started","7-day average: {week}%"],
    title:"Today's Exhibition|Studio Wall|Opening Night|Works on Paper|A Day in Colour",
    orn:["Palette",["pips","●"],"Shapes",["band","●  ▲  ■  ◆  ●"],"Colour fields",["week"],"Stripes",["bars"],"Placard",["date"]] },
  blueprint:{ head:"SHEET {streak}|PLAN FOR {day}|PROJECT: {date}|LEVEL {level}|SITE OFFICE", pip:"▪",
    msg:["{done} OF {total} BUILT · {left} OPEN ITEMS","{streak} DAYS ON SITE","COMPLETION {pct}%","WEEKLY LOAD {week}%","{left} ITEMS ON THE SNAG LIST"],
    title:"Site Report|Drawing Set|As Built|Daily Log|Revision Notes",
    orn:["Scale bar",["band","├──┼──┼──┼──┼──┤"],"North arrow",["band","↑ N"],"Elevation",["week"],"Title block",["date"],"Grid marks",["pips","＋"]] },
  northern:{ head:"Level {level}|The Dragon-Tasked|Day {streak} of the Journey|{all} Deeds Recorded|Hold of {day}", pip:"◆",
    msg:["{done} quests completed, {left} remain. {streak} days upon the road.","You have {left} quests in your journal.","Skill increased: Discipline {pct}","{streak} days since you last made camp.","{done} of {total} objectives. Septims of effort: {all}."],
    title:"Day Concluded|Quest Complete|Journal Updated|The Day in the North|Level Up",
    orn:["*Compass",["compass","W·NW·N·NE·E"],"Rune band",["band","ᚠ ᚢ ᚦ ᚨ ᚱ ᚲ ᚷ ᚹ ᚺ"],"Diamond rule",["band","———— ◇ ◆ ◇ ————"],"Constellation",["pips","✦"],"Moon phases",["band","● ◕ ◑ ◔ ○ ◔ ◐ ◕ ●"]] },
  paper:{ head:"{date},|Dear diary,|To-do, day {streak}|Note to self:|{day}'s page", pip:"✓",
    msg:["did {done} of {total} things ({pct}%). {streak} days in a row. {left} left to cross off.","{left} left on this page.","proud of: {done} crossed off today.","week so far: {week}%","{streak} days in a row"],
    title:"Dear diary…|Today's page|Field notes|Crossed off!|From my notebook",
    orn:["Tally marks",["pips","𝍠"],"Doodle row",["band","✿ ~ ☆ ~ ✿ ~ ☆ ~ ✿"],"Stars earned",["pips","★"],"Week sketch",["week"],"Date stamp",["date"]] },
  pixel:{ head:"LV {level}|WORLD {level}-{done}|PLAYER 1|STAGE {streak}|HERO OF {day}", pip:"■",
    msg:["COINS {all}  COMBO x{streak}","{left} ENEMIES LEFT IN THIS STAGE","HP {pct}/100  MP {week}/100","PRESS START TO CONTINUE","ITEM GET! {done}/{total}"],
    title:"Stage Clear!|Level Up!|Quest Complete!|New Record!|Game Saved",
    orn:["Lives",["pips","♥"],"Coin row",["pips","●"],"Ground",["band","▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄"],"Stars",["pips","★"],"Power meter",["week"]] },
  terminal:{ head:"PERSONAL LOG TERMINAL — SESSION OPEN|VAULT-OS v{level}.{done}|OVERSEER'S TERMINAL|SURVIVAL LOG, DAY {streak}|> WELCOME, DWELLER", pip:"#",
    msg:["> OBJECTIVES {done}/{total}  ·  STREAK {streak}  ·  UPTIME AVG {week}%","> {left} OBJECTIVES OUTSTANDING. PROCEED?","> RAD LEVEL: LOW. MOTIVATION: {pct}%","> {all} ENTRIES ARCHIVED SINCE BOOT","> DATE {date}  //  TIME {time}"],
    title:"Daily Log|Mission Report|Transmission|Holotape Entry|Status Dump",
    orn:["Hex strip",["band","0x4F 0x4B 0x21 0xDA 0x7A 0x00"],"Divider",["band","=============================="],"Signal bars",["week"],"Progress hashes",["pips","#"],"Blinking cursor",["band","> _"]] },
  synth:{ head:"NIGHT DRIVE FM|SIDE B, {day}|LEVEL {level} CRUISER|NEON {pct}|MIAMI NIGHT {streak}", pip:"▲",
    msg:["TRACK {done} / {total}   {streak} NIGHTS STRAIGHT","{left} TRACKS LEFT ON THE TAPE","SPEED {pct} MPH","{all} LAPS SO FAR","NOW PLAYING: {date}"],
    title:"Night Drive|Sunset Session|Neon Report|After Hours|Outrun",
    orn:["Equaliser",["week"],"Horizon",["band","▁▂▃▄▅▆▇█▇▆▅▄▃▂▁"],"Triangles",["pips","▲"],"Date plate",["date"],"Stars",["band","✦  ·  ✧  ·  ✦  ·  ✧"]] },
  phantom:{ head:"{day}|TAKE YOUR TIME|RANK {level}|SHOWTIME|DAY {streak}", pip:"★",
    msg:["{left} targets remain. Resolve {pct}%. Streak {streak}.","Your discipline has ranked up!","{done} treasures secured. {left} still guarded.","{left} to go before the deadline.","{streak} days running."],
    title:"Take Your Time|All-Out Finish|The Show's Over|Target Secured|Calling Card",
    orn:["*Date slash",["date"],"Star trail",["pips","★"],"Stripe",["band","◣◥◣◥◣◥◣◥◣◥◣◥"],"Countdown",["count","left","TO GO"],"Week of heat",["week"]] },
  desktop95:{ head:"My Day.exe|C:\\LIFE\\TODAY|Task Manager|Level {level} User|Welcome", pip:"▮",
    msg:["Copying accomplishments… {done} of {total} files","{left} object(s) remaining","It is now safe to turn off {done} tasks.","Disk streak: {streak} days. Free space: plenty.","Last backup of motivation: {time}"],
    title:"My Day.exe|Setup Complete|Daily Report.doc|Properties of Today|Shut Down Summary",
    orn:["*Clock",["clock"],"Disk blocks",["pips","▮"],"Toolbar",["band","📁 🖫 ✂ ⎘ 🖶 | ?"],"Activity graph",["week"],"Date field",["date"]] },
  pocket:{ head:"TRAINER|ROUTE {streak}|LV.{level}|CAUGHT {done}|GYM {level}", pip:"◓",
    msg:["CAUGHT {done}/{total}   PLAY DAYS {streak}","A WILD TASK APPEARED! {left} LEFT","{all} SEEN SO FAR","IT'S SUPER EFFECTIVE! {pct}%","SAVE THE GAME? {time}"],
    title:"Game Over? No.|Day Saved|New Entry!|Evolution!|Badge Earned",
    orn:["Badges",["pips","◓"],"Grass",["band","\\|/ \\|/ \\|/ \\|/ \\|/"],"Party",["pips","●"],"Week route",["week"],"Battery",["band","[▮▮▮▮▯]"]] },
  aero:{ head:"Welcome back|Good {day}|Gadgets|Today, refreshed|Level {level}", pip:"●",
    msg:["{date} · {done} of {total} done · {streak}-day streak","{left} things left today","7-day average: {week}%","{all} things done and counting.","Everything is {pct}% up to date."],
    title:"Today, Refreshed|Clear Skies|Daily Gadgets|Fresh Start|Glass Report",
    orn:["*Orb",["orb"],"Bubbles",["pips","●"],"Weather week",["week"],"Aurora line",["band","～～～～～～～～"],"Glass date",["date"]] },
  channel:{ head:"{time}|{day} Channel|Player {level}|Today's Channel|Play Time", pip:"●",
    msg:["Today you played {done} of {total} channels. Why not take a break after {left} more?","{date}","A message has arrived: {streak} days in a row!","{left} discs left in the drawer.","Your week's score is {week}%."],
    title:"Today's Channel|Daily Results|Fit Report|Message Board|Play History",
    orn:["Channel dots",["pips","●"],"Page dots",["band","‹  ● ○ ○ ○  ›"],"Week tiles",["week"],"Date tile",["date"],"Score bubble",["orb"]] },
  memcard:{ head:"Memory Card (slot 1)|Browser|System Configuration|Save File {level}|{day}", pip:"◆",
    msg:["{all} blocks saved · Today {done}/{total}","{left} blocks still free for today","Do not remove while saving","Total play: {streak} days","Data integrity: {pct}%"],
    title:"Save Complete|Data Written|Load Game|Memory Updated|Checkpoint",
    orn:["Data cubes",["pips","◆"],"Orbit",["band","∙ · • ● • · ∙"],"Block week",["week"],"Slot clock",["clock"],"Save seal",["count","all","BLOCKS"]] },
  vhs:{ head:"▶ PLAY  SP|● REC|❚❚ PAUSE|◀◀ REWIND|▶▶ DAY {streak}", pip:"▶",
    msg:["CH 03 · COUNTER {all} · {done}/{total} RECORDED","{date}","{left} PROGRAMS LEFT TO RECORD","TRACKING {pct}%  AUTO","BE KIND. REWIND. {streak} DAYS."],
    title:"▶ PLAY|Feature Presentation|Home Video|End of Tape|Tonight's Rental",
    orn:["*Timestamp",["clock"],"Colour bars",["bars"],"Tracking",["band","▒▒▓▓▒░░▒▓▒▒░▒▓"],"Counter",["count","all","COUNTER"],"Segments",["week"]] },
  blocks:{ head:"Level {level}|Day {streak}|Achievement Get!|{day} Survived|Inventory", pip:"■",
    msg:["{done}/{total} crafted · day {streak}","{left} blocks left to mine","Advancement made: {pct}% of the day","{all} items crafted in total","The sun is setting. {left} to go."],
    title:"Day Survived|Advancement Made!|Crafting Complete|World Saved|Respawn Report",
    orn:["*Hotbar",["hotbar"],"Health",["pips","♥"],"Hunger",["pips","🍗"],"Block row",["band","▦▦▦▦▦▦▦▦▦▦"],"Week stacks",["week"]] },
  hero:{ head:"◆ {all} gems|A Day's Legend|Hero Lv. {level}|The {day} Chapter|{streak}-day Adventure", pip:"♥",
    msg:["{left} deeds await. {streak} days of adventure.","Hey! Listen! {left} tasks remain.","The hero has completed {done} of {total} deeds.","Courage gauge: {pct} of 100.","It's dangerous to go alone. Keep your streak."],
    title:"A Day's Legend|Deeds of the Day|The Hero Returns|Quest Fulfilled|Tales of Today",
    orn:["*Hearts",["pips","♥"],"Gems",["pips","◆"],"Vine border",["band","❦ ─── ❧ ─── ❦"],"Stamina week",["week"],"Triforce line",["band","▲  ▲▲  ▲"]] },
  profile:{ head:"My Day's Profile|xX_{day}_Xx|About Me|Level {level} member|{done} new comments", pip:"★",
    msg:["Profile views: {all}","Status: {done}/{total} done and feeling good","Last login: {time}","{streak} days in your Top 8","{left} friend requests from your to-do list"],
    title:"Current Mood|Bulletin|New Blog Entry|Thanks 4 the Add|Today's Top 8",
    orn:["*Marquee",["marquee","~*~ Mood: busy ~*~ {done}/{total} tasks ~*~ {streak} day streak ~*~ thanks for the add ~*~"],"Glitter",["band","✧･ﾟ: *✧･ﾟ:*  *:･ﾟ✧*:･ﾟ✧"],"Star rating",["pips","★"],"Online badge",["band","☺ Online Now!"],"Week chart",["week"]] },
  arcade:{ head:"1UP {done}00|HI-SCORE {all}00|STAGE {streak}|PLAYER {level}|READY!", pip:"●",
    msg:["{left} TO CLEAR · INSERT COIN","HI-SCORE {all}00  STAGE {streak}","{pct}% CLEAR BONUS","CREDITS {streak}","GET READY FOR {day}"],
    title:"High Score|Stage Clear|Game Over|New Challenger|Bonus Round",
    orn:["Marquee lamps",["band","● ○ ● ○ ● ○ ● ○ ● ○"],"Pellets",["pips","●"],"Invaders",["band","👾 👾 👾 👾 👾"],"Lives",["pips","▲"],"Score columns",["week"]] },
  flip:{ head:"▮▮▮▯|{time}|Menu|{left} new|Lv {level}", pip:"■",
    msg:["{left} new reminders · Sent {done}/{total}","1 new message: {left} left","Calls to yourself: {streak} days","Inbox {done}  Drafts {left}","{date}"],
    title:"1 New Message|Sent!|Daily Digest|Txt Recap|Picture Message",
    orn:["*Soft keys",["keys","Options|Back"],"Battery",["band","[▮▮▮▮▯]"],"Signal",["week"],"Stickers",["band","☺ ♫ ♥ ☼ ✿"],"Keypad",["band","1  2abc  3def  #"]] },
  buddy:{ head:"● You are away|xo_{day}_ox|Buddy Info|● Available|Away for {streak} days", pip:"●",
    msg:["\"brb, {done}/{total} done, {streak} day streak\"","Warning level {left}%","ttyl, {left} things to do","[{time}] you: {pct}% done today :)","~*~ {all} tasks signed off ~*~"],
    title:"Away Message|Signed Off|Buddy Report|brb|Chat Log",
    orn:["Buddy dots",["pips","●"],"Smileys",["band",":)  :D  ;)  :P  <3"],"Typing",["band","✎ buddy is typing…"],"Clock",["clock"],"Week chart",["week"]] },
  mixtape:{ head:"Side A: {short}|Mix vol. {level}|Track {done}|For You, {day}|C-90", pip:"▶",
    msg:["{done} tracks recorded, {left} blank. Running {streak} days.","{left} songs left before the tape flips","A side {pct}% full","{all} tracks dubbed so far","rewind with a pencil · {date}"],
    title:"Side A|Now Playing|The Daily Mix|Liner Notes|B-Side",
    orn:["*Reels",["reels"],"Track dots",["pips","●"],"Levels",["week"],"Label stripes",["bars"],"Buttons",["band","⏮  ⏵  ⏸  ⏹  ⏭"]] }
};

const METERS = ["Bar","Segments","Pips","Ring","Number"];
const METER_ON = ["stoic","noir","gallery","blueprint","northern","pixel","synth","desktop95","pocket","aero","memcard","blocks","flip","mixtape"];

function ornament([kind,a,b], n, pip){
  const frac = n.total ? n.done/n.total : 0;
  const lit = (glyph, count=10)=>`<i class="hud-pips">${Array.from({length:count},(_,i)=>`<b class="${i < Math.round(frac*count) ? "full" : ""}">${glyph}</b>`).join("")}</i>`;
  switch(kind){
    case "compass": return `<div class="hud-compass">${a.split("·").flatMap(x=>[x,"·"]).slice(0,-1).map(x=>`<span>${x}</span>`).join("")}</div>`;
    case "band": return `<span class="hud-band">${fill(a,n)}</span>`;
    case "pips": return lit(a || pip);
    case "date": return `<b class="hud-date">${fill("{short}",n)}</b>`;
    case "clock": return `<span class="tray">${fill("{time}",n)}</span>`;
    case "count": return `<span class="hud-count"><b>${n[a]}</b> ${b}</span>`;
    case "week": return `<i class="hud-week">${n.days.map(p=>`<b style="height:${Math.max(8,p)}%"></b>`).join("")}</i>`;
    case "orb": return `<b class="hud-orb">${n.pct}</b>`;
    case "bars": return `<i class="hud-bars"></i>`;
    case "hotbar": return `<i class="hud-hotbar">${Array.from({length:9},(_,i)=>`<b class="${i < Math.round(frac*9) ? "full" : ""}"></b>`).join("")}</i>`;
    case "reels": return `<i class="hud-reel"></i><i class="hud-reel"></i>`;
    case "keys": return `<i class="hud-soft">${a.split("|").map(k=>`<b>${k}</b>`).join("")}</i>`;
    case "marquee": return `<marquee>${fill(a,n)}</marquee>`;
  }
  return "";
}
function meter(v, n, p, pip){
  if(v === 1) return `<i class="hud-seg">${Array.from({length:12},(_,i)=>`<b class="${i < Math.round(p/100*12) ? "full" : ""}"></b>`).join("")}</i>`;
  if(v === 2) return `<i class="hud-pips">${Array.from({length:8},(_,i)=>`<b class="${i < Math.round(p/100*8) ? "full" : ""}">${pip}</b>`).join("")}</i>`;
  if(v === 3) return `<i class="hud-ring" style="--p:${p}%"></i>`;
  if(v === 4) return `<span class="hud-count"><b>${p}%</b></span>`;
  return `<i class="hud-meter"><i style="width:${p}%"></i></i>`;
}

/* ---------- the catalogue ---------- */
const look = () => S.byId(state.ui?.skin);
const ornList = d => { const o = L[d.id]?.orn || []; return Array.from({length:o.length/2},(_,i)=>({ name:o[i*2].replace(/^\*/,""), on:o[i*2].startsWith("*"), spec:o[i*2+1] })); };
const short = t => { const s = t.replace(/\{(\w+)\}/g, "…"); return s.length > 34 ? s.slice(0,33)+"…" : s; };

/* page features that can be switched off, for every look */
const FEATURES = [
  ["hud","Look header","#skinHud"],
  ["datetitle","Date heading","#dateTitle"],
  ["score","Score line","#scoreHeader"],
  ["filter","Category filter","#categoryFilter"],
  ["fontsize","Text size slider",".group:has(> #fontRange)"],
  ["darktoggle","Light / dark switch","label.switch:has(#darkToggle)"],
  ["history","Undo and redo","#undoBtn, #redoBtn"],
  ["menus","Menu bar","#actionMenuToolbar"],
  ["viewswitch","View switcher","#viewportSwitcher"],
  ["tabs","Quest and week tabs","#dtlTabs"],
  ["counts","Category counts","#listRoot .group-card .group-head .muted"],
  ["rowbuttons","Task buttons",".row .actions"],
  ["attachments","Attachment rows",".attach-row"],
  ["graph","Graph","#graphCard"],
  ["training","Lifting card","#trainingCard"],
  ["addbar","Add-section buttons","#libraryBar"],
  ["calendar","Calendar","#calendarCard"],
  ["calsummary","Month summary","#calSummary"],
  ["calhint","Calendar hint","#calHint"]
];

/* looks-only choices that are not text */
const STYLES = [
  { id:"calendar", label:"Calendar style", selector:"#calendarCard", names:["Signature","Tiles","Circles","Heat blocks","Minimal"] },
  { id:"checkbox", label:"Checkbox shape", selector:".row .chk", names:["Signature","Circle","Square","Diamond","Switch"] },
  { id:"rowstyle", label:"Task button style", selector:".row .actions", names:["Signature","On hover","Outlined","Filled","Tiny"] },
  { id:"counttext", label:"Category count", selector:"#listRoot .group-card .group-head .muted", names:["Signature","2 of 5","Percent","Pips","3 left"] },
  { id:"background", label:"Background", selector:null, names:Object.values(window.DTLScenes.MODES), keys:Object.keys(window.DTLScenes.MODES) }
];

/* every editable piece for the current look */
function list(){
  const d = look(), set = L[d.id];
  const out = [];
  if(set){
    const orn = ornList(d);
    out.push(
      { id:"ornament", label:"Ornament", group:"Header", selector:"[data-part='ornament']", names:orn.map(o=>o.name), off:!orn[0].on },
      { id:"headline", label:"Headline", group:"Header", selector:"[data-part='headline']", names:set.head.split("|").map(short), text:set.head.split("|") },
      { id:"meter", label:"Progress meter", group:"Header", selector:"[data-part='meter']", names:METERS, off:!METER_ON.includes(d.id) },
      { id:"message", label:"Message line", group:"Header", selector:"[data-part='message']", names:set.msg.map(short), text:set.msg },
      { id:"recap", label:"Recap title", group:"Posts", selector:"#postBtn", names:set.title.split("|"), text:set.title.split("|") });
  }
  for(const s of STYLES) if(set || s.id === "counttext") out.push({ ...s, group:"Page style" });
  for(const [id,label,selector] of FEATURES) if(id!=="hud" || set) out.push({ id, label, selector, group:"Show or hide", feature:true });
  return out;
}

const saved = id => state.skinStyle?.[look().id]?.el?.[id] || {};
function hidden(item){
  if(item.feature) return !!state.ui.hide?.[item.id];
  const s = saved(item.id);
  return s.off ?? !!item.off;
}
function variant(item){
  const v = saved(item.id).v;
  if(item.keys) return Math.max(0, item.keys.indexOf(v));
  return Number(v)||0;
}
/* patch: { v, text, off } */
function update(item, patch){
  if(item.feature){
    state.ui.hide ??= {};
    if(patch.off) state.ui.hide[item.id] = true; else delete state.ui.hide[item.id];
    saveState(); apply(); return;
  }
  if(patch.v !== undefined && item.keys) patch = { ...patch, v:item.keys[patch.v] };
  S.edit(s=>{ s.el ??= {}; const e = s.el[item.id] ??= {}; Object.assign(e, patch); });
  render();
}
function restoreAll(){
  state.ui.hide = {};
  S.edit(s=>{ delete s.el; });
  render();
}

/* ---------- the header ---------- */
function hudHTML(n){
  const d = look(), set = L[d.id];
  if(!set) return "";
  const items = Object.fromEntries(list().filter(i=>i.group==="Header").map(i=>[i.id,i]));
  const wrap = (part, html, cls="")=> `<span class="hud-part ${cls}" data-part="${part}">${html}</span>`;
  const words = id => { const it = items[id]; return fill(saved(id).text || it.text[variant(it)] || it.text[0], n); };
  let out = "";
  if(!hidden(items.ornament)){ const o = ornList(d)[variant(items.ornament)]; out += wrap("ornament", ornament(o.spec, n, set.pip), "k-"+o.spec[0]); }
  if(!hidden(items.headline)) out += wrap("headline", `<span class="big${d.id==="terminal"?"":""}">${words("headline")}</span>`);
  if(!hidden(items.meter)){ const p = ["northern","blocks"].includes(d.id) ? n.xp : n.pct; out += wrap("meter", meter(variant(items.meter), n, p, set.pip), "m"+variant(items.meter)); }
  if(!hidden(items.message)) out += wrap("message", `<span class="${d.id==="buddy"&&!variant(items.message)?"away":""}">${words("message")}</span>`);
  return out;
}

/* the recap title chosen for a look, used on slides and the page */
function recapTitle(d){
  const set = L[d.id], s = state.skinStyle?.[d.id]?.el?.recap || {};
  if(s.off) return "";
  return s.text || set?.title.split("|")[Number(s.v)||0] || d.words.recap;
}

/* ---------- applying choices to the page ---------- */
const sheet = document.createElement("style");
sheet.textContent = FEATURES.map(([id,,sel])=>sel.split(",").map(x=>`html[data-hide~="${id}"] ${x.trim()}`).join(",")+"{ display:none !important; }").join("\n")
  + `\nhtml[data-hide~="rowbuttons"] .row .actions{ display:none !important; }`;
document.head.appendChild(sheet);

function countLabels(){
  const v = variant(STYLES.find(s=>s.id==="counttext"));
  for(const node of document.querySelectorAll("#listRoot .group-head .muted")){
    node.dataset.raw ??= node.textContent;
    const boxes = node.closest(".group-card")?.querySelectorAll(".row .chk");
    if(!boxes) continue;
    const total = boxes.length, done = [...boxes].filter(b=>b.dataset.checked==="true").length;
    const text = [node.dataset.raw, `${done} of ${total}`, `${total?Math.round(done/total*100):0}%`, "●".repeat(done)+"○".repeat(total-done), done===total ? "all clear" : `${total-done} left`][v];
    if(node.textContent !== text) node.textContent = text;
  }
}
document.addEventListener("click", e=>{ if(e.target.closest("#listRoot .chk")) setTimeout(countLabels, 0); });
function apply(){
  const root = document.documentElement;
  root.dataset.hide = Object.keys(state.ui.hide || {}).join(" ");
  root.dataset.bg = S.current().element("background") || "calm";
  for(const s of STYLES){
    if(s.id === "background" || s.id === "counttext") continue;
    const v = variant(s);
    if(v && look().id !== "classic") root.setAttribute("data-el-"+s.id, v); else root.removeAttribute("data-el-"+s.id);
  }
  countLabels();
}
function render(){ window.render(); window.renderCalendar(); }

const baseRender = window.render;
window.render = function(){ const r = baseRender.apply(this, arguments); apply(); return r; };

window.DTLElements = { list, hidden, variant, saved, update, restoreAll, hudHTML, recapTitle, apply };
})();
