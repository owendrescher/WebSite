"use strict";
// The compass: a click turns the whole view a quarter turn, a right click turns it back.

{
  const compass = document.createElement("button");
  compass.id = "compass";
  compass.type = "button";
  compass.className = "hud compass";
  compass.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" class="rim"/><g class="rose">
    <path d="M32 9l5 23H27z" class="north"/><path d="M32 55l-5-23h10z" class="south"/><path d="M9 32l23-4v8zM55 32l-23 4v-8z" class="cross"/>
    <text x="32" y="8.5">N</text><text x="56.5" y="34.5">E</text><text x="32" y="60.5">S</text><text x="7.5" y="34.5">W</text></g><circle cx="32" cy="32" r="3" class="pin"/></svg>`;
  document.body.append(compass);
  const rose = compass.querySelector(".rose");
  const letters = [...compass.querySelectorAll("text")];
  let angle = 0;
  const show = () => {
    rose.style.transform = `rotate(${angle}deg)`;
    for (const text of letters) text.style.transform = `rotate(${-angle}deg)`;
    const facing = ["north", "west", "south", "east"][viewTurn];
    compass.title = `Looking ${facing}. Click to turn the view, right-click to turn it back.`;
    compass.setAttribute("aria-label", `Turn the view. Looking ${facing}`);
  };

  const turnView = (by) => {
    if (gameMode !== "world") {
      showPrompt("You can turn the view once you're outside.");
      return;
    }
    viewTurn = (viewTurn + by + 4) % 4;
    angle += by * 90;
    lastTurnAt = performance.now();
    try {
      localStorage.setItem("waymark-vale.turn", viewTurn);
    } catch {
      // It'll start facing north next time.
    }
    show();
    if (combatState) shiftFightCamera(combatState);
    if (!prefersReducedMotion) canvas.animate([{ transform: `rotate(${-by * 16}deg) scale(1.3)`, opacity: 0.45 }, { transform: "none", opacity: 1 }], { duration: 340, easing: "cubic-bezier(.2,.8,.3,1)" });
  };
  window.turnView = turnView;

  compass.addEventListener("click", () => {
    turnView(1);
    compass.blur();
  });
  compass.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    turnView(-1);
  });
  const saved = Number(localStorage.getItem("waymark-vale.turn")) || 0;
  viewTurn = clamp(Math.round(saved), 0, 3);
  angle = viewTurn * 90;
  show();
}

// In a narrow window, what sits under the character panel moves down as it grows.
{
  const panel = document.querySelector(".character-panel");
  if (panel && window.ResizeObserver) new ResizeObserver(() => {
    document.documentElement.style.setProperty("--hud-bottom", `${Math.min(300, Math.round(panel.getBoundingClientRect().bottom))}px`);
  }).observe(panel);
}
