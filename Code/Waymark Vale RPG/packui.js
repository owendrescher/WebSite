"use strict";
// The inventory: the hero in the middle with a slot for everything they wear, and a pack
// with room for only so much, by number and by weight.

const packView = { selected: null, slot: null, filter: "all", sort: "kind", facing: "down", tiles: new Map() };

const DOLL_LEFT = ["head", "neck", "cloak", "armor", "hands"];
const DOLL_RIGHT = ["ring1", "ring2", "trinket", "belt", "feet"];
const DOLL_BELOW = ["weapon", "shield", "ranged", "pack"];
const HIDEABLE = ["head", "neck", "cloak", "armor", "hands", "belt", "feet", "pack", "ranged", "trinket"];

const PACK_FILTERS = [
  ["all", "All", () => true],
  ["arms", "Arms", (item) => ["weapon", "ammo"].includes(item.type)],
  ["armor", "Armor", (item) => ["armor", "shield"].includes(item.type)],
  ["worn", "Worn", (item) => ["wondrous", "trinket", "pack"].includes(item.type)],
  ["use", "Use", (item) => item.type === "consumable" || itemCatalog[item.id]?.usable],
  ["make", "Materials", (item) => ["material", "tool", "ore", "hide", "reagent", "gem", "scrap"].includes(itemCategory(item))],
  ["loot", "Loot", (item) => item.type === "loot"],
];
const PACK_SORTS = [["kind", "Kind"], ["rarity", "Rarity"], ["value", "Value"], ["weight", "Weight"], ["name", "Name"]];

// Faint outlines for empty slots, so an empty one still says what it's for.
const SLOT_HINTS = {
  head: "iron_helm", neck: "amulet_health", cloak: "winter_mantle", armor: "breastplate", hands: "gloves_thievery", belt: "belt_giant", feet: "travel_boots",
  weapon: "longsword", shield: "wooden_shield", ranged: "shortbow", ring1: "ring_protection", ring2: "ring_protection", trinket: "wand_missiles", pack: "backpack",
};

function gearEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function gearButton(text, run, className = "", title = "") {
  const button = gearEl("button", className, text);
  button.type = "button";
  if (title) button.title = title;
  button.addEventListener("click", run);
  return button;
}

function itemTile(item, { count = 1, label = "", onClick, onDouble } = {}) {
  const tile = gearEl("button", "gear-tile");
  tile.type = "button";
  if (item) {
    const rarity = itemRarity(item);
    tile.classList.add("filled", `rarity-${rarity}`);
    tile.style.setProperty("--rarity", RARITY[rarity].color);
    tile.innerHTML = itemIconSvg(item);
    const many = item.qty ?? (count > 1 ? count : 0);
    if (many) tile.append(gearEl("span", "tile-count", String(many)));
    if (item.maxCharges) tile.append(gearEl("span", "tile-charges", `${item.charges}/${item.maxCharges}`));
    if (item.attune) tile.append(gearEl("span", `tile-bond${isAttuned(item) ? " awake" : ""}`));
    if ((item.type === "weapon" && !weaponIsProficient(item)) || !armorIsProficient(item)) tile.classList.add("untrained");
    tile.title = `${item.name}\n${gearTraits(item).map((line) => line.replace(/^!/, "")).join("\n")}`;
    tile.setAttribute("aria-label", `${label ? `${label}: ` : ""}${item.name}${many ? `, ${many}` : ""}`);
    tile.draggable = true;
    tile.addEventListener("dragstart", (event) => {
      event.dataTransfer.setData("text/plain", item.uid);
      event.dataTransfer.effectAllowed = "move";
      ui.kitPanel.dataset.dragging = slotsFor(item).join(" ");
      for (const el of ui.kitPanel.querySelectorAll("[data-slot]")) el.classList.toggle("can-take", slotsFor(item).includes(el.dataset.slot));
    });
    tile.addEventListener("dragend", () => {
      for (const el of ui.kitPanel.querySelectorAll(".can-take")) el.classList.remove("can-take");
    });
    if (onDouble) tile.addEventListener("dblclick", onDouble);
  }
  if (onClick) tile.addEventListener("click", onClick);
  return tile;
}

function takesDrop(el, run) {
  el.addEventListener("dragover", (event) => event.preventDefault());
  el.addEventListener("drop", (event) => {
    event.preventDefault();
    event.stopPropagation();
    const item = inventoryItemByUid(event.dataTransfer.getData("text/plain"));
    if (item) run(item);
  });
}

function selectGear(uid, slot = null) {
  packView.selected = uid;
  packView.slot = slot;
  renderKitPanel();
}

// ------------------------------------------------------------------ The hero, dressed

function slotTile(slot) {
  const item = getEquippedItem(slot);
  const box = gearEl("div", "doll-slot");
  box.dataset.slot = slot;
  const tile = itemTile(item, { label: SLOT_LABELS[slot], onClick: () => selectGear(item?.uid || null, slot), onDouble: () => unequipSlot(slot) });
  if (packView.slot === slot) tile.classList.add("selected");
  if (!item) {
    const held = slot === "shield" && getEquippedItem("weapon")?.twoHanded ? getEquippedItem("weapon") : null;
    const hint = gearEl("img", "slot-hint");
    hint.src = itemIconUrl(held || itemCatalog[SLOT_HINTS[slot]]);
    hint.alt = "";
    tile.append(hint);
    if (held) tile.classList.add("both-hands");
    tile.title = held ? `${held.name} needs both hands` : `${SLOT_LABELS[slot]}: empty. Click to see what fits.`;
    tile.setAttribute("aria-label", tile.title);
  }
  takesDrop(box, (dropped) => {
    if (slotsFor(dropped).includes(slot)) equipInventoryItem(dropped.uid, slot);
    else kitSay(`${dropped.name} doesn't go there.`);
  });
  box.append(tile, gearEl("small", "", SLOT_LABELS[slot]));
  return box;
}

function drawDoll(canvasEl) {
  const scale = pixelScale();
  const w = 170;
  const h = 230;
  canvasEl.width = w * scale;
  canvasEl.height = h * scale;
  const g = canvasEl.getContext("2d");
  withContext(g, () => {
    ctx.scale(scale, scale);
    const look = lookFromPlayer();
    const fit = Math.min(3.4, 172 / (personHeight(look) + 8));
    fillEllipse(w / 2, h - 23, 42, 9, "rgba(0,0,0,0.4)");
    ctx.translate(w / 2, h - 24);
    ctx.scale(fit, fit);
    drawHeroFigure(0, 0, packView.facing, 0, { look, still: true });
  });
}

function dollSection() {
  const section = gearEl("section", "kit-doll");
  const column = (slots, name) => {
    const el = gearEl("div", `doll-column ${name}`);
    for (const slot of slots) el.append(slotTile(slot));
    return el;
  };
  const stage = gearEl("div", "doll-stage");
  const figure = gearEl("canvas", "doll-figure");
  figure.setAttribute("role", "img");
  figure.setAttribute("aria-label", `${player.name}, dressed`);
  const order = ["down", "right", "up", "left"];
  const turn = (step) => {
    packView.facing = order[(order.indexOf(packView.facing) + step + 4) % 4];
    drawDoll(figure);
  };
  const controls = gearEl("div", "doll-turn");
  controls.append(gearButton("⟲", () => turn(-1), "", "Turn left"), gearButton("⟳", () => turn(1), "", "Turn right"));
  const vitals = gearEl("div", "doll-vitals");
  for (const [label, value] of [["AC", player.ac], ["Speed", `${player.speed} ft`], ["Attuned", `${player.gear.attuned.length}/${ATTUNE_LIMIT}`]]) {
    const cell = gearEl("span", "", label);
    cell.append(gearEl("b", "", String(value)));
    vitals.append(cell);
  }
  stage.append(figure, controls, vitals);
  const sets = gearEl("div", "doll-sets");
  sets.append(gearEl("span", "", "Weapon set"));
  for (const index of [0, 1]) {
    const button = gearButton(String(index + 1), () => {
      if (player.gear.set !== index) swapWeaponSet();
    }, player.gear.set === index ? "active" : "", "Two sets of weapons to swap between");
    button.setAttribute("aria-pressed", String(player.gear.set === index));
    sets.append(button);
  }
  section.append(column(DOLL_LEFT, "left"), stage, column(DOLL_RIGHT, "right"), column(DOLL_BELOW, "below"), sets);
  drawDoll(figure);
  return section;
}

// ------------------------------------------------------------------ Weight, belt and pack

function loadSection() {
  const load = loadState();
  const section = gearEl("section", `kit-load load-${load.id}`);
  const head = gearEl("div", "load-head");
  head.append(gearEl("strong", "", load.name), gearEl("span", "", `${load.weight.toFixed(1)} / ${load.cap} lb`));
  const bar = gearEl("div", "load-bar");
  const fill = gearEl("i");
  fill.style.width = `${Math.min(100, (load.weight / load.cap) * 100)}%`;
  bar.append(fill);
  for (const [index, at] of load.at.slice(0, 2).entries()) {
    const mark = gearEl("em", "", String(Math.round(at)));
    mark.style.left = `${((index + 1) / 3) * 100}%`;
    mark.title = ["Past this you're encumbered: −10 ft speed", "Past this you're heavily encumbered: −20 ft speed, and disadvantage"][index];
    bar.append(mark);
  }
  const pack = getEquippedItem("pack");
  const coins = coinWeight();
  const notes = [load.text];
  if (pack?.holds) notes.push(`${pack.name}: ${Math.min(pack.holds, stowedWeight()).toFixed(0)} of ${pack.holds} lb weigh nothing.`);
  if (coins >= 1) notes.push(`Your ${player.gold} gold${player.gold > 100 ? ", mostly in platinum," : ""} weighs ${coins.toFixed(1)} lb.`);
  section.append(head, bar, gearEl("p", "", notes.join(" ")));
  return section;
}

function beltSection() {
  const section = gearEl("section", "kit-belt");
  section.append(gearEl("span", "kit-label", "Belt"));
  const row = gearEl("div", "belt-row");
  const { belt } = player.gear;
  for (let i = 0; i < beltSize(); i += 1) {
    const id = belt[i];
    const item = id ? player.inventory.find((held) => held.id === id) || null : null;
    const count = id ? countInventoryItems(id) : 0;
    const box = gearEl("div", "belt-slot");
    const tile = itemTile(item, { count, label: `Belt ${i + 1}`, onClick: () => (item ? selectGear(item.uid) : null), onDouble: () => useBeltSlot(i) });
    if (!item) tile.title = "Drag a potion, flask or scroll here";
    if (i < 4) tile.append(gearEl("kbd", "", String(i + 6)));
    takesDrop(box, (dropped) => {
      if (!isBeltItem(dropped)) return kitSay("Only things you drink, throw or read go on your belt.");
      const was = belt.indexOf(dropped.id);
      if (was >= 0) belt[was] = belt[i] || null;
      belt[i] = dropped.id;
      renderKitPanel();
      return undefined;
    });
    box.append(tile);
    row.append(box);
  }
  section.append(row);
  return section;
}

const KIND_ORDER = ["weapon", "ammo", "armor", "shield", "wondrous", "trinket", "pack", "potion", "food", "gem", "valuable", "relic", "writing", "reagent", "hide", "trophy", "ore", "scrap"];

function sortedStacks() {
  const rank = (item) => {
    const index = KIND_ORDER.indexOf(itemCategory(item));
    return index < 0 ? KIND_ORDER.length : index;
  };
  const rarities = Object.keys(RARITY);
  const by = {
    kind: (a, b) => rank(a.item) - rank(b.item) || (b.item.value || 0) - (a.item.value || 0),
    rarity: (a, b) => rarities.indexOf(itemRarity(b.item)) - rarities.indexOf(itemRarity(a.item)) || rank(a.item) - rank(b.item),
    value: (a, b) => (b.item.value || 0) - (a.item.value || 0),
    weight: (a, b) => itemWeight(b.item) * b.items.length - itemWeight(a.item) * a.items.length,
    name: () => 0,
  }[packView.sort];
  return stowedStacks().sort((a, b) => by(a, b) || a.item.name.localeCompare(b.item.name));
}

function packSection() {
  const section = gearEl("section", "kit-pack");
  const slots = packSlots();
  const all = sortedStacks();
  const head = gearEl("div", "pack-head");
  head.append(gearEl("span", "kit-label", getEquippedItem("pack")?.name || "Pockets"), gearEl("strong", all.length > slots ? "over" : "", `${all.length} / ${slots} slots`));
  const sort = gearEl("select");
  sort.setAttribute("aria-label", "Sort by");
  for (const [id, label] of PACK_SORTS) {
    const option = gearEl("option", "", label);
    option.value = id;
    sort.append(option);
  }
  sort.value = packView.sort;
  sort.addEventListener("change", () => {
    packView.sort = sort.value;
    renderKitPanel();
  });
  head.append(sort);
  const tabs = gearEl("div", "pack-tabs");
  const fits = packView.slot && !getEquippedItem(packView.slot) ? packView.slot : null;
  for (const [id, label] of PACK_FILTERS) {
    const on = !fits && packView.filter === id;
    const tab = gearButton(label, () => {
      packView.filter = id;
      packView.slot = null;
      renderKitPanel();
    }, on ? "active" : "");
    tab.setAttribute("aria-pressed", String(on));
    tabs.append(tab);
  }
  const test = PACK_FILTERS.find(([id]) => id === packView.filter)[2];
  const shown = all.filter(({ item }) => (fits ? slotsFor(item).includes(fits) : test(item)));
  const grid = gearEl("div", "pack-grid");
  grid.id = "packGrid";
  for (const { item, items } of shown) {
    const tile = itemTile(item, { count: items.length, onClick: () => selectGear(item.uid), onDouble: () => (item.slot ? equipInventoryItem(item.uid) : item.type === "consumable" || itemCatalog[item.id]?.usable ? useGearFromPanel(item) : null) });
    if (packView.selected && items.some((held) => held.uid === packView.selected)) tile.classList.add("selected");
    const verdict = item.slot ? compareWithEquipped(item) : null;
    if (verdict?.gain > 0) tile.append(gearEl("span", "tile-better", "▲"));
    grid.append(tile);
  }
  if (fits || packView.filter !== "all") {
    if (!shown.length) grid.append(gearEl("p", "pack-empty", fits ? `Nothing in your pack goes in the ${SLOT_LABELS[fits]} slot.` : "Nothing of that kind."));
  } else for (let i = all.length; i < slots; i += 1) grid.append(gearEl("div", "gear-tile empty"));
  takesDrop(grid, (dropped) => {
    const slot = Object.keys(player.equipment).find((name) => player.equipment[name] === dropped.uid);
    if (slot) unequipSlot(slot);
  });
  section.append(head, tabs, grid);
  return section;
}

// ------------------------------------------------------------------ What you're looking at

function useGearFromPanel(item) {
  if (item.zap && !combatState) kitSay(`${item.name} is for a fight. Keep it on your belt.`);
  else useInventoryItem(item.uid);
  if (inventoryVisible) renderKitPanel();
}

function dropGear(item, all) {
  const gone = all ? player.inventory.filter((held) => !itemIsEquipped(held) && stackKey(held) === stackKey(item)) : [item];
  for (const held of gone) removeInventoryItem(held.uid);
  packView.selected = all ? null : player.inventory.find((held) => !itemIsEquipped(held) && stackKey(held) === stackKey(item))?.uid || null;
  syncPlayerDerived();
  updateHud();
  kitSay(`Dropped ${item.name}${gone.length > 1 ? ` ×${gone.length}` : ""}.`);
}

function detailSection() {
  const section = gearEl("section", "kit-detail");
  const item = packView.selected ? inventoryItemByUid(packView.selected) : null;
  if (!item) {
    packView.selected = null;
    section.append(gearEl("p", "detail-none", packView.slot ? `${SLOT_LABELS[packView.slot]}: pick something that fits, or drag it here.` : "Pick something to see what it does. Double-click to equip or use it, or drag it to a slot."));
    return section;
  }
  const rarity = itemRarity(item);
  section.style.setProperty("--rarity", RARITY[rarity].color);
  const worn = Object.keys(player.equipment).find((slot) => player.equipment[slot] === item.uid) || null;
  const head = gearEl("div", "detail-head");
  head.innerHTML = itemIconSvg(item);
  const name = gearEl("div");
  name.append(gearEl("h3", "", item.name), gearEl("small", "", [RARITY[rarity].label, CATEGORY_LABELS[itemCategory(item)] || item.type, item.attune ? (isAttuned(item) ? "attuned" : "needs attunement") : "", worn ? `worn: ${SLOT_LABELS[worn]}` : ""].filter(Boolean).join(" · ")));
  head.append(name, gearEl("span", "detail-weight", `${Number(itemWeight(item).toFixed(2))} lb · ${item.value || 0} g`));
  const list = gearEl("ul", "detail-traits");
  for (const line of gearTraits(item)) list.append(gearEl("li", line.startsWith("!") ? "bad" : "", line.replace(/^!/, "")));
  const verdict = item.slot && !worn ? compareWithEquipped(item) : null;
  if (verdict) list.prepend(gearEl("li", `gear-verdict ${verdict.gain > 0 ? "better" : verdict.gain < 0 ? "worse" : "same"}`, `${verdict.text} against what you're using`));
  const actions = gearEl("div", "detail-actions");
  if (item.slot) {
    const fits = slotsFor(item);
    if (worn) actions.append(gearButton("Stow", () => unequipSlot(worn), "primary"));
    for (const slot of fits) if (slot !== worn) actions.append(gearButton(fits.length > 1 ? `Equip: ${SLOT_LABELS[slot]}` : "Equip", () => equipInventoryItem(item.uid, slot), worn ? "" : "primary"));
  }
  if (item.attune) {
    if (isAttuned(item)) actions.append(gearButton("End bond", () => endAttunement(item.uid), "", "Frees one of your three attunements"));
    else actions.append(gearButton("Attune (short rest)", () => attuneByResting(item.uid), "", "An hour spent with it. You can be attuned to three things"));
  }
  if (itemCatalog[item.id]?.usable) actions.append(gearButton(item.id === "waterskin" ? "Drink" : "Sharpen", () => useGearFromPanel(item), "primary"));
  if (item.type === "consumable") {
    if (!item.zap) actions.append(gearButton(item.xp ? "Read" : item.cat === "food" ? "Eat" : "Drink", () => useGearFromPanel(item), "primary"));
    if (!player.gear.belt.slice(0, beltSize()).includes(item.id)) {
      actions.append(gearButton("To belt", () => {
        const open = player.gear.belt.findIndex((id, index) => index < beltSize() && (!id || !countInventoryItems(id)));
        player.gear.belt[open < 0 ? 0 : open] = item.id;
        renderKitPanel();
      }));
    }
  }
  if (item.ammoFor) {
    const using = player.gear.ammo[item.ammoFor] === item.id;
    actions.append(gearButton(using ? "Nocked first" : "Use these first", () => {
      player.gear.ammo[item.ammoFor] = using ? null : item.id;
      renderKitPanel();
    }, using ? "active" : "primary"));
  }
  if (worn && HIDEABLE.includes(worn)) {
    actions.append(gearButton(player.gear.hide[worn] ? "Show on hero" : "Hide on hero", () => {
      player.gear.hide[worn] = !player.gear.hide[worn];
      renderKitPanel();
    }, "", "Only changes how you look"));
  }
  if (!worn) {
    actions.append(gearButton("Drop", () => dropGear(item, false), "danger"));
    const same = player.inventory.filter((held) => !itemIsEquipped(held) && stackKey(held) === stackKey(item)).length;
    if (same > 1) actions.append(gearButton(`Drop all ${same}`, () => dropGear(item, true), "danger"));
  }
  section.append(head, gearEl("p", "detail-summary", item.summary || ""), list, actions);
  return section;
}

renderKitPanel = function renderPackPanel() {
  const body = document.getElementById("kitBody");
  if (!body || !player.gear) return;
  const scroll = document.getElementById("packGrid")?.scrollTop || 0;
  const top = ui.kitPanel.scrollTop;
  const left = gearEl("div", "kit-left");
  left.append(dollSection(), beltSection());
  const right = gearEl("div", "kit-right");
  right.append(loadSection(), packSection(), detailSection());
  const note = gearEl("p", "kit-note", kitNote);
  note.setAttribute("role", "status");
  body.replaceChildren(left, right, note);
  const grid = document.getElementById("packGrid");
  if (grid) grid.scrollTop = scroll;
  ui.kitPanel.scrollTop = top;
};

{
  const base = toggleInventoryPanel;
  toggleInventoryPanel = function togglePackPanel(force) {
    const opening = force === undefined ? !inventoryVisible : !!force;
    if (opening && !inventoryVisible) {
      kitNote = "";
      packView.selected = null;
      packView.slot = null;
      tidyGear();
      autoBelt();
    }
    base(force);
  };
}

// ------------------------------------------------------------------ Shops show what they're selling

renderBuyList = function renderShopShelf(npc, panel, goods) {
  const note = gearEl("p", "shop-note", `You have ${player.gold} gold, and ${Math.max(0, packSlots() - stowedStacks().length)} free slots. Carrying ${totalCarryWeight().toFixed(0)} of ${carryCapacity()} lb.`);
  panel.append(note);
  for (const entry of goods) {
    const item = entry.itemId ? itemCatalog[entry.itemId] : null;
    const card = gearEl("article", "service-card sell-card");
    const price = priceFor(npc, entry);
    const info = gearEl("div", "sell-info");
    if (item) {
      card.style.setProperty("--rarity", RARITY[itemRarity(item)].color);
      info.innerHTML = itemIconSvg(item);
    }
    const words = gearEl("div");
    words.append(gearEl("h3", "", `${entry.name}${item?.bundle ? ` (${item.bundle})` : ""} · ${price}g`), gearEl("p", "", entry.text));
    if (item) words.append(gearEl("p", "shop-traits", itemMetaText(item).replaceAll(" | ", " · ")));
    info.append(words);
    const buy = gearButton("Buy", () => {
      const before = player.gold;
      buyNpcItem(npc, entry);
      if (player.gold < before) {
        coinSound(2);
        renderNpcServicePanel(npc, "buy");
      }
    });
    if (price > player.gold) buy.classList.add("cant-afford");
    card.append(info, buy);
    panel.append(card);
  }
};
