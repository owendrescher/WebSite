const $ = (id) => document.getElementById(id);
// Each reel is a loop of these, so the odds are the count of each on the loop.
const STRIPS = [
  "cherry orange plum bell cherry orange bar plum cherry wild orange bell plum cherry horseshoe orange plum seven cherry orange bar plum",
  "orange cherry plum bar orange cherry bell plum orange cherry horseshoe plum bell orange cherry wild plum orange seven cherry bar plum",
  "plum orange cherry bell plum orange horseshoe cherry bar plum orange cherry seven plum bell orange cherry wild plum orange cherry bar",
].map((strip) => strip.split(" "));
const PAYS = { seven: 25, bar: 8, bell: 5, plum: 2, orange: 2, cherry: 1 }; // for three on a line, times the bet
const LINES = [[1, 1, 1], [0, 0, 0], [2, 2, 2], [0, 1, 2], [2, 1, 0]]; // row on each reel
const NAMES = { seven: "sevens", bar: "bars", bell: "bells", plum: "plums", orange: "oranges", cherry: "cherries", wild: "wilds" };

const stored = (name, fallback) => { const value = Number(localStorage.getItem("crazySlots." + name) ?? NaN); return Number.isFinite(value) && value >= 0 ? value : fallback; };
let credits = stored("credits", 100), jackpot = Math.max(500, stored("jackpot", 500)), bet = 5, free = 0, spinning = false, sound = true, audio;
let stops = [0, 7, 11], holds = [false, false, false], offered = false;
const reels = [...document.querySelectorAll(".strip")], holdButtons = [...$("holds").children], lines = [...document.querySelectorAll(".lines path")];
const at = (reel, stop) => STRIPS[reel][(stop % STRIPS[reel].length + STRIPS[reel].length) % STRIPS[reel].length];
const symbol = (name) => `<svg><use href="#${name}"/></svg>`;

function rest(reel) { reels[reel].style.transition = "none"; reels[reel].style.transform = "none"; reels[reel].innerHTML = [0, 1, 2].map((row) => symbol(at(reel, stops[reel] + row))).join(""); }
function count(id, to) {
  const from = Number($(id).textContent) || 0, start = performance.now(), time = Math.min(900, 200 + Math.abs(to - from) * 12);
  $(id).goal = to;
  (function tick(now) { if ($(id).goal !== to) return; const done = Math.min(1, (now - start) / time); $(id).textContent = Math.round(from + (to - from) * done); if (done < 1) requestAnimationFrame(tick); })(start);
}
function draw() {
  count("credits", credits); count("jackpot", jackpot); $("bet").textContent = bet;
  $("less").disabled = spinning || bet <= 1; $("more").disabled = spinning || bet >= 20;
  $("spin").disabled = spinning; $("spin").textContent = free ? `Free spin (${free} left)` : credits < 1 ? "Refill to 100" : "Spin";
  holdButtons.forEach((button, i) => { button.disabled = !offered || spinning; button.setAttribute("aria-pressed", holds[i]); });
  try { localStorage.setItem("crazySlots.credits", credits); localStorage.setItem("crazySlots.jackpot", jackpot); } catch { /* private window */ }
}
function note(pitch, wait = 0, length = .12, type = "triangle", level = .09) {
  if (!sound) return;
  audio ||= new AudioContext(); if (audio.state === "suspended") audio.resume();
  const from = audio.currentTime + wait, tone = audio.createOscillator(), gain = audio.createGain();
  tone.type = type; tone.frequency.value = pitch; gain.gain.setValueAtTime(level, from); gain.gain.exponentialRampToValueAtTime(.0008, from + length);
  tone.connect(gain).connect(audio.destination); tone.start(from); tone.stop(from + length);
}

function score(grid) {
  let win = 0, best = "", jackpotHit = false; const hits = [];
  LINES.forEach((line, i) => {
    const row = line.map((r, reel) => grid[reel][r]), real = row.filter((name) => name !== "wild"), name = real[0] || "seven";
    if (name === "horseshoe" || real.some((other) => other !== name)) return;
    hits.push(i);
    if (name === "seven" && !real.some((s) => s !== "seven") && i === 0) jackpotHit = true;
    if (!best || PAYS[name] > PAYS[best]) best = name;
    win += PAYS[name] * bet;
  });
  return { win, hits, best, jackpotHit, shoes: grid.flat().filter((name) => name === "horseshoe").length };
}

function finish(wasFree) {
  const grid = [0, 1, 2].map((reel) => [0, 1, 2].map((row) => at(reel, stops[reel] + row)));
  const { win: base, hits, best, jackpotHit, shoes } = score(grid);
  let win = base * (wasFree ? 2 : 1), text = "Nothing on the lines.";
  if (win) text = `${hits.length > 1 ? `${hits.length} lines, best ${NAMES[best]}` : `Three ${NAMES[best]}`}. ${win} credits.`;
  if (jackpotHit) { win += jackpot; text = `Jackpot. ${win} credits.`; jackpot = 500; }
  if (shoes >= 3) { free += 5; text = "Three horseshoes. Five free spins."; }
  for (const i of hits) { lines[i].classList.add("on"); LINES[i].forEach((row, reel) => reels[reel].children[row].classList.add("hit")); }
  if (win) [523, 659, 784, 1047].slice(0, jackpotHit ? 4 : 2 + (win > bet * 8)).forEach((pitch, i) => note(pitch, i * .09, .25));
  if (jackpotHit) for (let i = 0; i < 16; i++) note(700 + (i % 4) * 160, .4 + i * .08, .1, "square", .04);
  credits += win; holds = [false, false, false]; spinning = false;
  offered = !win && !free && shoes < 3 && credits > 0 && Math.random() < .28;
  if (offered) text = "Hold any reels you like, then spin.";
  if (!win && !free && credits < 1) text = "Out of credits.";
  $("won").textContent = win; $("message").textContent = text; $("lever").classList.remove("pulled"); draw();
}

function spin() {
  if (spinning) return;
  if (!free && credits < 1) { credits = 100; $("message").textContent = "Back to 100."; draw(); return; }
  if (!free && credits < bet) bet = credits;
  const wasFree = free > 0;
  if (wasFree) free--; else { credits -= bet; jackpot += Math.max(1, Math.round(bet * .1)); }
  spinning = true; $("won").textContent = 0; $("message").textContent = holds.some(Boolean) ? "Holding." : "";
  lines.forEach((line) => line.classList.remove("on")); $("lever").classList.add("pulled"); setTimeout(() => $("lever").classList.remove("pulled"), 260);
  draw(); note(140, 0, .16, "sawtooth", .05);
  const cell = reels[0].parentElement.clientHeight / 3; let last = 60;
  reels.forEach((strip, reel) => {
    if (holds[reel]) return rest(reel);
    const old = stops[reel], size = STRIPS[reel].length, next = Math.floor(Math.random() * size), travel = size * (1 + reel) + ((old - next + size) % size), time = 800 + reel * 420;
    stops[reel] = next;
    strip.innerHTML = Array.from({ length: travel + 3 }, (_, i) => symbol(at(reel, next + i))).join("");
    strip.style.transition = "none"; strip.style.transform = `translateY(${-travel * cell}px)`; strip.offsetWidth;
    strip.style.transition = `transform ${time}ms cubic-bezier(.22, .72, .3, 1.035)`; strip.style.transform = "none";
    setTimeout(() => { rest(reel); note(190 + reel * 40, 0, .07, "square", .05); }, time); last = Math.max(last, time);
  });
  setTimeout(() => finish(wasFree), last + 90);
}

$("spin").onclick = $("lever").onclick = spin;
holdButtons.forEach((button, i) => button.onclick = () => { holds[i] = !holds[i]; if (holds.every(Boolean)) holds[i] = false; note(420, 0, .05); draw(); });
$("less").onclick = () => { bet = bet > 5 ? bet - 5 : Math.max(1, bet - 1); draw(); };
$("more").onclick = () => { bet = bet >= 5 ? Math.min(20, bet + 5) : bet + 1; draw(); };
$("sound").onclick = () => { sound = !sound; $("sound").textContent = `Sound ${sound ? "on" : "off"}`; $("sound").setAttribute("aria-pressed", sound); };
$("reset").onclick = () => { if (spinning) return; credits = 100; jackpot = 500; free = 0; bet = 5; offered = false; $("won").textContent = 0; $("message").textContent = "Fresh start."; draw(); };
addEventListener("keydown", (event) => { if (event.code === "Space" && event.target.tagName !== "BUTTON") { event.preventDefault(); if (!event.repeat) spin(); } });
$("pays").innerHTML = Object.entries(PAYS).map(([name, pay]) => `<tr><td>${symbol(name).repeat(3)}</td><td>${pay}</td></tr>`).join("") + `<tr><td>Sevens on the middle line</td><td>Jackpot</td></tr>`;
$("credits").textContent = credits; $("jackpot").textContent = jackpot;
reels.forEach((_, reel) => rest(reel)); draw();
