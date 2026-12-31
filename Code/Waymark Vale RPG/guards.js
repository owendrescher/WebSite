"use strict";
// Keeps one mistake from ending the game. A turn that goes wrong is skipped, a turn that
// gets stuck is moved along, and errors nobody caught are noted instead of left to pile up.

// ------------------------------------------------------------------ Turns

async function takeTurnSafely(fight, fighter) {
  const turn = fighter.hero ? heroTurn(fight) : fighter.ally ? allyTurn(fight, fighter) : foeTurn(fight, fighter);
  let release = null;
  const stuck = new Promise((resolve) => {
    release = () => resolve("stuck");
  });
  fight.unstick = release;
  try {
    const how = await Promise.race([turn, stuck]);
    if (how === "stuck") {
      turn.catch((error) => console.error("A turn that had been given up on", error));
      if (fightLive(fight)) appendCombatLog(`${fighter.hero ? "You lose" : `${fighter.ent.kind} loses`} the moment.`);
    } else fight.faults = 0;
  } catch (error) {
    console.error("Turn error", error);
    fight.faults = (fight.faults || 0) + 1;
    // Again and again: something's wrong with the fight itself.
    if (fight.faults > fight.order.length + 2) throw error;
    if (!fightLive(fight)) return;
    closeReaction(null);
    closeEffectCard();
    clearTray();
    fight.busy = false;
    fight.mode = null;
    fight.endTurn = null;
    appendCombatLog(`${fighter.hero ? "You hesitate" : `${fighter.ent.kind} hesitates`}, and the moment passes.`);
    await combatWait(0.4);
  } finally {
    if (fight.unstick === release) fight.unstick = null;
    fight.actor = null;
  }
}

// Nothing moving, nobody being asked anything, and still not your go: after a while,
// give the turn up. Real time, so a paused or hidden game never trips it.
const watchdog = { quiet: 0, log: "" };
setInterval(() => {
  const fight = combatState;
  const waiting = !fight || fight.resolved || fight.turn === "intro" || document.hidden || worldMapOpen || characterUiOpen
    || combatAnims.length || reactionResolve || effectCard.resolve || tray.job || (fight.turn === "player" && !fight.busy) || fight.dying;
  watchdog.quiet = waiting ? 0 : watchdog.quiet + 1;
  if (watchdog.quiet < 8) return;
  watchdog.quiet = 0;
  console.error("A turn stopped moving, so it was passed over", fight.turn, fight.active?.ent?.kind || "hero");
  if (fight.turn === "player") {
    fight.busy = false;
    fight.mode = null;
    updateCombatPanel();
  } else fight.unstick?.();
}, 1000);

// ------------------------------------------------------------------ Everything else

const strayFaults = new Set();
function noteStray(error, where) {
  const message = String(error?.message || error);
  if (strayFaults.has(message)) return;
  strayFaults.add(message);
  console.error(`Uncaught ${where}`, error);
}
window.addEventListener("unhandledrejection", (event) => {
  event.preventDefault();
  noteStray(event.reason, "in the background");
});
window.addEventListener("error", (event) => {
  if (event.error) noteStray(event.error, "error");
});
