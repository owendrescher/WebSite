"use strict";
// One quest, always in sight. When your name card is folded up, as it always is on a phone, the
// quest you're tracking stays on it with the way there. The arrows swap to another; tap it for more.

const questLine = document.createElement("div");
questLine.id = "questLine";
questLine.innerHTML = `<button type="button" class="quest-line-main" title="Open your journal (J)"><i class="quest-pin"></i><span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 17-7-4-7 4z"/></svg><small></small></button><button type="button" class="quest-line-next" title="Track another quest" aria-label="Track another quest"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7-6 7 6M5 15l7 6 7-6"/></svg></button>`;
document.querySelector(".character-panel .vitals").after(questLine);

const questLineParts = {
  main: questLine.querySelector(".quest-line-main"), pin: questLine.querySelector("i"), goal: questLine.querySelector("span"),
  arrow: questLine.querySelector("svg"), away: questLine.querySelector("small"), next: questLine.querySelector(".quest-line-next"),
};

// Everything you could be tracking, the main story first.
function trackableQuests() {
  const list = followedTales().map(({ tale, entry }) => {
    const spot = tale.land === storyLandHere() ? stories.spots.get(spotKey(tale, entry.scene)) || scenePlace(tale, entry.scene).town : null;
    return { key: `tale:${tale.id}`, pin: "!", look: tale.main ? "story-pin main" : "story-pin", goal: entry.scene.goal, spot, place: taleWhere(entry), main: tale.main };
  });
  list.sort((a, b) => (b.main ? 1 : 0) - (a.main ? 1 : 0));
  for (const quest of activeQuests) {
    if (!quest.completed) list.push({ key: `job:${quest.id ?? quest.marker}`, pin: `Q${quest.marker}`, look: "", goal: quest.template.title, spot: quest, place: "" });
  }
  return list;
}

function trackedQuest(list = trackableQuests()) {
  return list.find((quest) => quest.key === worldMemory.tracked) || list[0] || null;
}

function trackQuest(key) {
  worldMemory.tracked = key;
  drawQuestLine();
  updateQuestTracker();
  saveGame();
}

const setWords = (element, text) => { if (element.textContent !== text) element.textContent = text; };

function drawQuestLine() {
  const list = trackableQuests();
  const quest = trackedQuest(list);
  const parts = questLineParts;
  parts.pin.className = `quest-pin ${quest?.look || ""}`;
  setWords(parts.pin, quest?.pin || "-");
  setWords(parts.goal, quest?.goal || "No quest yet. Ask at a tavern");
  parts.next.hidden = list.length < 2;
  const from = storyPlayerSpot();
  const spot = gameMode === "world" ? quest?.spot : null;
  parts.arrow.style.display = spot ? "" : "none";
  if (spot) {
    const way = Math.atan2(spot.x - from.x, from.y - spot.y) * 180 / Math.PI;
    const turn = `rotate(${Math.round((way + viewTurn * 90) / 15) * 15}deg)`;
    if (parts.arrow.style.transform !== turn) parts.arrow.style.transform = turn;
    const away = Math.hypot(spot.x - from.x, spot.y - from.y);
    const feet = (away / TILE) * GRID_FEET;
    setWords(parts.away, feet < 15 ? "Here" : feet < 500 ? `${Math.round(feet / 10) * 10} ft` : travelDistanceText(away));
  } else setWords(parts.away, quest ? quest.place.split(", ").pop() : "");
}

questLineParts.main.addEventListener("click", () => toggleJournal(true));
questLineParts.next.addEventListener("click", () => {
  const list = trackableQuests();
  const at = list.indexOf(trackedQuest(list));
  if (list.length) trackQuest(list[(at + 1) % list.length].key);
});

{
  // The open card lists the one you're tracking first.
  const baseRows = questTrackerRows;
  questTrackerRows = function questTrackerRowsTrackedFirst() {
    const rows = baseRows();
    const goal = trackedQuest()?.goal;
    const at = goal ? rows.findIndex((row) => row.includes(`<div>${escapeHtml(goal)}<`) || row.includes(`<div>${goal}<`)) : -1;
    return at > 0 ? [rows[at], ...rows.slice(0, at), ...rows.slice(at + 1)] : rows;
  };
  const baseTracker = updateQuestTracker;
  updateQuestTracker = function updateQuestTrackerAndLine() {
    baseTracker();
    drawQuestLine();
  };
  // The journal can pick it too.
  const baseJournal = renderJournal;
  renderJournal = function renderJournalWithTracking() {
    baseJournal();
    const tracked = trackedQuest()?.key;
    for (const follow of document.querySelectorAll("#journalTales [data-story-follow]")) {
      const key = `tale:${follow.dataset.storyFollow}`;
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = key === tracked ? "Tracking" : "Track this";
      button.setAttribute("aria-pressed", String(key === tracked));
      button.addEventListener("click", () => {
        const tale = TALE_BY_ID.get(follow.dataset.storyFollow);
        if (taleState(tale).hide) editTale(tale).hide = 0;
        trackQuest(key);
        renderJournal();
      });
      follow.before(button);
    }
  };
}
drawQuestLine();
// The way there changes as you walk, as you turn the view, and as people move about.
setInterval(() => {
  if (!document.hidden && !combatState && questLine.offsetParent) drawQuestLine();
}, 700);
