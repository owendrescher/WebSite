// The frame every owentools page runs inside: one page, or two side by side.
// shared/ot-load.js puts it around whatever address was opened, and the address bar keeps showing that address.
// Because pages live in panes here, opening another tool, splitting, minimizing, "ot" and Back
// never reload a page: it is put aside as it is and shown again later.
// Two pages: split?math-quiz+lexis&at=60 ("home" is the launcher, "~" stands for "#", "at" is the divider in percent).
(() => {
  const root = new URL("../", document.currentScript.src);
  const disk = location.protocol === "file:";
  const HOME = new URL(disk ? "index.html" : "", root).href;
  const SELF = /\/split(\.html|\/)?$/;
  const KEEP = 6; // pages put aside before the oldest is really closed

  document.title = "owentools";
  const style = document.createElement("style");
  style.textContent = `
    html, body { height: 100%; margin: 0; overflow: hidden; background: #050b13; }
    body { display: grid; grid-template: 100% / 100%; }
    body.is-split { grid-template: 100% / minmax(0, calc(var(--at) * 1%)) 10px minmax(0, 1fr); }
    .pane { grid-area: 1 / 1; min-width: 0; min-height: 0; position: relative; }
    .is-split .pane[data-side="1"] { grid-column: 3; }
    .pane.is-next { z-index: 1; opacity: 0; }
    .pane.is-in { z-index: 1; animation: in .14s ease-out; }
    .pane.is-leaving { pointer-events: none; }
    /* Put aside: kept exactly as it was, but not drawn. */
    .pane.is-away { position: absolute; top: 0; left: 0; visibility: hidden; content-visibility: hidden; }
    .pane.is-warm { visibility: hidden; }
    iframe { display: block; width: 100%; height: 100%; border: 0; background: #050b13; }
    .is-dragging iframe { pointer-events: none; }
    @keyframes in { from { opacity: 0; } }
    .waiting { position: absolute; top: 0; left: 0; z-index: 3; width: 100%; height: 2px; transform-origin: left; background: #7cc4ff; animation: wait 1.6s .12s cubic-bezier(.1, .7, .2, 1) both; pointer-events: none; }
    @keyframes wait { from { transform: scaleX(0); } to { transform: scaleX(.9); } }

    .offline { position: fixed; z-index: 5; left: 50%; bottom: 18px; translate: -50% 0; width: max-content; max-width: calc(100% - 32px); box-sizing: border-box; padding: 11px 16px; border-radius: 12px; color: #f5f8fb; background: #0a0d13; border: 1px solid #ffffff38; font: 500 14px/1.35 system-ui, sans-serif; pointer-events: none; }

    .divider {
      position: relative; z-index: 2; display: grid; place-items: center; grid-area: 1 / 2;
      touch-action: none; cursor: col-resize; background: #131a26;
    }
    body:not(.is-split) .divider { display: none; }
    .divider::before { content: ""; width: 4px; height: 44px; border-radius: 4px; background: #66758c; }
    .divider:hover, .divider:focus-visible, .is-dragging .divider { background: #24406a; outline: none; }
    .divider:hover::before, .divider:focus-visible::before, .is-dragging .divider::before { background: #cfe4ff; }
    .closers {
      position: absolute; top: calc(50% + 34px); left: 50%; translate: -50% 0;
      display: flex; gap: 4px; padding: 4px; border-radius: 14px; background: #0a0d13; border: 1px solid #ffffff38;
      opacity: 0; visibility: hidden; transition: opacity .14s, visibility .14s;
    }
    .divider:hover .closers, .divider:focus-within .closers, .divider.is-new .closers { opacity: 1; visibility: visible; }
    .is-dragging .closers { visibility: hidden !important; }
    .closers button {
      display: grid; place-items: center; width: 36px; height: 36px; padding: 0;
      border: 0; border-radius: 10px; color: #fff; background: none; cursor: pointer;
    }
    .closers button:hover { background: #2b3444; }
    .closers button:focus-visible { outline: 2px solid #7cc4ff; }
    svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; }

    /* Taller than wide (phones): one above the other. */
    @media (orientation: portrait) {
      body.is-split { grid-template: minmax(0, calc(var(--at) * 1%)) 14px minmax(0, 1fr) / 100%; }
      .is-split .pane[data-side="1"] { grid-area: 3 / 1; }
      .divider { grid-area: 2 / 1; cursor: row-resize; }
      .divider::before { width: 44px; height: 4px; }
      .closers { top: 50%; left: calc(50% + 100px); translate: -50% -50%; }
      .closers svg { rotate: 90deg; }
    }
    @media (prefers-reduced-motion: reduce) { .pane.is-in, .waiting { animation: none; } }`;
  document.head.append(style);

  /* ---------- addresses ---------- */
  function short(address) {
    const [, path, query, hash = ""] = address.slice(root.href.length).match(/^([^?#]*)(\?[^#]*)?(#.*)?$/);
    const code = (text = "") => text.replace(/[%+&#~]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
    const page = path.replace(/^index\.html$/, "").replace(/^([^/]+)\/$/, "$1").replace(/[+&~]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
    return (page || "home") + code(query) + (hash ? `~${code(hash.slice(1))}` : "");
  }
  function long(page) {
    const [, path, query = "", hash = ""] = page.match(/^([^?~]*)(\?[^~]*)?(~.*)?$/);
    const plain = (text) => text.replace(/%(25|2B|26|23|7E)/gi, (c) => decodeURIComponent(c));
    const file = path === "home" ? HOME : /^[^/.]+$/.test(path) ? `${path}/` : path;
    return file + plain(query) + (hash && `#${plain(hash.slice(1))}`);
  }
  // Only pages of this site may be shown here.
  function ours(address) {
    try {
      const url = new URL(address, root);
      if (url.href.startsWith(root.href) && !SELF.test(url.pathname)) return url.href;
    } catch { /* not an address */ }
    return HOME;
  }
  const pathOf = (address) => decodeURI(new URL(address, root).href.split(/[?#]/)[0]).replace(/index\.html$/, "");
  const isHome = (address) => /^((languages|library|world|workshop)\/)?$/.test(pathOf(address).slice(decodeURI(root.href).length));
  // Where a pane is now. When opened from disk its page can't be read, and tells us itself.
  function whereIs(pane) {
    try {
      const now = pane.frame.contentWindow.location.href;
      if (now.startsWith(root.href)) pane.at = now;
    } catch { /* keep the last known address */ }
    return pane.at;
  }

  /* ---------- panes ---------- */
  let shown = [];      // one or two panes, in the order shown
  const aside = [];    // panes put aside, newest first
  let warm = null;     // a page being loaded because the pointer is on its tile
  let ratio = 50;

  function make(address, id = Math.random().toString(36).slice(2, 9)) {
    const pane = { id, at: ours(address), ready: false, box: document.createElement("div"), frame: document.createElement("iframe") };
    pane.frame.name = `owentools-pane-${id}`; // tells the page inside that it is in here
    pane.frame.dataset.otPane = "";
    pane.frame.allow = "autoplay; camera; clipboard-read; clipboard-write; fullscreen; gamepad; geolocation; microphone; midi; screen-wake-lock";
    pane.frame.src = pane.at;
    pane.frame.addEventListener("load", () => {
      try {
        if (SELF.test(pane.frame.contentWindow.location.pathname)) { pane.frame.src = HOME; return; } // no split in a split
      } catch { /* opened from disk */ }
      // Still drawing itself: it says when it is ready (ot-load.js), and showing it sooner would flash an empty page.
      let drawing = false;
      try { drawing = pane.frame.contentDocument.documentElement.classList.contains("ot-loading"); } catch { /* opened from disk */ }
      if (!drawing) arrived(pane);
      later();
    });
    pane.box.className = "pane";
    pane.box.append(pane.frame);
    setTimeout(() => arrived(pane), 2600);
    return pane;
  }
  const tell = (pane, message) => pane.frame.contentWindow?.postMessage({ owentools: message, count: shown.length }, "*");
  function arrived(pane) {
    if (pane.ready) return;
    pane.ready = true;
    if (pane.find) tell(pane, "find");
    pane.find = false;
    pane.onready?.();
  }

  // Close a page for good, letting it save first.
  function drop(pane) {
    const gone = () => pane.box.remove();
    try { pane.frame.contentWindow.location.replace("about:blank"); } catch { /* opened from disk */ }
    setTimeout(gone, 300);
  }
  function putAside(pane) {
    const { width, height } = pane.box.getBoundingClientRect();
    whereIs(pane);
    pane.box.className = "pane is-away";
    pane.box.inert = true;
    pane.box.style.cssText = `width:${width}px;height:${height}px`;
    tell(pane, "sleep");
    aside.unshift(pane);
    for (const old of aside.splice(KEEP)) drop(old);
  }
  function coolDown() {
    if (!warm) return;
    drop(warm);
    warm = null;
  }

  // Show these panes. A page that is replaced stays on screen until the new one is ready.
  function display(next) {
    const before = shown;
    shown = next;
    document.body.classList.toggle("is-split", next.length > 1);
    next.forEach((pane, side) => {
      const wasAside = aside.indexOf(pane);
      if (wasAside >= 0) aside.splice(wasAside, 1);
      if (pane === warm) warm = null;
      const old = before.length === next.length && !next.includes(before[side]) ? before[side] : null;
      const isNew = !before.includes(pane);
      pane.box.dataset.side = side;
      pane.box.inert = false;
      pane.box.style.cssText = "";
      if (!isNew) return;
      pane.box.className = "pane is-next";
      if (!pane.box.isConnected) document.body.append(pane.box);
      if (wasAside >= 0) tell(pane, "wake");
      const swap = () => {
        pane.box.classList.remove("is-next");
        pane.waiting?.remove();
        if (shown.includes(pane)) {
          pane.box.classList.add("is-in");
          setTimeout(() => pane.box.classList.remove("is-in"), 200);
          if (document.activeElement?.localName !== "iframe" || !shown.some((one) => one.frame === document.activeElement)) pane.frame.focus();
        }
        if (old && !shown.includes(old)) setTimeout(() => { if (!shown.includes(old) && !aside.includes(old)) putAside(old); }, 150);
      };
      if (old) old.box.classList.add("is-leaving");
      if (pane.ready) swap();
      else {
        pane.onready = swap;
        pane.waiting = Object.assign(document.createElement("div"), { className: "waiting" });
        (old ?? pane).box.append(pane.waiting);
      }
    });
    // Sides that closed without anything taking their place.
    for (const pane of before) if (!next.includes(pane) && before.length !== next.length) putAside(pane);
    tellCount();
  }
  const tellCount = () => shown.forEach((pane) => tell(pane, "panes"));

  /* ---------- address bar and history ---------- */
  const state = () => ({ ot: shown.map((pane) => ({ id: pane.id, at: whereIs(pane) })), ratio });
  function address() {
    const at = shown.map(whereIs);
    if (at.length === 1 && !disk) return at[0];
    const query = at.map(short).join("+") + (at.length > 1 && Math.round(ratio) !== 50 ? `&at=${Math.round(ratio)}` : "");
    return new URL(`${disk ? "split.html" : "split"}?${query}`, root).href;
  }
  // The phone's own bars take the colour of the page.
  const tint = Object.assign(document.createElement("meta"), { name: "theme-color", content: "#050b13" });
  function colour() {
    try {
      const page = shown[0].frame.contentDocument;
      const found = [page.body, page.documentElement].map((one) => shown[0].frame.contentWindow.getComputedStyle(one).backgroundColor).find((one) => !/^(transparent|rgba\(.*, 0\))$/.test(one));
      tint.content = found ?? "#050b13";
    } catch { /* opened from disk, or not loaded yet */ }
  }
  let timer = 0;
  const later = () => { clearTimeout(timer); timer = setTimeout(update, 120); };
  function update(push = false) {
    clearTimeout(timer);
    try { history[push === true ? "pushState" : "replaceState"](state(), "", address()); } catch { /* opened from disk */ }
    const names = shown.map((pane) => { try { return pane.frame.contentDocument.title || "owentools"; } catch { return pane.title || "owentools"; } });
    document.title = names.join(" + ");
    colour();
    shown.forEach((pane, i) => { pane.frame.title = names[i]; });
    let icon = shown[0].icon;
    try { icon = shown[0].frame.contentDocument.querySelector('link[rel~="icon"]')?.href ?? icon; } catch { /* opened from disk */ }
    let link = document.querySelector('link[rel="icon"]');
    if (!icon && link) icon = new URL("shared/icons/ot-games.svg", root).href; // before the first page arrives, wait
    if (icon && !link) document.head.append(link = Object.assign(document.createElement("link"), { rel: "icon" }));
    if (icon && link.href !== icon) link.href = icon;
    document.body.style.setProperty("--at", ratio);
    const sides = portrait.matches ? ["top", "bottom"] : ["left", "right"];
    closers.forEach((button, i) => { button.title = `Close the ${sides[i]} side`; button.setAttribute("aria-label", button.title); });
    divider.setAttribute("aria-orientation", portrait.matches ? "horizontal" : "vertical");
    divider.setAttribute("aria-valuenow", Math.round(ratio));
  }
  const go = (next) => { shown.forEach(whereIs); update(); display(next); update(true); };
  addEventListener("popstate", ({ state: to }) => {
    if (!to?.ot) return;
    ratio = to.ratio ?? 50;
    const alive = [...shown, ...aside];
    display(to.ot.map(({ id, at }) => alive.find((one) => one.id === id) ?? make(at, id)));
    later();
  });

  /* ---------- what pages can ask for ---------- */
  const swapFor = (pane, other) => go(shown.map((one) => (one === pane ? other : one)));
  const kept = (address) => aside.find((one) => pathOf(one.at) === pathOf(address));
  // The launcher opens a tool. One you left earlier comes back as it was.
  function open(pane, to, fresh) {
    const at = ours(to);
    const old = !fresh && kept(at);
    if (old) sessionStorage.removeItem("owentools-restore");
    const other = old || (warm && warm.at === at ? warm : make(at));
    if (warm && warm !== other) coolDown();
    other.from = pane;
    swapFor(pane, other);
  }
  function preload(pane, to) {
    const at = ours(to);
    if (warm?.at === at || kept(at)) return;
    coolDown();
    warm = make(at);
    warm.box.classList.add("is-warm");
    warm.box.dataset.side = shown.indexOf(pane);
    warm.box.inert = true; // so it can't take the keyboard
    document.body.append(warm.box);
  }
  // Back to the launcher this page was opened from.
  function home(pane, to, find) {
    const launcher = aside.includes(pane.from) && isHome(pane.from.at) ? pane.from : aside.find((one) => isHome(one.at) && pathOf(one.at) === pathOf(to || HOME)) ?? make(to || HOME);
    swapFor(pane, launcher);
    if (find && launcher.ready) tell(launcher, "find"); else launcher.find = find;
  }
  function split(address = HOME) {
    if (shown.length > 1) return;
    go([shown[0], make(address)]);
    showClosers();
  }
  const close = (pane) => { if (shown.length > 1) { go(shown.filter((one) => one !== pane)); shown[0].frame.focus(); } };

  addEventListener("message", ({ source, data }) => {
    if (!data?.owentools) return;
    const pane = [...shown, ...aside, warm].find((one) => one && one.frame.contentWindow === source);
    if (!pane) return;
    if (data.at && data.here) { pane.at = ours(data.here); pane.title = data.title; pane.icon = data.icon; }
    if (data.owentools === "ready") arrived(pane);
    if (["ready", "moved"].includes(data.owentools) && shown.includes(pane)) later();
    if (data.owentools === "hello") tell(pane, "panes");
    if (!shown.includes(pane)) return;
    if (data.owentools === "split") split();
    if (data.owentools === "close") close(pane);
    if (data.owentools === "home" || data.owentools === "minimize") home(pane, data.home, data.find);
    if (data.owentools === "back") history.back();
    if (data.owentools === "open") open(pane, data.to, data.fresh);
    if (data.owentools === "preload") preload(pane, data.to);
    if (data.owentools === "forget") { const old = kept(data.to); if (old) { aside.splice(aside.indexOf(old), 1); drop(old); } }
  });

  /* ---------- the divider ---------- */
  const portrait = matchMedia("(orientation: portrait)");
  const divider = document.createElement("div");
  divider.className = "divider";
  divider.tabIndex = 0;
  divider.setAttribute("role", "separator");
  divider.setAttribute("aria-label", "Resize the two sides");
  divider.innerHTML = `<div class="closers">
    <button type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3zM12 5v14M5.8 10.3l3.4 3.4M9.2 10.3l-3.4 3.4"/></svg></button>
    <button type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3zM12 5v14M14.8 10.3l3.4 3.4M18.2 10.3l-3.4 3.4"/></svg></button>
  </div>`;
  const closers = [...divider.querySelectorAll("button")];
  // Between them: change the two sides round. Nothing reloads, and each page keeps its size.
  const swapper = document.createElement("button");
  swapper.type = "button";
  swapper.title = "Swap the two sides";
  swapper.setAttribute("aria-label", swapper.title);
  swapper.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.500h15l-3.500-3.500M20 15.500H5l3.500 3.500"/></svg>`;
  swapper.addEventListener("click", () => { setRatio(100 - ratio); go([shown[1], shown[0]]); });
  closers[0].after(swapper);
  document.body.append(divider);
  function showClosers() { // once, so it is clear how to close a side
    divider.classList.add("is-new");
    setTimeout(() => divider.classList.remove("is-new"), 2500);
  }
  function setRatio(value) {
    ratio = Math.min(85, Math.max(15, value));
    document.body.style.setProperty("--at", ratio);
  }
  divider.addEventListener("pointerdown", (event) => {
    if (event.target.closest(".closers") || event.button) return;
    divider.setPointerCapture(event.pointerId);
    document.body.classList.add("is-dragging");
  });
  divider.addEventListener("pointermove", (event) => {
    if (!document.body.classList.contains("is-dragging")) return;
    setRatio(portrait.matches ? event.clientY / innerHeight * 100 : event.clientX / innerWidth * 100);
  });
  divider.addEventListener("lostpointercapture", () => { document.body.classList.remove("is-dragging"); update(); });
  divider.addEventListener("dblclick", (event) => { if (!event.target.closest(".closers")) { setRatio(50); update(); } });
  divider.addEventListener("keydown", (event) => {
    const step = { ArrowLeft: -5, ArrowUp: -5, ArrowRight: 5, ArrowDown: 5 }[event.key];
    if (!step || event.target !== divider) return;
    event.preventDefault();
    setRatio(ratio + step);
    update();
  });
  closers.forEach((button, i) => button.addEventListener("click", () => close(shown[i])));
  portrait.addEventListener("change", () => update());
  // Clicking the frame itself (the divider aside) must not leave the page without the keyboard.
  addEventListener("focus", () => { if (document.activeElement === document.body) shown[0]?.frame.focus(); });

  /* ---------- as an app, and without a connection ---------- */
  if (!disk) {
    for (const [rel, file] of [["manifest", "manifest.json"], ["apple-touch-icon", "shared/icons/app-180.png"]]) {
      document.head.append(Object.assign(document.createElement("link"), { rel, href: new URL(file, root).href }));
    }
    document.head.append(tint);
    const offline = Object.assign(document.createElement("div"), { className: "offline", textContent: "No connection. What you have open still works." });
    offline.setAttribute("role", "status");
    let fading = 0;
    const check = () => {
      clearTimeout(fading);
      if (navigator.onLine) { offline.remove(); return; }
      document.body.append(offline);
      fading = setTimeout(() => offline.remove(), 7000);
    };
    addEventListener("offline", check);
    addEventListener("online", check);
    check();
  }

  /* ---------- start ---------- */
  let wanted = [location.href];
  if (SELF.test(location.pathname)) {
    const [asked, share] = location.search.slice(1).split("&at=");
    const old = new URLSearchParams(location.search); // before: ?a=<page>&b=<page>&at=<percent>
    wanted = old.has("a") ? [old.get("a"), old.get("b")].filter((page) => page !== null) : asked ? asked.split("+").slice(0, 2).map(long) : [HOME];
    setRatio(Number(old.get("at") ?? share) || 50);
  }
  // After a refresh the panes keep their names, so the browser can match Back to them.
  const last = history.state?.ot ?? [];
  display(wanted.map((page, i) => { const at = ours(page || HOME); return make(at, last[i]?.at === at ? last[i].id : undefined); }));
  if (shown.length > 1) showClosers();
  update();
})();
