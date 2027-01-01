"use strict";
// Drinking what you're carrying, without going through your pack for it. The Potions button
// opens a small shelf of everything drinkable; one click drinks one. H drinks the best cure.

const potionShelf = document.createElement("section");
potionShelf.id = "potionShelf";
potionShelf.className = "hud potion-shelf hidden";
potionShelf.setAttribute("aria-label", "Potions");
document.body.append(potionShelf);

const potionButton = document.createElement("button");
potionButton.type = "button";
potionButton.id = "worldPotionButton";
potionButton.title = "Potions (P). H drinks the best cure at once";
potionButton.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6M10 3v6l-4.500 7.500A3 3 0 0 0 8 21h8a3 3 0 0 0 2.500-4.500L14 9V3M7.500 14h9"/></svg><span>Potions</span><kbd>P</kbd><i class="potion-count"></i>`;
document.querySelector(".action-bar").append(potionButton);

const cureStrength = ({ heal: [count, sides, flat] }) => (count * (sides + 1)) / 2 + (flat || 0);
const isDraught = (item) => item.type === "consumable" && item.cat !== "food" && !item.zap && !!(item.heal || item.buff);

// One row for each kind, cures first and the weakest of those first.
function draughts() {
  const kinds = new Map();
  for (const item of player.inventory) {
    if (!isDraught(item)) continue;
    const kind = kinds.get(item.id) || { item, count: 0 };
    kind.count += item.qty || 1;
    kinds.set(item.id, kind);
  }
  return [...kinds.values()].sort((a, b) => !!b.item.heal - !!a.item.heal || (a.item.heal ? cureStrength(a.item) - cureStrength(b.item) : a.item.name.localeCompare(b.item.name)));
}

function drinkOne(id) {
  const item = player.inventory.find((held) => held.id === id);
  if (!item || combatState) return;
  const before = player.hp;
  useInventoryItem(item.uid);
  if (item.heal) showPrompt(player.hp > before ? `${item.name}: +${player.hp - before} HP.` : "You're already at full health.");
  drawPotions();
}

function drawPotions() {
  const list = draughts();
  const total = list.reduce((sum, kind) => sum + kind.count, 0);
  const count = potionButton.querySelector(".potion-count");
  if (count.textContent !== String(total)) count.textContent = total;
  potionButton.classList.toggle("needed", player.hp < player.maxHp * 0.5 && list.some((kind) => kind.item.heal));
  if (potionShelf.classList.contains("hidden")) return;
  const hurt = player.hp < player.maxHp;
  const key = `${Math.ceil(player.hp)}/${player.maxHp}|${list.map((kind) => `${kind.item.id}${kind.count}`).join()}`;
  if (potionShelf.dataset.key === key) return;
  potionShelf.dataset.key = key;
  potionShelf.innerHTML = `<header><b>Potions</b><span>${Math.ceil(player.hp)}/${player.maxHp} HP</span><button type="button" class="x-close" data-shelf="close" title="Close (Esc)" aria-label="Close">&times;</button></header>${list.map(({ item, count: held }) => {
    const [dice, sides, flat] = item.heal || [];
    const what = item.heal ? `Heals ${dice}d${sides}${flat ? ` + ${flat}` : ""}` : item.buff.text;
    return `<button type="button" data-drink="${item.id}" ${item.heal && !hurt ? "disabled" : ""}>${itemIconSvg(item)}<span>${escapeHtml(item.name)}<small>${escapeHtml(what)}</small></span><b>×${held}</b></button>`;
  }).join("") || "<p>You aren't carrying any. Herbalists sell them, and you can brew your own.</p>"}`;
}

function togglePotions(open = potionShelf.classList.contains("hidden")) {
  if (open && (combatState || minigame || activeNpc || activeSite || characterUiOpen || worldMapOpen || lootState || bench.open)) return;
  potionShelf.classList.toggle("hidden", !open);
  potionButton.setAttribute("aria-expanded", String(open));
  potionShelf.dataset.key = "";
  drawPotions();
}

potionButton.addEventListener("click", () => {
  togglePotions();
  potionButton.blur();
});
potionShelf.addEventListener("click", (event) => {
  const id = event.target.closest("[data-drink]")?.dataset.drink;
  if (id) drinkOne(id);
  if (event.target.closest("[data-shelf]")) togglePotions(false);
});
document.addEventListener("pointerdown", (event) => {
  if (!potionShelf.classList.contains("hidden") && !event.target.closest("#potionShelf, #worldPotionButton")) togglePotions(false);
}, true);
window.addEventListener("keydown", (event) => {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName || "")) return;
  const key = event.key.toLowerCase();
  const open = !potionShelf.classList.contains("hidden");
  if (key === "p") togglePotions();
  else if (key === "escape" && open) {
    event.stopImmediatePropagation();
    togglePotions(false);
  }
}, true);
setInterval(() => {
  if (document.hidden) return;
  if (combatState && !potionShelf.classList.contains("hidden")) togglePotions(false);
  drawPotions();
}, 250);
