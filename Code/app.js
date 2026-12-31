// The launcher behind all five owentools pages.
// Each page sets <body data-page="games|languages|library|world|workshop" data-root="path back to this folder">.
// To move a tool, move its line to another page's list, then run shared/make-icons.py for its tab icon. The wheel fits any number of tools.
// `url` is the short address (_redirects says where it leads); `href` is the file, for opening the site from disk.
// `local` names what only works when the site runs through "Start OwenTools".
const PAGES = {
  games: [
    { title: "MLB Game Center", icon: "baseball", url: "mlb/", href: "mlb/light_mlb.html", about: "Live games, matchups, Statcast and home run projections" },
    { title: "World Baseball", icon: "wheel", url: "world-baseball/", href: "World Baseball/index.html", about: "The Dominican, Mexican, Venezuelan, Puerto Rican and Japanese leagues", local: "New Japanese results" },
    { title: "NFL Game Center", icon: "football", url: "nfl/", href: "nfl/database.html", about: "Scores, rosters and matchup forecasts" },
    { title: "NHL Game Center", icon: "hockey", url: "nhl/", href: "nhl/index.html", about: "Live games, forecasts, a goal feed, rink replays and the Goal Lab" },
    { title: "NBA Game Center", icon: "basketball", url: "nba/", href: "nba/index.html", about: "Live games, forecasts, a highlight feed, court replays and the Bucket Lab" },
    { title: "Rally Cutter", icon: "scissors", url: "rally-cutter/", href: "tools/rally-cutter/index.html", about: "Cuts table tennis video into rallies by sound" },
    { title: "Pingpong 3D", icon: "paddle", url: "pingpong/", href: "tools/pingpong-3d/index.html", about: "Table tennis where you control the paddle face" },
    { title: "Crazy Slots", icon: "slots", url: "slots/", href: "tools/crazy-slots/index.html", about: "A slot machine with reels you can hold" },
    { title: "Power Scaling", icon: "bolt", url: "power-scaling/", href: "tools/power-scaling-fights/index.html", about: "Pick two fighters from anything and watch them go at it" },
    { title: "Waymark Vale", icon: "sword", url: "waymark-vale/", href: "Waymark Vale RPG/index.html", about: "A fantasy RPG with spells, companions and a world to roam" },
  ],
  languages: [
    { title: "Lexis", icon: "speech", url: "lexis/", href: "Lexis/Lexis-Speak.html", about: "Vocabulary, grammar and speaking in seven languages" },
    { title: "Hanyu", icon: "hanzi", url: "hanyu/", href: "Hanyu/index.html", about: "A full path to fluent Mandarin" },
    { title: "Script Learning", icon: "pen", url: "scripts/", href: "Script Learning Studio/index.html", about: "Trace and match Arabic, Hangul and Cyrillic" },
    { title: "Language Match", icon: "cards", url: "language-match/", href: "tools/language-match/index.html", about: "Match words across languages" },
    { title: "Vocab Exposure", icon: "eye", url: "vocab/", href: "tools/vocab-exposure/index.html", about: "New words drifting past until they stick" },
    { title: "Keyboard Practice", icon: "keyboard", url: "keyboard/", href: "tools/keyboard-practice/index.html", about: "Typing practice on keyboards from nine languages" },
    { title: "Article Reader", icon: "paper", url: "reader/", href: "tools/article-reader/index.html", about: "Read the foreign press, and click any word you don’t know" },
    { title: "Dual Lyrics", icon: "lyrics", url: "dual-lyrics/", href: "Dual Lyrics/app/index.html", about: "Song lyrics with a translation beside them" },
    { title: "Caption Helper", icon: "captions", url: "caption-helper/", href: "tools/caption-helper/index.html", about: "Captions for TikToks and Reels, in the original language and English", local: "Pasting a link" },
    { title: "Journal", icon: "diary", url: "journal/", href: "tools/journal/index.html", about: "Write in another language, with corrections, and help when you are stuck" },
  ],
  library: [
    { title: "Shakespeare", icon: "folio", url: "shakespeare/", href: "tools/shakespeare/index.html", about: "Every play and poem in full, to page through or search" },
    { title: "Poetry Archive", icon: "quill", url: "poetry/", href: "tools/poetry-archive/index.html", about: "Eighteen hundred poems, and the people who wrote them" },
    { title: "Idiom Collector", icon: "jar", url: "idioms/", href: "tools/idiom-collector/index.html", about: "Pull idioms and similes out of any text" },
    { title: "Word Climb", icon: "peak", url: "words/", href: "tools/word-climb/index.html", about: "45,000 English words ranked by rarity, from wherever your edge is" },
    { title: "PDF Reader", icon: "book", url: "pdf-reader/", href: "PDF Reader/index.html", about: "Read PDFs with highlights, notes and bookmarks" },
    { title: "Article Screenshotter", icon: "article", url: "articles/", href: "tools/article-screenshotter/3.1/index.html", about: "Capture and crop article screenshots", local: "Full screenshots" },
    { title: "The Long Gallery", icon: "frame", url: "long-gallery/", href: "The Long Gallery/index.html", about: "Walk through the history of art, one artist at a time" },
    { title: "Hit Parade", icon: "jukebox", url: "hits/", href: "tools/hit-parade/index.html", about: "Every year-end hit since 1946, by theme, key and tempo" },
    { title: "Curtain Up", icon: "curtain", url: "plays/", href: "tools/curtain-up/index.html", about: "Plays and musicals since 1950, and who played them best" },
    { title: "Shop Talk", icon: "chisel", url: "shop-talk/", href: "tools/shop-talk/index.html", about: "How the best in every craft say it is done, with sources" },
  ],
  world: [
    { title: "History Atlas", icon: "globe", url: "history-atlas/", href: "History Atlas/index.html", about: "Who held the world, any year from 3400 BCE to today" },
    { title: "World Map", icon: "map", url: "world-map/", href: "World Information Map/index.html", about: "Facts for every country, and combinations of them" },
    { title: "Flag Test", icon: "pennants", url: "flag-test/", href: "tools/flag-test/index.html", about: "Every country’s flag, and 2,000 more from the regions inside them" },
    { title: "Flag Designer", icon: "flag", url: "flags/", href: "tools/flag-designer/index.html", about: "Draw a flag and export it" },
    { title: "Time Simulator", icon: "clock", url: "time/", href: "tools/time-simulator/index.html", about: "The sky over any city, at any hour of the year" },
    { title: "Solar System", icon: "planet", url: "solar-system/", href: "tools/solar-system/index.html", about: "An interactive model of the planets" },
    { title: "Cost of Capital", icon: "waves", url: "cost-of-capital/", href: "tools/cost-of-capital/index.html", about: "See what the sea could reach, and what it would cost" },
    { title: "Leader Test", icon: "ballot", url: "leader-test/", href: "tools/leader-test/index.html", about: "Who runs every country, their party and what they stand for" },
    { title: "Accent Helper", icon: "mouth", url: "accents/", href: "tools/accents/index.html", about: "Pick a language and a country on the map, and learn that accent" },
    { title: "Universe to Scale", icon: "galaxy", url: "universe/", href: "tools/universe/index.html", about: "Real galaxies, from ours out to the edge of what can be seen" },
  ],
  workshop: [
    { title: "Tasks", icon: "check", url: "tasks/", href: "Daily Task List/index.html", about: "Daily tasks, quests, goals and recaps", local: "Link previews" },
    { title: "To-Do List", icon: "list", url: "to-do/", href: "tools/to-do-list/index.html", about: "A plain notepad for things to do" },
    { title: "Nutrition", icon: "apple", url: "nutrition/", href: "tools/nutrition/index.html", about: "Work out what a meal costs and contains" },
    { title: "Math Quiz", icon: "pi", url: "math-quiz/", href: "Math Quiz/index.html", about: "Practice and study guides, arithmetic to graduate level" },
    { title: "Score Studio", icon: "notes", url: "score-studio/", href: "Score Studio/index.html", about: "Read, edit and play sheet music", local: "Scan recognition and Ogg export" },
    { title: "Music Drills", icon: "ear", url: "music-drills/", href: "tools/music-drills/index.html", about: "Ear training, and reading music" },
    { title: "Sound Effects", icon: "wave", url: "sound-effects/", href: "tools/sound-effect-design/index.html", about: "Make or record a sound, then bend it" },
    { title: "Animation Helper", icon: "layers", url: "animation/", href: "tools/animation-helper/index.html", about: "Layered drawing, cutouts and image editing" },
    { title: "Video Editor", icon: "film", url: "video-editor/", href: "tools/video-editor/index.html", about: "Cut, crop and caption video, with transitions, looks, stickers and a crop that follows the action", local: "Links from YouTube" },
    { title: "Video Finder", icon: "lens", url: "video-finder/", href: "tools/video-finder/index.html", about: "Find exact clips and moments on YouTube, and save them", local: "Searching" },
  ],
};
// Not a tile: "owen" in the title opens it.
const PORTFOLIO = { title: "Portfolio", icon: "person", url: "portfolio/", href: "tools/portfolio/index.html", about: "Selected projects and how they were made" };

// 24 x 24 line drawings.
const ICONS = {
  ballot: '<path d="M4 11h16v9H4zM7 11V3h10v8M10 5.500l4 4M14 5.500l-4 4M8 15h8"/>',
  mouth: '<path d="M2.500 12c3-4 6-5.500 9.500-3.500 3.500-2 6.500-.5 9.500 3.500-3 5-6 6.500-9.500 6.500S5.500 17 2.500 12zM6 12c4 1.500 8 1.500 12 0"/>',
  galaxy: '<circle cx="12" cy="12" r="2"/><path d="M14 11c2-4-3-6-6.500-3.500S4 16 8 18.500M10 13c-2 4 3 6 6.500 3.500S20 8 16 5.500"/>',
  film: '<path d="M3 5h18v14H3zM7 5v14M17 5v14M3 9.500h4M3 14.500h4M17 9.500h4M17 14.500h4"/>',
  lens: '<circle cx="10.500" cy="10.500" r="7"/><path d="M15.500 15.500L21 21M8.800 7.500v6l5-3z"/>',
  captions: '<rect x="6" y="2.500" width="12" height="19" rx="2.500"/><path d="M9 14h6M10 17.500h4"/>',
  diary: '<path d="M6 3h13v18H6zM6 3v18M3.500 7.500H6M3.500 12H6M3.500 16.500H6M10 8h5M10 12h5"/>',
  jukebox: '<path d="M5 21V10a7 7 0 0114 0v11zM8.500 10.500a3.500 3.500 0 017 0V13h-7zM8.500 16.500h7"/>',
  curtain: '<path d="M3 4h18M4.500 4v16M19.500 4v16M12 4c0 7-3 10-7.500 11M12 4c0 7 3 10 7.500 11M8 20h8"/>',
  chisel: '<path d="M14 3l7 7-3 3-7-7zM12.500 8.500L4 17l-1 4 4-1 8.500-8.500"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3.5-7 8-7s8 2 8 7"/>',
  baseball: '<circle cx="12" cy="12" r="9"/><path d="M5.8 5.5c3.4 3.6 3.4 9.4 0 13M18.2 5.5c-3.4 3.6-3.4 9.4 0 13"/>',
  wheel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M15 12h6M12.9 14.9l1.9 5.7M9.6 13.8l-4.9 3.5M9.6 10.2L4.7 6.7M12.9 9.1l1.9-5.7"/>',
  sword: '<path d="M20 4l-1 5-9 9-4-4 9-9zM5 13l6 6M8 16l-4 4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>',
  notes: '<circle cx="7" cy="18" r="2.5"/><circle cx="17" cy="16" r="2.5"/><path d="M9.5 18V6l10-2v12M9.5 10l10-2"/>',
  check: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 12.5l3 3 5.5-6.5"/>',
  hockey: '<path d="M4 3l7 14.500c.6 1.300 1.500 2 3 2H20v-3.500h-4.500L8 3"/><ellipse cx="6.500" cy="18.500" rx="3" ry="1.500"/>',
  basketball: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.600 5.600a9 9 0 010 12.800M18.400 5.600a9 9 0 000 12.800"/>',
  football: '<path d="M4 20C2.5 10 10 2.5 20 4c1.5 10-6 17.5-16 16z"/><path d="M9 15l6-6M10 11l3 3M12 9l3 3"/>',
  pennants: '<path d="M4 21V3M4 4h8l-2 3 2 3H4M4 13h15l-2.5 3 2.5 3H4"/>',
  pi: '<path d="M4 8c1-2 2-2.5 4-2.5h12M9 5.5c0 6-1 10-3 13M16 5.5v10c0 2 1 3 3 2.5"/>',
  hanzi: '<path d="M12 3v3M4 7h16M7 11h10M12 7v14M12 13c-1.5 3-4 5-7 6M12 13c1.5 3 4 5 7 6"/>',
  speech: '<path d="M4 5h16v11h-9l-4 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
  lyrics: '<path d="M4 6h9M4 10h6M4 14h5M4 18h7"/><circle cx="15" cy="17.5" r="2.5"/><path d="M17.5 17.5V7l3.5 2"/>',
  frame: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M7 16l3.5-5 2.5 3 1.5-2 2.5 4z"/><circle cx="15.5" cy="8.5" r="1"/>',
  pen: '<path d="M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4M13 20h7"/>',
  map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
  book: '<path d="M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14"/>',
  apple: '<path d="M12 8c-2-1.5-7-1.5-7 4.5 0 4 2.5 8 5 8 1 0 1-.5 2-.5s1 .5 2 .5c2.5 0 5-4 5-8 0-6-5-6-7-4.5zM12 8c0-2 1-4 3-5"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  article: '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 9h8M8 12h8M8 15h5"/>',
  planet: '<circle cx="12" cy="12" r="5"/><path d="M7.5 14.5C4 17 2.5 19 3.5 20c1.5 1.5 7-2 11.5-6.5S22 5 20.5 3.5c-1-1-3.5.5-6 3"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.5M4 12h.5M4 18h.5"/>',
  scissors: '<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8.2 8.3L20 16M8.2 15.7L20 8"/>',
  cards: '<rect x="3" y="7" width="10" height="13" rx="2"/><path d="M8 7l1-3 11 3-3 12-4-1M6.5 13.5h3"/>',
  folio: '<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14M6 9h3M6 12h3M15 9h3M15 12h3"/>',
  paper: '<path d="M4 4h13v16H6a2 2 0 0 1-2-2zM17 9h3v9a2 2 0 0 1-2 2M7 8h7M7 12h3M7 16h7"/>',
  peak: '<path d="M2 20L10 6l4 6 2-3 6 11zM7.5 10.500l2.5 2 2.5-2.5"/>',
  quill: '<path d="M20 4C11 4 7 9 6 17l-2 3M20 4c0 8-5 12-13 12M9 13l6-5"/>',
  paddle: '<path d="M14.5 15.5a6.5 6.5 0 10-6-6c.2 2 1 3 .5 4.5L4 19l2 2 4.5-5c1.5-.5 2-.5 4-.5z"/><circle cx="19" cy="18" r="1.8"/>',
  slots: '<rect x="3" y="5" width="15" height="14" rx="2"/><path d="M8 5v14M13 5v14M18 14h3V8"/><circle cx="21" cy="6.5" r="1.5"/>',
  waves: '<path d="M3 13c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0M7 8V4h4v4M13 8V6h4v2"/>',
  jar: '<path d="M8 3h8v3H8zM8 6c-2 1-3 2-3 4v8c0 2 1 3 3 3h8c2 0 3-1 3-3v-8c0-2-1-3-3-4M9 12h2v3H9zM14 12h2v3h-2z"/>',
  flag: '<path d="M5 21V4c5-2.5 9 2.5 14 0v10c-5 2.5-9-2.5-14 0"/>',
  wave: '<path d="M3 10v4M7 6v12M11 9v6M15 3v18M19 8v8"/>',
  ear: '<path d="M7 10a5 5 0 0110 0c0 4-4 4.5-4 8a3 3 0 01-5 2M10 10a2 2 0 014 0c0 1.5-1.5 2-1.5 3.5"/>',
  bolt: '<path d="M13 2L5 14h6l-1 8 9-12h-6z"/>',
  keyboard: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.5M10 10h.5M14 10h.5M18 10h.5M8 14h8"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2.5"/>',
  eye: '<path d="M2 12c5-8 15-8 20 0-5 8-15 8-20 0z"/><circle cx="12" cy="12" r="3"/>',
};

const { page, root } = document.body.dataset;
const tools = PAGES[page];
const framed = window.parent !== window && window.name.startsWith("owentools-pane-"); // in shared/ot-shell.js
const ask = (message) => parent.postMessage(message, "*");
try { sessionStorage.setItem("owentools-page", page); } catch { /* "ot" then goes to the front page */ }
const wheel = document.getElementById("wheel");
const core = document.getElementById("core");
const about = document.getElementById("about");
const idle = about.textContent;
const line = document.createElement("span"); // the one line of #about that shows
line.textContent = idle;
const isLocal = ["localhost", "127.0.0.1", ""].includes(location.hostname);

for (const [name, from] of [["--ot-accent", "--accent"], ["--ot-high", "--high"]]) {
  document.documentElement.style.setProperty(name, getComputedStyle(document.body).getPropertyValue(from));
}

/* ---------- minimized pages: shared/ot-corner.js leaves them here ---------- */
const MINIMIZED = "owentools-minimized";
const pathOf = (at) => { try { return decodeURI(at.split(/[?#]/)[0]); } catch { return ""; } };
const isAt = (tool, record) => Boolean(tool.href) && [tool.href, tool.url].includes(pathOf(record.at));
function minimized() {
  try {
    const list = JSON.parse(localStorage.getItem(MINIMIZED) || "[]");
    // Only pages inside this site.
    return list.filter((one) => typeof one?.at === "string" && !/^[/\\]|^[a-z][a-z\d+.-]*:|\.\./i.test(one.at));
  } catch { return []; }
}
function forget(record) {
  try { localStorage.setItem(MINIMIZED, JSON.stringify(minimized().filter((one) => one.at !== record.at))); } catch { /* storage blocked */ }
  drawResume();
}
function bringBack(record) {
  forget(record);
  if (framed) {
    sessionStorage.setItem("owentools-restore", JSON.stringify(record));
    ask({ owentools: "open", to: record.at }); // the frame may still have it, exactly as it was
    return;
  }
  // The browser may still have the page as it was; otherwise open it at the same address and scroll position.
  const entry = window.navigation?.entries?.().find((one) => record.entry && one.key === record.entry);
  sessionStorage.setItem("owentools-restore", JSON.stringify(record));
  if (entry) navigation.traverseTo(entry.key); else location.href = root + record.at;
}
const resume = document.createElement("div");
resume.className = "resume";
core.append(resume);
function drawResume() {
  const list = minimized().slice(0, 3);
  resume.hidden = !list.length;
  resume.replaceChildren(...list.map((record) => {
    const tool = [...Object.values(PAGES).flat(), PORTFOLIO].find((one) => isAt(one, record));
    const chip = document.createElement("span");
    const open = document.createElement("button"), close = document.createElement("button");
    open.type = close.type = "button";
    open.textContent = tool?.title ?? String(record.title || "Tool").slice(0, 40);
    open.title = `Back to ${open.textContent}, where you left it`;
    open.addEventListener("click", () => bringBack(record));
    close.textContent = "×";
    close.setAttribute("aria-label", `Forget ${open.textContent}`);
    close.addEventListener("click", () => { forget(record); if (framed) ask({ owentools: "forget", to: record.at }); });
    chip.append(open, close);
    return chip;
  }));
}
drawResume();
addEventListener("pageshow", drawResume);
addEventListener("storage", (event) => { if (event.key === MINIMIZED) drawResume(); });

/** Describe a tool while its link is pointed at, and open it where it was left. */
function wire(panel, tool) {
  if (tool.href) panel.href = root + (location.protocol === "file:" ? tool.href : tool.url);
  // On the wheel the middle panel describes whatever you point at.
  // The tiles carry their own description, and changing the panel there would move them.
  const show = () => { if (!document.body.classList.contains("is-wheel")) return; line.textContent = describe(tool); core.classList.add("is-showing"); };
  const hide = () => { line.textContent = idle; core.classList.remove("is-showing"); };
  // A minimized tool opens where you left it.
  panel.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const record = minimized().find((one) => isAt(tool, one));
    if (!record && !framed) return;
    event.preventDefault();
    if (record) bringBack(record); else ask({ owentools: "open", to: panel.href });
  });
  // Start loading as soon as it is clear which tool is wanted.
  if (framed && tool.href) {
    let resting = 0;
    const preload = () => ask({ owentools: "preload", to: panel.href });
    panel.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") resting = setTimeout(preload, 110); });
    panel.addEventListener("pointerleave", () => clearTimeout(resting));
    panel.addEventListener("pointerdown", (event) => { if (!event.button) preload(); });
  }
  panel.addEventListener("pointerenter", show);
  panel.addEventListener("pointerleave", hide);
  panel.addEventListener("focus", show);
  panel.addEventListener("blur", hide);
}

const panels = tools.map((tool, index) => {
  const panel = document.createElement(tool.href ? "a" : "div");
  panel.className = tool.href ? "panel" : "panel is-soon";
  panel.style.setProperty("--shade", `${Math.round((index / (tools.length - 1)) * 100)}%`);
  panel.style.setProperty("--order", index);
  panel.innerHTML = `
    <span class="mark">
      <span class="icon"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[tool.icon]}</svg></span>
      <span class="title">${tool.title}</span>
      <span class="blurb">${describe(tool)}</span>
    </span>`;
  wire(panel, tool);
  wheel.append(panel);
  return panel;
});

wire(document.querySelector(".owen"), PORTFOLIO);

// Every description from all five pages sits unseen behind the one showing, so the middle panel
// always has room for the longest and stays the same size whatever is pointed at.
about.replaceChildren(line, ...[idle, ...[...Object.values(PAGES).flat(), PORTFOLIO].map(describe)].map((text) => {
  const room = document.createElement("span");
  room.className = "room";
  room.textContent = text;
  return room;
}));

function describe(tool) {
  if (!tool.href) return `${tool.about}. Coming soon`;
  return tool.local && !isLocal ? `${tool.about}. ${tool.local} needs the local version` : tool.about;
}

/** Icons sit evenly spaced on a rounded ring; each one's wedge runs from the centre to the frame. */
function layout() {
  const { clientWidth: w, clientHeight: h } = document.documentElement;
  const asWheel = w >= 1060 && h >= 620 && w > h * 1.05;
  document.body.classList.toggle("is-wheel", asWheel);
  if (!asWheel) return;

  const W = wheel.clientWidth, H = wheel.clientHeight;
  const cx = W / 2, cy = H / 2;
  const rx = cx - Math.max(92, W * 0.085), ry = cy - Math.max(72, H * 0.12);
  const STEPS = 1440;
  const ring = [], along = [0];
  const bend = (v) => Math.sign(v) * Math.abs(v) ** 0.62; // 1 is an ellipse, 0 a rectangle
  for (let i = 0; i <= STEPS; i++) {
    const t = (i / STEPS) * 2 * Math.PI - Math.PI / 2;
    ring.push([cx + rx * bend(Math.cos(t)), cy + ry * bend(Math.sin(t))]);
    if (i) along.push(along[i - 1] + Math.hypot(ring[i][0] - ring[i - 1][0], ring[i][1] - ring[i - 1][1]));
  }
  const total = along[STEPS];
  const at = (share) => {
    const goal = (((share % 1) + 1) % 1) * total;
    return ring[along.findIndex((d) => d >= goal)];
  };
  const reach = W + H;
  const ray = ([x, y]) => {
    const d = Math.hypot(x - cx, y - cy);
    return [cx + ((x - cx) / d) * reach, cy + ((y - cy) / d) * reach];
  };
  panels.forEach((panel, i) => {
    const n = panels.length;
    const [x, y] = at(i / n);
    const a = ray(at((i - 0.5) / n)), b = ray([x, y]), c = ray(at((i + 0.5) / n));
    panel.style.setProperty("--x", `${x}px`);
    panel.style.setProperty("--y", `${y}px`);
    panel.style.setProperty("--wedge", `polygon(${[[cx, cy], a, b, c].map((p) => p.map((v) => `${v.toFixed(1)}px`).join(" ")).join(",")})`);
  });
}

layout();
addEventListener("resize", layout);
requestAnimationFrame(() => document.body.classList.add("is-ready"));
