"use strict";
// Keeps the game quick: towns ahead are worked out before you reach them, sound is ready before
// it's wanted, and the world behind an open menu is drawn less often.

// ------------------------------------------------------------------ Behind a menu

// With a menu open and nobody moving, the world behind it needs fewer pictures a second.
function worldIsBackground() {
  if (combatState || player.moving || minigame || document.body.classList.contains("closeup")) return false;
  return characterUiOpen || bench.open || !!lootState || inventoryVisible;
}

{
  const paint = render;
  const held = { at: 0, delta: 0 };
  render = function renderWhenSeen(now, delta = 0) {
    held.delta += delta;
    if (worldIsBackground() && now - held.at < (characterUiOpen ? 60 : 30) && now >= held.at) return;
    const passed = Math.min(0.12, held.delta);
    held.at = now;
    held.delta = 0;
    paint(now, passed);
  };
}

// ------------------------------------------------------------------ Towns ahead

{
  const ahead = { spot: "", wanted: [], steps: null, seed: null };
  const lookAhead = () => {
    const spot = `${worldSeed}:${Math.round(player.x / CHUNK_SIZE / 2)},${Math.round(player.y / CHUNK_SIZE / 2)}`;
    if (spot === ahead.spot) return;
    ahead.spot = spot;
    const away = (town) => Math.hypot(town.x - player.x, town.y - player.y) - town.radius * TILE;
    // Farthest first, because work is taken from the end of the list.
    ahead.wanted = getWorldNet().list.map((town) => ({ town, away: away(town) })).sort((a, b) => a.away - b.away).slice(0, 6).reverse().map(({ town }) => town);
  };
  const pump = pumpChunkQueue;
  pumpChunkQueue = function pumpChunkQueueAndTowns(budgetMs) {
    pump(budgetMs);
    if (chunkQueue.length || combatState || groundCrew.job) return;
    if (ahead.seed !== worldSeed) {
      ahead.seed = worldSeed;
      ahead.steps = null;
    }
    lookAhead();
    const until = performance.now() + 2;
    try {
      while (performance.now() < until) {
        if (!ahead.steps) {
          const town = ahead.wanted.pop();
          if (!town) return;
          if (worldMemo.models.has(town.id)) continue;
          ahead.steps = settlementSteps(town);
        }
        if (ahead.steps.next().done) ahead.steps = null;
      }
    } catch (error) {
      ahead.steps = null;
      console.error("Couldn't work out a town ahead of time", error);
    }
  };
}

// ------------------------------------------------------------------ Sound

// Waking the speakers takes a moment. Do it on the first press, not in the middle of the first fight.
{
  const wake = () => {
    window.removeEventListener("pointerdown", wake, true);
    window.removeEventListener("keydown", wake, true);
    setTimeout(() => lootTone(40, 0.02, 0.0002, "sine"), 0);
  };
  window.addEventListener("pointerdown", wake, true);
  window.addEventListener("keydown", wake, true);
}
