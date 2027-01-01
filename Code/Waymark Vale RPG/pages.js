"use strict";
// Long menus turn like pages instead of scrolling. A menu that fits is left alone. One that
// doesn't is cut between rows, never through one, with a bar at the bottom to turn it.

const PAGED = ".feat-list, .bench-list, .bench-detail, #npcServicePanel, #npcAsks, #encounterOptions, .creator-body, .creator-main, #kitPanel, #packGrid, .sheet-columns, .spellbook-body, .quest-panel, #questList, .loot-panel, .help-panel, .path-list, .path-detail, .form-grid, .journal-tales";
const pageBarHeight = () => (document.documentElement.classList.contains("phone") ? 46 : 40); // fingers need bigger arrows
// A sliver of a window, or a very long list in a small one, is easier to scroll.
const PAGE_LEAST = 170;
const PAGE_MOST = 8;
const pagers = new Map();

// Where the content may be cut: the edges of the smallest things worth keeping whole.
function pageBlocks(box, view, bar) {
  const from = box.getBoundingClientRect();
  const ratio = from.height / (box.offsetHeight || 1) || 1;
  const blocks = [];
  const visit = (element) => {
    for (const child of element.children) {
      if (child === bar) continue;
      const rect = child.getBoundingClientRect();
      if (!rect.height || !rect.width) continue;
      const height = rect.height / ratio;
      const top = (rect.top - from.top) / ratio - box.clientTop + box.scrollTop;
      const whole = /^(BUTTON|P|LI|CANVAS|svg|LABEL|H2|H3|H4|INPUT|SELECT)$/.test(child.tagName) || !child.children.length || (height < view * 0.3 && !/^(UL|OL|DL|SECTION)$/.test(child.tagName));
      if (whole && height < view) blocks.push({ top, bottom: top + height, head: /^H[2-4]$/.test(child.tagName) });
      else visit(child);
    }
  };
  visit(box);
  return blocks;
}

function pageStarts(blocks, view, total) {
  const starts = [0];
  for (let guard = 0; guard < 60; guard += 1) {
    const from = starts[starts.length - 1];
    if (total - from <= view + 2) break;
    let cut = from + view;
    for (let pass = 0; pass < 40; pass += 1) {
      const split = blocks.filter((block) => block.top < cut - 1 && block.bottom > cut + 1);
      if (!split.length) break;
      cut = Math.min(...split.map((block) => block.top));
    }
    // A heading goes over with what it's heading.
    const last = blocks.filter((block) => block.bottom <= cut + 1 && block.top > from + 1).sort((a, b) => b.bottom - a.bottom)[0];
    if (last?.head && cut < total) cut = last.top;
    if (cut <= from + 24) cut = from + view;
    starts.push(cut);
  }
  // Nothing but empty space on the last page: leave it off.
  const end = Math.max(0, ...blocks.map((block) => block.bottom));
  while (starts.length > 1 && starts[starts.length - 1] >= end - 2) starts.pop();
  return starts;
}

function pagerFor(box) {
  let pager = pagers.get(box);
  if (pager) return pager;
  const bar = document.createElement("nav");
  bar.className = "page-bar";
  bar.setAttribute("aria-label", "Pages");
  bar.innerHTML = `<button type="button" data-turn="-1" aria-label="Previous page">‹</button><span></span><button type="button" data-turn="1" aria-label="Next page">›</button>`;
  pager = { box, bar, starts: [0], page: 0, sign: "" };
  bar.addEventListener("click", (event) => {
    event.stopPropagation();
    const button = event.target.closest("button");
    if (!button) return;
    turnPage(pager, Number(button.dataset.turn));
    button.blur();
  });
  let turnedAt = 0;
  box.addEventListener("wheel", (event) => {
    if (!box.classList.contains("paged") || event.ctrlKey || Math.abs(event.deltaY) < 4) return;
    event.preventDefault();
    event.stopPropagation();
    const now = performance.now();
    if (now - turnedAt < 260) return;
    if (turnPage(pager, Math.sign(event.deltaY))) turnedAt = now;
  }, { passive: false });
  let touchY = null;
  box.addEventListener("touchstart", (event) => { touchY = event.touches[0].clientY; }, { passive: true });
  box.addEventListener("touchend", (event) => {
    const moved = touchY === null ? 0 : touchY - event.changedTouches[0].clientY;
    touchY = null;
    if (box.classList.contains("paged") && Math.abs(moved) > 45) turnPage(pager, Math.sign(moved));
  }, { passive: true });
  // Tabbing to something on another page, or a menu putting itself back where it was.
  box.addEventListener("scroll", () => {
    if (!box.classList.contains("paged") || Math.abs(box.scrollTop - pager.starts[pager.page]) < 2) return;
    const at = box.scrollTop + 4;
    pager.page = Math.max(0, pager.starts.findLastIndex((start) => start <= at));
    showPage(pager);
  });
  pagers.set(box, pager);
  return pager;
}

function turnPage(pager, by) {
  const to = clamp(pager.page + by, 0, pager.starts.length - 1);
  if (to === pager.page) return false;
  pager.page = to;
  showPage(pager);
  return true;
}

function showPage(pager) {
  const { box, bar, starts } = pager;
  pager.page = clamp(pager.page, 0, starts.length - 1);
  const from = starts[pager.page];
  const next = starts[pager.page + 1];
  // The bar reaches up to cover the top of whatever belongs to the next page.
  const spare = next === undefined ? 0 : Math.max(0, pager.view - (next - from));
  bar.style.setProperty("--cover", `${spare}px`);
  bar.classList.toggle("clear", next === undefined);
  bar.querySelector("span").textContent = `${pager.page + 1} of ${starts.length}`;
  bar.children[0].disabled = pager.page === 0;
  bar.children[2].disabled = pager.page === starts.length - 1;
  box.scrollTop = from;
}

function layPages(box) {
  if (!box.clientHeight || !box.isConnected) return;
  const known = pagers.get(box);
  const { bar } = known || {};
  if (bar?.isConnected) bar.remove();
  const was = box.scrollTop;
  box.classList.remove("paged");
  const scrolls = /auto|scroll/.test(getComputedStyle(box).overflowY);
  if (!scrolls || box.scrollHeight <= box.clientHeight + 3) return;
  const pager = pagerFor(box);
  const total = box.scrollHeight;
  // Drawn afresh and put back as far down as it would go: that was the last page.
  const atEnd = was > 0 && was >= total - box.clientHeight - 2;
  pager.view = box.clientHeight - pageBarHeight();
  if (pager.view < PAGE_LEAST) return;
  pager.bar.style.setProperty("--pad", getComputedStyle(box).paddingBottom);
  box.classList.add("paged");
  pager.starts = pageStarts(pageBlocks(box, pager.view, pager.bar), pager.view, total);
  if (pager.starts.length > PAGE_MOST) {
    box.classList.remove("paged");
    box.scrollTop = was;
    return;
  }
  // Room below the last page, so that it can start at its own first row.
  const tail = pager.starts[pager.starts.length - 1] + box.clientHeight - total;
  pager.bar.style.setProperty("--tail", `${Math.max(0, tail - pageBarHeight())}px`);
  box.append(pager.bar);
  pager.page = atEnd ? pager.starts.length - 1 : Math.max(0, pager.starts.findLastIndex((start) => start <= was + 4));
  showPage(pager);
}

// ------------------------------------------------------------------ When to look again

{
  const waiting = new Set();
  let asked = false;
  const run = () => {
    asked = false;
    const boxes = [...waiting];
    waiting.clear();
    for (const box of boxes) {
      try {
        layPages(box);
      } catch (error) {
        // Better a menu that scrolls than one that's stuck.
        box.classList.remove("paged");
        console.error("Couldn't page a menu", error);
      }
    }
    seen.takeRecords();
  };
  const ask = (box) => {
    waiting.add(box);
    if (asked) return;
    asked = true;
    queueMicrotask(run);
  };
  const sizes = new ResizeObserver((entries) => entries.forEach((entry) => {
    const sign = `${entry.target.clientWidth}x${entry.target.clientHeight}`;
    if (entry.target.pageSize === sign) return;
    entry.target.pageSize = sign;
    ask(entry.target);
  }));
  const watched = new WeakSet();
  const adopt = (root) => {
    for (const box of [...(root.matches?.(PAGED) ? [root] : []), ...(root.querySelectorAll?.(PAGED) || [])]) {
      if (!watched.has(box)) {
        watched.add(box);
        sizes.observe(box);
      }
      ask(box);
    }
  };
  const seen = new MutationObserver((list) => {
    for (const change of list) {
      const inBar = change.target.closest?.(".page-bar");
      if (inBar) continue;
      for (const node of change.addedNodes) if (node.nodeType === 1 && !node.classList.contains("page-bar")) adopt(node);
      const box = change.target.nodeType === 1 && change.target.closest(PAGED);
      if (box && [...change.addedNodes, ...change.removedNodes].some((node) => !node.classList?.contains("page-bar"))) ask(box);
    }
    for (const [box] of pagers) if (!box.isConnected) pagers.delete(box);
  });
  seen.observe(document.body, { childList: true, subtree: true });
  adopt(document.body);
  document.fonts?.ready.then(() => adopt(document.body));
}

window.addEventListener("keydown", (event) => {
  if (event.key !== "PageDown" && event.key !== "PageUp") return;
  const open = [...pagers.values()].filter(({ box }) => box.classList.contains("paged") && box.getClientRects().length);
  if (!open.length) return;
  event.preventDefault();
  turnPage(open.find(({ box }) => box.matches(":hover")) || open[0], event.key === "PageDown" ? 1 : -1);
});
