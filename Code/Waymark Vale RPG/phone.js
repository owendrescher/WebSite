"use strict";
// Playing on a phone. Everything the keyboard does has a button or a gesture here, and the
// layout in phone.css follows three words on <html>: phone (a small window), tall or wide
// (how it's held) and touch (a finger, not a mouse).

const phone = { on: false, wide: false, touch: false, finger: false, aim: "", menu: false };

{
  const small = window.matchMedia("(max-width: 900px), (max-height: 500px), (pointer: coarse) and (max-width: 1200px)");
  const coarse = window.matchMedia("(pointer: coarse)");
  const root = document.documentElement;
  const fit = () => {
    phone.on = small.matches;
    phone.wide = phone.on && window.innerWidth > window.innerHeight * 1.15;
    phone.touch = coarse.matches;
    root.classList.toggle("phone", phone.on);
    root.classList.toggle("wide", phone.wide);
    root.classList.toggle("tall", phone.on && !phone.wide);
    root.classList.toggle("touch", phone.touch);
  };
  fit();
  small.addEventListener("change", () => {
    fit();
    // The panels fold away on a short screen as they already do on a narrow one.
    for (const panel of document.querySelectorAll(".character-panel, .world-panel")) panel.classList.toggle("collapsed", phone.on);
  });
  coarse.addEventListener("change", fit);
  window.addEventListener("resize", fit);
  if (phone.on) for (const panel of document.querySelectorAll(".character-panel, .world-panel")) panel.classList.add("collapsed");
  window.addEventListener("pointerdown", (event) => { phone.finger = event.pointerType === "touch" || (phone.touch && event.pointerType !== "pen"); }, true);
}

// On a phone the whole strip opens, not just its little arrow.
for (const panel of document.querySelectorAll(".character-panel, .world-panel")) {
  panel.addEventListener("click", (event) => {
    if (!phone.on || event.target.closest("[data-collapse], #heroPortrait")) return;
    if (!event.target.closest("header") && !(panel.classList.contains("collapsed") && !event.target.closest("button, .party-hud"))) return;
    event.stopPropagation();
    panel.querySelector("[data-collapse]").click();
  }, true);
}
document.addEventListener("pointerdown", (event) => {
  if (!phone.on) return;
  for (const panel of document.querySelectorAll(".character-panel:not(.collapsed), .world-panel:not(.collapsed)")) {
    if (!panel.contains(event.target)) panel.querySelector("[data-collapse]").click();
  }
}, true);

// ------------------------------------------------------------------ The menu

const phoneIcon = (path) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
const pressKey = (key) => {
  window.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  window.dispatchEvent(new KeyboardEvent("keyup", { key, bubbles: true }));
};
const clickOn = (id) => () => document.getElementById(id).click();

const PHONE_MENU = [
  ["Map", "M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5zM9 4v13.5M15 6.5V20", () => openWorldMap()],
  ["Journal", "M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14", () => toggleJournal(true)],
  ["Character", "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-5 4-7 8-7s8 2 8 7", () => openSheet()],
  ["Spells", "M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z", () => openSpellbook()],
  ["Craft", "M14 6l4 4M3 21l9-9M13 4l7 7-3 3-7-7z", () => openBench()],
  ["Rest", "M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-6 1-10z", clickOn("worldCampButton")],
  ["Party", "M9 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3 20c0-4 3-6 6-6s6 2 6 6M16 6a3 3 0 0 1 0 5M18 14c2 1 3 3 3 6", () => openPartyMenu(), () => party().length > 0],
  ["Sneak", "M3 12s4-6 9-6 9 6 9 6-4 6-9 6-9-6-9-6zM4 20 20 4", () => toggleSneak(), null, () => player.sneaking],
  ["Wild Shape", "M7 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM12 12c-3 0-6 3-6 6 0 2 3 2 6 2s6 0 6-2c0-3-3-6-6-6z", () => wildShapeKey(), () => player.classId === "druid" && player.level >= 2, () => !!player.res.form],
  ["Log", "M5 5h14M5 10h14M5 15h9M5 20h6", () => toggleLog(true)],
  ["Zoom In", "M12 5v14M5 12h14", () => zoomBy(1.25), () => !phone.touch, null, true],
  ["Zoom Out", "M5 12h14", () => zoomBy(1 / 1.25), () => !phone.touch, null, true],
  ["Grid", "M4 4h16v16H4zM4 9.5h16M4 14.5h16M9.5 4v16M14.5 4v16", () => toggleGrid(), null, () => document.getElementById("gridButton").getAttribute("aria-pressed") === "true"],
  ["Controls", "M8.5 9a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.2-1.5 2.3M12 18v.5", clickOn("helpButton")],
  ["Full Screen", "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5", () => toggleFullScreen(), () => document.fullscreenEnabled, () => !!document.fullscreenElement],
];

const phoneShade = document.createElement("div");
phoneShade.id = "phoneShade";
phoneShade.className = "hidden";
const phoneMenu = document.createElement("section");
phoneMenu.id = "phoneMenu";
phoneMenu.className = "hud phone-menu hidden";
phoneMenu.setAttribute("aria-label", "Menu");
document.body.append(phoneShade, phoneMenu);

function toggleFullScreen() {
  const done = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  done?.catch?.(() => showPrompt("This browser won't go full screen."));
}

// The site's own corner buttons sit right where a phone needs the health bar and the thumb.
// On a small screen they live in the menu instead.
function siteButtons() {
  const corner = document.querySelector("ot-corner")?.shadowRoot;
  if (!corner) return [];
  if (!corner.querySelector("#waymark-phone")) {
    const style = document.createElement("style");
    style.id = "waymark-phone";
    style.textContent = ":host(.tucked) .corner { display: none; }";
    corner.append(style);
  }
  corner.host.classList.toggle("tucked", phone.on);
  return phone.on ? [...corner.querySelectorAll(".corner a, .corner button")] : [];
}

// What you'd otherwise open three menus to find out.
function menuFacts() {
  const load = loadState();
  const goal = trackedQuest()?.goal;
  return [`<b>${grandly(player.gold)}</b> gold`, `<b>${Math.round(load.weight)}</b> of ${Math.round(load.cap)} lb`, worldTimeLabel(), goal ? `<em>${escapeHtml(goal)}</em>` : ""].filter(Boolean).map((fact) => `<span>${fact}</span>`).join("");
}

function drawPhoneMenu() {
  const entries = PHONE_MENU.filter(([, , , when]) => !when || when());
  const site = siteButtons();
  phoneMenu.innerHTML = `<header><h2>Menu</h2><button type="button" class="x-close" aria-label="Close">×</button></header>
    <p class="phone-menu-facts">${menuFacts()}</p>
    <div class="phone-menu-grid">${entries.map(([label, icon, , , lit]) => `<button type="button" data-do="${label}" class="${lit?.() ? "on" : ""}">${phoneIcon(icon)}<span>${label}</span></button>`).join("")}</div>
    ${site.length ? `<div class="phone-menu-site">${site.map((button, index) => `<button type="button" data-site="${index}">${escapeHtml(button.getAttribute("aria-label") || button.title || button.textContent.trim())}</button>`).join("")}</div>` : ""}`;
}

function togglePhoneMenu(open = !phone.menu) {
  if (open && (combatState || minigame)) return;
  phone.menu = open;
  if (open) {
    togglePotions(false);
    cancelWalk();
    drawPhoneMenu();
  }
  phoneMenu.classList.toggle("hidden", !open);
  phoneShade.classList.toggle("hidden", !open);
}

phoneShade.addEventListener("click", () => togglePhoneMenu(false));
phoneMenu.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.classList.contains("x-close")) return togglePhoneMenu(false);
  if (button.dataset.site) {
    const target = siteButtons()[Number(button.dataset.site)];
    togglePhoneMenu(false);
    target?.click();
    return;
  }
  const [, , run, , , stays] = PHONE_MENU.find(([label]) => label === button.dataset.do);
  if (!stays) togglePhoneMenu(false);
  run();
});

{
  const bar = document.querySelector(".action-bar");
  const add = (id, label, icon, run) => {
    const button = document.createElement("button");
    button.type = "button";
    button.id = id;
    button.setAttribute("aria-label", label);
    button.innerHTML = `${phoneIcon(icon)}<span>${label}</span>`;
    button.addEventListener("click", run);
    bar.append(button);
  };
  add("phoneBagButton", "Bag", "M9 7V5a3 3 0 0 1 6 0v2M5 8h14l-1 12H6z", () => toggleInventoryPanel(true));
  add("phoneMenuButton", "Menu", "M4 7h16M4 12h16M4 17h16", () => togglePhoneMenu());
}

function toggleLog(open) {
  document.body.classList.toggle("log-open", open);
}
{
  const close = document.createElement("button");
  close.type = "button";
  close.id = "logClose";
  close.className = "x-close";
  close.textContent = "×";
  close.setAttribute("aria-label", "Close");
  close.addEventListener("click", () => toggleLog(false));
  document.querySelector(".log-actions").append(close);

  const toast = document.createElement("div");
  toast.id = "logToast";
  toast.setAttribute("aria-hidden", "true");
  document.body.append(toast);
  new MutationObserver((list) => {
    if (!phone.on || combatState) return;
    for (const change of list) for (const node of change.addedNodes) {
      if (node.nodeType !== 1) continue;
      const line = document.createElement("p");
      line.innerHTML = node.innerHTML;
      line.addEventListener("animationend", () => line.remove());
      toast.append(line);
      while (toast.children.length > 2) toast.firstChild.remove();
    }
  }).observe(ui.eventLog, { childList: true });
}

// ------------------------------------------------------------------ One thing at a time

{
  const menus = () => phone.menu || characterUiOpen || worldMapOpen || !!lootState || inventoryVisible || !!activeNpc || !!activeSite || !!minigame || bench.open || stories.open
    || document.body.classList.contains("log-open") || ["helpPanel", "questPanel", "potionShelf"].some((id) => !document.getElementById(id).classList.contains("hidden"));
  let asked = false;
  const look = () => {
    asked = false;
    const up = menus();
    if (document.body.classList.contains("menu-up") === up) return;
    document.body.classList.toggle("menu-up", up);
    if (up) releaseStick();
  };
  const ask = () => {
    if (asked) return;
    asked = true;
    queueMicrotask(look);
  };
  new MutationObserver(ask).observe(document.body, { attributes: true, attributeFilter: ["class"], subtree: true, childList: true });
  ask();
}

// ------------------------------------------------------------------ The thumb-stick

// It holds down the same keys a keyboard would, so walking, running and diagonals all work alike.
const stick = { pad: document.createElement("div"), id: null, held: new Set() };
stick.pad.id = "stick";
stick.pad.setAttribute("aria-hidden", "true");
stick.pad.innerHTML = "<i></i>";
document.body.append(stick.pad);

function holdStick(wanted) {
  for (const key of stick.held) if (!wanted.has(key)) window.dispatchEvent(new KeyboardEvent("keyup", { key, bubbles: true }));
  for (const key of wanted) if (!stick.held.has(key)) window.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  stick.held = wanted;
}

function releaseStick() {
  if (stick.id === null && !stick.held.size) return;
  stick.id = null;
  holdStick(new Set());
  stick.pad.classList.remove("held");
  stick.pad.firstChild.style.transform = "";
}

function moveStick(event) {
  const box = stick.pad.getBoundingClientRect();
  const reach = box.width / 2;
  const dx = event.clientX - box.left - reach;
  const dy = event.clientY - box.top - reach;
  const far = Math.hypot(dx, dy);
  const pull = Math.min(1, (reach - 20) / (far || 1));
  stick.pad.firstChild.style.transform = `translate(${dx * pull}px, ${dy * pull}px)`;
  const wanted = new Set();
  if (far > 14) {
    const way = (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8;
    if ([7, 0, 1].includes(way)) wanted.add("d");
    if ([1, 2, 3].includes(way)) wanted.add("s");
    if ([3, 4, 5].includes(way)) wanted.add("a");
    if ([5, 6, 7].includes(way)) wanted.add("w");
  }
  holdStick(wanted);
}

stick.pad.addEventListener("pointerdown", (event) => {
  if (stick.id !== null) return;
  event.preventDefault();
  stick.id = event.pointerId;
  stick.pad.classList.add("held");
  try {
    stick.pad.setPointerCapture(event.pointerId);
  } catch {
    // Without it the stick only lets go when the finger lifts over it; the window listener covers that.
  }
  moveStick(event);
});
stick.pad.addEventListener("pointermove", (event) => { if (event.pointerId === stick.id) moveStick(event); });
for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) window.addEventListener(type, (event) => { if (event.pointerId === stick.id) releaseStick(); }, true);
window.addEventListener("blur", releaseStick);
document.addEventListener("visibilitychange", releaseStick);

// ------------------------------------------------------------------ Menus that take turns

const fingerWords = (text) => text
  .replace(/Double-click to equip or use it, or drag it to a slot\./, "")
  .replace(/, or drag it here\./, ".")
  .replace(/, right-click to turn it back/, "")
  .replace(/scroll to zoom from the whole world down to the street/, "two fingers to zoom")
  .replace(/Press R or any direction to stop/, "Move to stop")
  .replace(/Press R to carry on/, "Set off again from the strip at the top")
  .replace(/Press 4 to rest/, "Rest from the menu")
  .replace(/ Press G to (hide|show) it\./, "")
  .replace(/Enter to cast/, "Cast now when you're ready")
  .replace(/^Space: /, "Tap: ")
  .replace(/\bClick\b/g, "Tap")
  .replace(/\bclick\b/g, "tap");

// The pack shows what you're wearing or what you're carrying, one at a time.
{
  const panel = document.getElementById("kitPanel");
  const sides = document.createElement("nav");
  sides.className = "kit-sides";
  sides.setAttribute("aria-label", "Pack");
  sides.innerHTML = `<button type="button" data-side="pack">Carrying</button><button type="button" data-side="worn">Wearing</button>`;
  document.getElementById("kitBody").before(sides);
  const show = (side) => {
    panel.dataset.side = side;
    for (const button of sides.children) button.classList.toggle("on", button.dataset.side === side);
  };
  show("pack");
  sides.addEventListener("click", (event) => {
    const side = event.target.closest("button")?.dataset.side;
    if (!side) return;
    packView.selected = null;
    packView.slot = null;
    show(side);
    renderKitPanel();
  });
  const base = renderKitPanel;
  renderKitPanel = function renderKitPanelOnPhone() {
    // An empty place on the figure asks what in your pack would go there.
    if (phone.on && packView.slot && !getEquippedItem(packView.slot) && !packView.selected && panel.dataset.side === "worn") show("pack");
    base();
    // The belt is part of what you're carrying.
    const belt = panel.querySelector(".kit-belt");
    if (phone.on && belt) panel.querySelector(".kit-pack")?.before(belt);
    const head = panel.querySelector(".detail-head");
    if (!phone.on || !head) return;
    head.append(gearButton("×", () => {
      packView.selected = null;
      renderKitPanel();
    }, "x-close detail-close"));
  };
}

// Crafting shows the list, then the recipe you picked.
{
  craftPanel.addEventListener("click", (event) => {
    if (event.target.closest(".bench-row")) craftPanel.classList.add("picked");
    else if (event.target.closest(".pill, .bench-back")) craftPanel.classList.remove("picked");
  }, true);
  const base = renderBench;
  renderBench = function renderBenchOnPhone() {
    base();
    const detail = craftPanel.querySelector(".bench-detail");
    if (!phone.on || !detail) return;
    if (!detail.children.length) craftPanel.classList.remove("picked");
    detail.prepend(gearButton("‹ Back to the list", () => renderBench(), "bench-back"));
  };
  const baseOpen = openBench;
  openBench = function openBenchOnPhone(trade) {
    craftPanel.classList.remove("picked");
    baseOpen(trade);
  };
}

// The map's key and its layers open from a button.
{
  const key = document.createElement("button");
  key.type = "button";
  key.id = "mapKey";
  key.textContent = "Key";
  const panel = document.getElementById("mapPanel");
  key.addEventListener("click", () => panel.classList.toggle("key-open"));
  document.querySelector("[data-map-view=local]").after(key);
  document.getElementById("mapCanvas").addEventListener("pointerdown", () => panel.classList.remove("key-open"));
  document.getElementById("mapClose").addEventListener("click", () => panel.classList.remove("key-open"));
}

// ------------------------------------------------------------------ Two fingers to zoom

function pinchZoom(element, { begin, zoom }) {
  const down = new Map();
  let gap = 0;
  const spread = () => {
    const [a, b] = [...down.values()];
    return { gap: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  };
  const live = () => !combatState || element !== canvas;
  element.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && !phone.touch || !live()) return;
    down.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (down.size !== 2) return;
    event.stopImmediatePropagation();
    gap = spread().gap;
    begin();
  }, true);
  element.addEventListener("pointermove", (event) => {
    if (!down.has(event.pointerId)) return;
    down.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (down.size !== 2) return;
    event.stopImmediatePropagation();
    const now = spread();
    if (gap > 12 && now.gap > 12) zoom(now.gap / gap, now);
    gap = now.gap;
  }, true);
  for (const type of ["pointerup", "pointercancel"]) window.addEventListener(type, (event) => down.delete(event.pointerId), true);
}

pinchZoom(canvas, {
  begin() {
    cancelWalk();
    steer = null;
  },
  zoom(factor) {
    targetZoom = clamp(targetZoom * factor, minZoom(), maxZoom());
    cameraZoom = targetZoom;
  },
});
pinchZoom(document.getElementById("mapCanvas"), {
  begin() {
    if (worldMap.drag) worldMap.drag.travel = 99;
  },
  zoom(factor, at) {
    const box = document.getElementById("mapCanvas").getBoundingClientRect();
    if (worldMap.drag) Object.assign(worldMap.drag, { x: at.x, y: at.y });
    zoomWorldMap(factor, at.x - box.left, at.y - box.top);
  },
});

// ------------------------------------------------------------------ Press and hold to ask what something is

{
  const tip = document.createElement("div");
  tip.id = "holdTip";
  tip.className = "hidden";
  tip.setAttribute("role", "tooltip");
  document.body.append(tip);
  let timer = 0;
  let from = null;
  let told = false;
  const stop = () => {
    clearTimeout(timer);
    from = null;
    tip.classList.add("hidden");
  };
  document.addEventListener("pointerdown", (event) => {
    told = false;
    if (!phone.finger) return;
    const about = event.target.closest?.("[title]");
    if (!about || about.closest("#stick") || !about.title.trim()) return;
    from = { x: event.clientX, y: event.clientY };
    clearTimeout(timer);
    timer = setTimeout(() => {
      told = true;
      tip.textContent = fingerWords(about.title);
      tip.classList.remove("hidden");
    }, 480);
  }, true);
  document.addEventListener("pointermove", (event) => { if (from && Math.hypot(event.clientX - from.x, event.clientY - from.y) > 12) stop(); }, true);
  for (const type of ["pointerup", "pointercancel"]) document.addEventListener(type, stop, true);
  // Having read about it isn't the same as choosing it.
  document.addEventListener("click", (event) => {
    if (!told) return;
    told = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
  document.addEventListener("contextmenu", (event) => { if (phone.finger && !/^(INPUT|TEXTAREA)$/.test(event.target?.tagName || "")) event.preventDefault(); });
}

// ------------------------------------------------------------------ Fights, by finger

// A finger hides what it's pointing at and can't hover. So the first tap on the ground shows
// where you'd go, or what a spell would catch, and a second tap on the same square does it.
{
  const base = combatPointerDown;
  combatPointerDown = function combatTap(event) {
    const c = combatState;
    if (!c || !phone.finger || event.button === 2 || c.turn === "intro" || !playersTurn() || c.busy) return base(event);
    const at = combatTileFromEvent(event);
    const { mode } = c;
    const spell = mode?.kind === "spell" || mode?.kind === "sustain" ? modeSpell(mode) : null;
    const area = spell ? !["creature", "creatures"].includes(spell.target) : mode?.kind === "ability" && mode.tactic.target !== "foe";
    if (!area && (spell || foeAtWorld(at.wx, at.wy))) {
      phone.aim = "";
      return base(event);
    }
    const aim = `${at.tx},${at.ty},${mode?.kind || ""},${mode?.id || ""},${c.round}`;
    if (aim === phone.aim) {
      phone.aim = "";
      hideCombatTip();
      return base(event);
    }
    phone.aim = aim;
    combatPointerMove(event);
    if (combatUi.tip.classList.contains("hidden")) {
      phone.aim = "";
      return base(event);
    }
    combatUi.tip.insertAdjacentHTML("beforeend", "<br><b>Tap again to do it</b>");
    const box = combatUi.tip.getBoundingClientRect();
    const x = clamp(event.clientX - box.width / 2, 8, window.innerWidth - box.width - 8);
    const above = event.clientY - box.height - 34;
    combatUi.tip.style.transform = `translate(${x}px, ${above > fightHudSpace().top ? above : event.clientY + 34}px)`;
    return true;
  };
}

// What the fight's own panels cover.
{
  const base = fightHudSpace;
  const target = document.getElementById("combatTarget");
  fightHudSpace = function fightHudSpaceOnPhone() {
    if (!phone.on) return base();
    return { top: phone.wide ? 58 : 58 + (phone.card || 0), bottom: fightPanelSize.panel + 6 };
  };
  new ResizeObserver(() => {
    if (target.classList.contains("open")) return;
    phone.card = target.offsetHeight ? target.offsetHeight + 6 : 0;
    document.documentElement.style.setProperty("--fight-top", `${(phone.wide ? 58 : 58 + phone.card) + 4}px`);
  }).observe(target);
  target.addEventListener("click", () => { if (phone.on) target.classList.toggle("open"); });

  const baseOpen = openFightCamera;
  openFightCamera = function openFightCameraOnPhone(fight) {
    baseOpen(fight);
    // Squares big enough to hit with a finger.
    if (phone.touch) targetZoom = clamp(Math.max(targetZoom, 38 / TILE), minZoom(), maxZoom());
    if (phone.on) {
      combatUi.logPanel.classList.add("collapsed");
      target.classList.remove("open");
    }
    if (phone.menu) togglePhoneMenu(false);
    toggleLog(false);
    releaseStick();
  };
}

const aimBar = document.createElement("div");
aimBar.id = "aimBar";
aimBar.className = "hidden";
aimBar.innerHTML = `<button type="button" data-aim="cancel">Cancel</button><button type="button" class="go" data-aim="go">Cast now</button>`;
aimBar.addEventListener("click", (event) => {
  const act = event.target.closest("button")?.dataset.aim;
  if (act) pressKey(act === "go" ? "Enter" : "Escape");
});
document.body.append(aimBar);

{
  const MOST = 10;
  let all = false;
  let turn = null;
  const base = renderActionButtons;
  renderActionButtons = function renderActionButtonsForPhone() {
    base();
    const c = combatState;
    const mine = playersTurn() && !c.busy;
    combatUi.target.classList.toggle("aim-ranged", player.stance === "ranged" || c.mode?.kind === "ranged");
    if (!mine) hideCombatTip();
    const aiming = phone.touch && mine && !!c.mode;
    aimBar.classList.toggle("hidden", !aiming);
    aimBar.lastChild.style.display = aiming && c.mode.picks?.length ? "" : "none";
    const { actions } = combatUi;
    actions.classList.remove("trimmed");
    if (!phone.on && !phone.touch) return;
    // A greyed-out button says why, since there's nothing to hover with.
    [...actions.children].forEach((button, index) => {
      const entry = c.actionList[index];
      if (!mine || !entry?.blocked) return;
      button.disabled = false;
      button.classList.add("off");
      button.addEventListener("click", (event) => {
        event.stopImmediatePropagation();
        combatUi.status.textContent = `${entry.label}: ${entry.blocked}`;
      }, true);
    });
    if (!phone.on || actions.children.length <= MOST) return;
    if (turn !== c.round) {
      turn = c.round;
      all = false;
    }
    [...actions.children].forEach((button, index) => button.classList.toggle("extra", index >= MOST - 1));
    const more = document.createElement("button");
    more.type = "button";
    more.className = "combat-action cost-free";
    more.innerHTML = `<span class="ico">⋯</span><span class="lbl">${all ? "Fewer" : "More"}</span>`;
    more.addEventListener("click", () => {
      all = !all;
      renderActionButtons();
    });
    actions.append(more);
    actions.classList.toggle("trimmed", !all);
  };
  const baseEnd = updateHud;
  updateHud = function updateHudAndAim() {
    baseEnd();
    if (!combatState) aimBar.classList.add("hidden");
  };
}

// ------------------------------------------------------------------ Odds and ends

{
  // The controls, in the words that fit.
  const swap = () => {
    const list = document.getElementById("helpList");
    if (!phone.touch) return;
    list.innerHTML = [
      ["Thumb-stick", "Move. Hold it to run"],
      ["Tap", "Walk there, or walk up and use it. Keep holding to steer"],
      ["Gold button", "Talk, open, read or enter what's beside you"],
      ["Two fingers", "Zoom in and out, on the ground and on the map"],
      ["Press and hold", "Find out what a button or item does"],
      ["Name and health", "Tap to see your stats, quests and waypoint"],
      ["Town name", "Tap to see who and what is here"],
      ["Reply colors", "Green friendly, red hostile, purple sly, blue curious, gold about money"],
      ["Menu", "Map, journal, spells, crafting, rest, party, sneaking"],
      ["Swipe up or down", "Turn the page in a long menu"],
      ["In a fight", "Tap a foe to attack. Tap a square to see the way, and again to go"],
      ["Aiming a spell", "Tap to see what it would catch, and again to cast it"],
      ["Looking around a fight", "Drag the ground. Tap a portrait at the top to find them"],
    ].map(([key, text]) => `<dt>${key}</dt><dd>${text}</dd>`).join("");
  };
  swap();

  // iPhones only start sound from a finished tap.
  const wake = () => lootTone(40, 0.02, 0.0002, "sine");
  window.addEventListener("touchend", wake, { once: true, passive: true });

  // What's said in passing speaks of fingers, not keys.
  const words = (list) => {
    if (!phone.touch) return;
    for (const { target } of list) {
      const walk = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
      for (let node = walk.nextNode(); node; node = walk.nextNode()) {
        const now = fingerWords(node.data);
        if (now !== node.data) node.data = now;
      }
    }
  };
  const seen = new MutationObserver(words);
  for (const node of [ui.prompt, combatUi.status, combatUi.tip, document.getElementById("mapStatus"), document.getElementById("kitBody")]) if (node) seen.observe(node, { childList: true });

  siteButtons();
  window.addEventListener("load", () => setTimeout(siteButtons, 300));
  window.addEventListener("resize", siteButtons);
}
