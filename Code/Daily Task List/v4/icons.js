/* Replaces emoji and glyph buttons with icons drawn in the style of the current look. */
(function(){
"use strict";
const GLYPHS = { "✏️":"edit", "✏":"edit", "🗑️":"trash", "🗑":"trash", "↻":"refresh", "✕":"close", "✖":"close", "‹":"prev", "›":"next",
  "↶":"undo", "↷":"redo", "🕒":"clock", "🔗":"link", "🎞":"video", "🖼":"photo", "＋":"plus", "▾":"down", "▼":"down", "↑":"up" };
const RE = new RegExp(Object.keys(GLYPHS).sort((a,b)=>b.length-a.length).join("|"), "u");

const PATHS = {
  edit:"M4 20l1-5L16 4l4 4L9 19zM14 6l4 4", trash:"M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5",
  refresh:"M19 12a7 7 0 1 1-2-5M17 3v4h-4", close:"M6 6l12 12M18 6L6 18", prev:"M15 5l-7 7 7 7", next:"M9 5l7 7-7 7",
  undo:"M9 7L4 12l5 5M4 12h10a6 6 0 0 1 6 6", redo:"M15 7l5 5-5 5M20 12H10a6 6 0 0 0-6 6", clock:"M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 7v5l4 3",
  link:"M10 14l4-4M9 8l3-3a4 4 0 0 1 6 6l-3 3M15 16l-3 3a4 4 0 0 1-6-6l3-3", video:"M3 6h13v12H3zM16 10l5-3v10l-5-3",
  photo:"M3 5h18v14H3zM3 17l6-6 5 5 3-3 4 4M15 9h2", plus:"M12 5v14M5 12h14", down:"M6 9l6 6 6-6", up:"M12 19V5M6 11l6-6 6 6"
};
/* 9×9 bitmaps for the pixel looks */
const BITS = {
  edit:"......##./.....####/....####./...####../..####.../.####..../####...../###....../##.......",
  trash:"...###.../#########/........./.#######./.#.#.#.#./.#.#.#.#./.#.#.#.#./.#.#.#.#./.#######.",
  refresh:"..#####../.##...##./##....###/##.....#./##......./##......./##.....##/.##...##./..#####..",
  close:"##.....##/###...###/.###.###./..#####../...###.../..#####../.###.###./###...###/##.....##",
  prev:".....##../....###../...###.../..###..../.###...../..###..../...###.../....###../.....##..",
  next:"..##...../..###..../...###.../....###../.....###./....###../...###.../..###..../..##.....",
  undo:"...#...../..##...../.######../#########/.##....##/..##...##/...#...##/......###/...#####.",
  redo:".....#.../.....##../..######./#########/##....##./##...##../##...#.../###....../.#####...",
  clock:"..#####../.#..#..#./#...#...#/#...#...#/#...####./#.......#/#.......#/.#.....#./..#####..",
  link:"....####./....#..##/.....#..#/...##..##/..##.##../##..##.../#..#...../##..#..../.####....",
  video:"........./######..#/######.##/#########/#########/#########/######.##/######..#/.........",
  photo:"#########/#.......#/#.##....#/#.##..#.#/#....###./#.#.#####/#########./#########/#########",
  plus:"...###.../...###.../...###.../#########/#########/#########/...###.../...###.../...###...",
  down:"........./........./#########/.#######./..#####../...###.../....#..../........./.........",
  up:"....#..../...###.../..#####../.#######./#########/...###.../...###.../...###.../...###..."
};
const STYLES = { line:{ w:2, cap:"round", join:"round" }, thin:{ w:1.3, cap:"square", join:"miter" }, bold:{ w:3.4, cap:"butt", join:"miter" }, sketch:{ w:1.6, cap:"round", join:"round" } };

function svgFor(name){
  const family = window.DTLSkins.byId(state.ui?.skin).icons;
  if(family === "pixel"){
    const d = BITS[name].split("/").map((r,y)=>[...r].map((c,x)=>c==="#"?`M${x} ${y}h1v1h-1z`:"").join("")).join("");
    return `<svg viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;
  }
  const s = STYLES[family] || STYLES.line;
  const path = `<path d="${PATHS[name]}"/>`;
  // hand-drawn: a second, slightly offset pass of the pen
  const extra = family==="sketch" ? `<g transform="rotate(3 12 12) translate(.6 -.4)" opacity=".6">${path}</g>` : "";
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${s.w}" stroke-linecap="${s.cap}" stroke-linejoin="${s.join}" aria-hidden="true">${path}${extra}</svg>`;
}
function make(name){
  const span = document.createElement("span");
  span.className = "dtl-icon"; span.dataset.icon = name; span.innerHTML = svgFor(name);
  return span;
}
/* Only interface chrome is touched, never names or notes the user typed. */
const CHROME = "button, .qmeta-item, .tray-icon, .menu-btn";
function swap(node){
  if(!node.parentElement?.closest(CHROME) || node.parentElement.closest(".name, textarea, .menu-item")) return;
  let text = node.nodeValue;
  const m = RE.exec(text);
  if(!m) return;
  const rest = node.splitText(m.index);
  rest.nodeValue = rest.nodeValue.slice(m[0].length);
  const btn = node.parentElement.closest("button");
  if(btn && !btn.getAttribute("aria-label") && btn.title) btn.setAttribute("aria-label", btn.title);
  node.parentElement.insertBefore(make(GLYPHS[m[0]]), rest);
  swap(rest);
}
function scan(root){
  if(root.nodeType === 3) return swap(root);
  if(root.nodeType !== 1 || root.closest?.("svg")) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), found = [];
  while(walker.nextNode()) if(RE.test(walker.currentNode.nodeValue)) found.push(walker.currentNode);
  found.forEach(swap);
}
new MutationObserver(list=>{
  for(const m of list){
    if(m.type === "characterData") swap(m.target);
    else m.addedNodes.forEach(scan);
  }
}).observe(document.body, { childList:true, characterData:true, subtree:true });
window.addEventListener("skinchange", ()=>document.querySelectorAll(".dtl-icon").forEach(i=>i.innerHTML = svgFor(i.dataset.icon)));
scan(document.body);
document.addEventListener("DOMContentLoaded", ()=>scan(document.body));
})();
