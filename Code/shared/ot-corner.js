// The same corner buttons on every owentools page.
//   top left:     "ot", back to the launcher page you came from
//   top right:    minimize (back to the launcher, which can bring this page back where you left it), and
//                 split the screen (split.html). Inside a split, the second one closes that side instead.
//   bottom right: sign in
// They stay out of the way until the pointer gets near that corner of the page.
// A finger can't hover, so touch screens get a small "ot" tab on the left edge instead: tap it for the
// launcher, hold it for the other buttons, slide it up or down if it is in the way.
// Add to a page with:  <script src="../shared/ot-corner.js" defer></script>
// The five launcher pages add data-launcher: sign in only.
(() => {
  const script = document.currentScript;
  // In the frame of shared/ot-shell.js, which is where owentools pages normally are.
  let pane = window.parent !== window && window.name.startsWith("owentools-pane-");
  try { pane ||= "otPane" in window.frameElement.dataset; } catch { /* not in a frame, or opened from disk */ }
  if (window.top !== window.self && !pane) return; // previews inside other pages
  const root = new URL("../", script.src);
  const onLauncher = "launcher" in script.dataset;

  // Opened from disk, addresses need the file names.
  const disk = location.protocol === "file:";
  const folder = (path) => path + (disk ? "index.html" : "");
  let home = folder("");
  try {
    const page = sessionStorage.getItem("owentools-page");
    if (["languages", "library", "world", "workshop"].includes(page)) home = folder(`${page}/`);
  } catch { /* storage blocked: the front page */ }
  home = new URL(home, root).href;

  const icon = (path) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;

  // Outside <body> and in a shadow root, so page styles and scripts can't disturb it, or it them.
  const host = document.createElement("ot-corner");
  host.style.cssText = "all:initial;position:fixed;inset:0;width:auto;height:auto;pointer-events:none;z-index:2147483647";
  const shadow = host.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>
      .corner {
        position: absolute; display: flex; overflow: hidden;
        background: #0a0d13; border: 0 solid rgb(255 255 255 / .22);
        opacity: 0; transition: opacity .14s, transform .14s;
      }
      .home { top: 0; left: 0; border-width: 0 1px 1px 0; border-radius: 0 0 16px 0; transform: translate(-10px, -10px); }
      .tools { top: 0; right: 0; border-width: 0 0 1px 1px; border-radius: 0 0 0 16px; transform: translate(10px, -10px); }
      .account { bottom: 0; right: 0; border-width: 1px 0 0 1px; border-radius: 16px 0 0 0; transform: translate(10px, 10px); }
      .corner.is-open, .corner:focus-within { opacity: 1; transform: none; pointer-events: auto; }
      a, button {
        box-sizing: border-box; min-width: 44px; height: 44px; padding: 0; margin: 0; border: 0; cursor: pointer;
        display: flex; align-items: center; justify-content: center; gap: 8px;
        color: #f5f8fb; background: none; font: 800 15px/1 system-ui, sans-serif; letter-spacing: .02em; text-decoration: none;
      }
      a:hover, button:hover { background: color-mix(in srgb, var(--ot-accent, #7cc4ff) 26%, transparent); }
      a:focus-visible, button:focus-visible { outline: 3px solid var(--ot-accent, #7cc4ff); outline-offset: -3px; }
      svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
      .account button { padding: 0 16px 0 14px; font-weight: 600; font-size: 14px; letter-spacing: 0; }
      .dot { width: 8px; height: 8px; border-radius: 50%; background: #7d899b; }
      [data-state="signed-in"] .dot { background: #4ade80; }
      [data-state="working"] .dot { background: var(--ot-accent, #7cc4ff); }
      [data-state="error"] .dot { background: #f87171; }
      .grip { position: absolute; left: 0; top: var(--y, 60%); display: flex; align-items: center; translate: 0 -50%; opacity: .5; transition: opacity .2s, translate .2s; pointer-events: auto; }
      .grip[hidden] { display: none; }
      .grip.is-awake { opacity: 1; }
      .grip.is-typing { translate: -40px -50%; }
      .grip button { min-width: 0; width: 32px; height: 56px; padding: 0 8px 0 0; background: none; touch-action: none; -webkit-tap-highlight-color: transparent; -webkit-touch-callout: none; user-select: none; }
      .grip button span { display: grid; place-items: center; width: 24px; height: 44px; font-size: 12px; background: #0a0d13; border: 1px solid rgb(255 255 255 / .3); border-left: 0; border-radius: 0 12px 12px 0; }
      .grip p { margin: 0; padding: 9px 12px; border-radius: 10px; color: #f5f8fb; background: #0a0d13; border: 1px solid rgb(255 255 255 / .22); font: 500 13px/1.3 system-ui, sans-serif; }
      @media (hover: none), (pointer: coarse) {
        .corner a, .corner button { min-width: 36px; height: 36px; font-size: 13px; } svg { width: 17px; height: 17px; }
        .account button { padding: 0 12px; font-size: 13px; }
      }
      @media (prefers-reduced-motion: reduce) { .corner, .grip { transition: none; } }
      @media print { .corner, .grip { display: none; } }
    </style>
    ${onLauncher ? "" : `
    <div class="corner home"><a href="${home}" aria-label="Back to owentools" title="Back to owentools">ot</a></div>
    <div class="corner tools">
      <button class="minimize" type="button" aria-label="Minimize, and keep my place" title="Minimize, and keep my place">${icon("M6 17h12")}</button>
      <a class="tab" href="${new URL(disk ? "split.html" : "split", root)}"></a>
    </div>
    <div class="grip" hidden><button type="button" aria-label="Back to owentools. Hold for more."><span>ot</span></button></div>`}
    <div class="corner account"><button type="button" aria-haspopup="dialog"><span class="dot"></span><span class="status">Sign in</span></button></div>`;
  document.documentElement.append(host);
  const $ = (selector) => shadow.querySelector(selector);

  const SEALED = "canvas, video, iframe, img"; // nothing can be placed inside these

  // Put an element above everything on the page: in the browser's top layer, and last in it, so no layer,
  // pop-up or fullscreen view covers it. While a modal dialog is open only things inside it can be clicked.
  function lift(element) {
    // The same goes for a fullscreen element.
    const full = document.fullscreenElement;
    const parent = [...document.querySelectorAll("dialog:modal")].pop()
      ?? (full && !full.matches(SEALED) ? full : document.documentElement);
    if (element.parentNode !== parent) parent.append(element);
    if (!element.showPopover) return;
    element.popover = "manual";
    if (element.matches(":popover-open")) element.hidePopover();
    element.showPopover();
  }

  function goHome(find = false) {
    show("home", false);
    if (pane) parent.postMessage({ owentools: "home", home, find }, "*"); else location.href = home;
  }

  /* ---------- top right: split or close ---------- */
  const address = () => location.href.slice(root.href.length); // this page, exactly where it is now
  if (!onLauncher) {
    const tab = $(".tab");
    const label = (text, path) => { tab.title = text; tab.setAttribute("aria-label", text); tab.innerHTML = icon(path); };
    const split = () => label("Split the screen", "M3 5h18v14H3zM12 5v14M16.5 9.5v5M14 12h5");
    let closes = false;
    split();
    tab.addEventListener("click", (event) => {
      if (pane) {
        event.preventDefault();
        parent.postMessage({ owentools: closes ? "close" : "split" }, "*");
        return;
      }
      // split.html explains this form: split?math-quiz+home
      const [, path, query = "", hash = ""] = address().match(/^([^?#]*)(\?[^#]*)?(#.*)?$/);
      const code = (text) => text.replace(/[%+&#~]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
      const page = path.replace(/^([^/]+)\/$/, "$1").replace(/[+&~]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
      tab.href = `${new URL(disk ? "split.html" : "split", root)}?${page}${code(query)}${hash && `~${code(hash.slice(1))}`}+home`;
    });

    /* ---------- top right: minimize ---------- */
    // The launcher lists minimized pages (app.js) from "owentools-minimized".
    const pathOf = (at) => at.split(/[?#]/)[0];
    $(".minimize").addEventListener("click", () => {
      const scrolled = [document.scrollingElement, ...document.querySelectorAll("body *")]
        .filter((element) => element && (element.scrollTop > 0 || element.scrollLeft > 0)).slice(0, 12)
        .map((element) => [pathTo(element), element.scrollLeft, element.scrollTop]);
      const record = { at: address(), title: document.title, scrolled, entry: pane ? null : window.navigation?.currentEntry?.key };
      try {
        const others = JSON.parse(localStorage.getItem("owentools-minimized") || "[]").filter((one) => pathOf(one.at) !== pathOf(record.at));
        localStorage.setItem("owentools-minimized", JSON.stringify([record, ...others].slice(0, 6)));
      } catch { /* storage blocked: it just closes */ }
      if (pane) {
        show("tools", false);
        parent.postMessage({ owentools: "minimize", at: record.at, home }, "*");
      } else {
        location.href = home;
      }
    });
    // Where an element is, to find it again after a reload.
    function pathTo(element) {
      if (element === document.scrollingElement) return "";
      const steps = [];
      for (let one = element; one && one !== document.body; one = one.parentElement) {
        if (one.id) { steps.unshift(`#${CSS.escape(one.id)}`); break; }
        steps.unshift(`${one.localName}:nth-child(${[...one.parentElement.children].indexOf(one) + 1})`);
      }
      return steps.join(" > ");
    }
    // Brought back from the launcher by a fresh load: scroll to where it was, as soon as there is room to.
    try {
      const record = JSON.parse(sessionStorage.getItem("owentools-restore") || "null");
      if (record && pathOf(record.at) === pathOf(address())) {
        sessionStorage.removeItem("owentools-restore");
        let left = record.scrolled ?? [];
        const until = performance.now() + 4000;
        const stop = () => { left = []; };
        for (const kind of ["wheel", "pointerdown", "keydown"]) addEventListener(kind, stop, { capture: true, once: true, passive: true });
        (function scroll() {
          left = left.filter(([path, x, y]) => {
            const element = path ? document.querySelector(path) : document.scrollingElement;
            element?.scrollTo({ left: x, top: y, behavior: "instant" });
            return !element || Math.abs(element.scrollTop - y) > 2 || Math.abs(element.scrollLeft - x) > 2;
          });
          if (left.length && performance.now() < until) setTimeout(scroll, 60);
        })();
      }
    } catch { /* nothing to restore */ }

    if (pane) {
      addEventListener("message", (event) => {
        if (event.source !== parent) return;
        if (event.data?.owentools !== "panes") return;
        closes = event.data.count > 1;
        if (closes) label("Close this side", "M6 6l12 12M18 6L6 18"); else split();
      });
      parent.postMessage({ owentools: "hello" }, "*");
      $(".home a").addEventListener("click", (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        goHome();
      });
      // Ctrl+K: find another tool. A page with its own Ctrl+K keeps it.
      addEventListener("keydown", (event) => {
        if (event.key.toLowerCase() !== "k" || !(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey || event.defaultPrevented) return;
        event.preventDefault();
        goHome(true);
      });
      // Other websites usually refuse to open inside a frame, so give them a tab.
      addEventListener("click", (event) => {
        const link = event.target instanceof Element && event.target.closest("a[href]");
        if (link && /^https?:$/.test(link.protocol) && link.origin !== location.origin && !link.target) {
          link.target = "_blank";
          link.rel = "noopener";
        }
      }, true);
    }
  }

  /* ---------- bottom right: sign in ---------- */
  // shared/owentools-sync.js does the work. Tools that sync load it themselves; elsewhere it loads on demand.
  const account = $(".account");
  let alarm = false;
  const menuOpen = () => Boolean(window.OwenToolsSync?.menuOpen?.());
  function status(state, text) {
    account.dataset.state = state;
    $(".status").textContent = text;
  }
  try { if (localStorage.getItem("owentools-auth-session")) status("signed-in", "Signed in"); } catch { /* storage blocked */ }
  addEventListener("owentools:account", (event) => {
    const { state, text, signedIn } = event.detail;
    status(state, text);
    // A signed-in tool that can't save says so, instead of hiding it.
    alarm = state === "error" && signedIn;
    if (alarm) show("account", true);
  });
  let loading = null;
  const load = (name) => new Promise((resolve, reject) => {
    const tag = document.createElement("script");
    tag.src = new URL(`shared/${name}`, root);
    tag.onload = resolve;
    tag.onerror = reject;
    document.head.append(tag);
  });
  function loadAccount() {
    if (window.OwenToolsSync) return Promise.resolve();
    window.OWENTOOLS_SYNC ??= { toolId: "launcher", label: "owentools", loginOnly: true, resetTo: new URL(folder(""), root).href };
    return loading ??= load("supabase-config.js?v=20260510f").then(() => load("owentools-sync.js?v=20261222a"));
  }
  account.querySelector("button").addEventListener("click", async () => {
    try {
      await loadAccount();
      const menu = document.querySelector(".owentools-sync");
      if (menu) lift(menu);
      window.OwenToolsSync.toggleMenu();
    } catch {
      loading = null;
      status("error", "Offline");
    }
  });
  addEventListener("owentools:account-closed", () => show("account", false));

  /* ---------- coming and going ---------- */
  function show(name, open) {
    const corner = $(`.${name}`);
    if (!corner || corner.classList.contains("is-open") === open) return;
    if (open) lift(host);
    corner.classList.toggle("is-open", open);
    const entry = corners.find((one) => one.corner === corner);
    if (entry) entry.next = open;
  }
  const corners = ["home", "tools", "account"].filter((name) => $(`.${name}`))
    .map((name) => ({ name, corner: $(`.${name}`), right: name !== "home", bottom: name === "account", timer: 0, next: false }));

  /* ---------- touch screens ---------- */
  // Some phones claim they can hover, so go by the finger as well: the first touch counts too.
  let touch = false;
  const grip = $(".grip");
  const atTop = () => show("account", scrollY < 40 || menuOpen());
  function setTouch(on) {
    if (touch === on) return;
    touch = on;
    if (!grip) { // the launcher: only sign in, at the top of the page
      if (on) { addEventListener("scroll", atTop, { passive: true }); atTop(); } else removeEventListener("scroll", atTop);
      return;
    }
    grip.hidden = !on;
    if (on) { lift(host); wakeGrip(); }
  }
  let dozing = 0;
  function wakeGrip(time = 2500) {
    grip.classList.add("is-awake");
    clearTimeout(dozing);
    dozing = setTimeout(() => grip.classList.remove("is-awake"), time);
  }
  let closing = 0;
  function showMore(open) {
    clearTimeout(closing);
    show("tools", open);
    show("account", open || alarm || menuOpen());
    if (open) closing = setTimeout(() => showMore(false), 6000);
  }
  if (grip) {
    const tab = grip.querySelector("button");
    const place = (y) => grip.style.setProperty("--y", `${Math.min(90, Math.max(10, y))}%`);
    try { const y = parseFloat(localStorage.getItem("owentools-tab-y")); if (y) place(y); } catch { /* storage blocked */ }
    let from = null, holding = 0, used = false; // used: this touch moved the tab or opened the rest, so it isn't a tap
    tab.addEventListener("pointerdown", (event) => {
      if (event.button) return;
      tab.setPointerCapture(event.pointerId);
      from = { x: event.clientX, y: event.clientY };
      used = false;
      wakeGrip();
      holding = setTimeout(() => { used = true; showMore(true); }, 450);
    });
    tab.addEventListener("pointermove", (event) => {
      if (!from) return;
      if (!from.sliding && Math.abs(event.clientY - from.y) < 10) return;
      from.sliding = used = true;
      clearTimeout(holding);
      wakeGrip();
      place(event.clientY / innerHeight * 100);
    });
    const release = () => {
      clearTimeout(holding);
      if (from?.sliding) try { localStorage.setItem("owentools-tab-y", parseFloat(grip.style.getPropertyValue("--y"))); } catch { /* storage blocked */ }
      from = null;
    };
    tab.addEventListener("pointerup", release);
    tab.addEventListener("pointercancel", release);
    tab.addEventListener("contextmenu", (event) => event.preventDefault());
    tab.addEventListener("click", () => { if (used) used = false; else goHome(); });
    // A tap on the page puts the other buttons away again.
    addEventListener("pointerdown", (event) => { if (touch && event.target !== host) showMore(false); }, { capture: true, passive: true });
    // Out of the way while typing.
    const typing = () => grip.classList.toggle("is-typing", Boolean(document.activeElement?.matches("textarea, [contenteditable=''], [contenteditable=true], input:not([type=button], [type=checkbox], [type=radio], [type=range], [type=submit], [type=color], [type=file])")));
    addEventListener("focusin", typing);
    addEventListener("focusout", () => setTimeout(typing));
    // A pop-up that opens later would cover it.
    setInterval(() => {
      if (!touch || document.hidden) return;
      const top = [...document.querySelectorAll("dialog:modal")].pop();
      if (!host.isConnected || (top ? !top.contains(host) : host.parentNode.localName === "dialog")) lift(host);
    }, 700);
  }
  addEventListener("pointerdown", ({ pointerType }) => { if (pointerType === "touch") setTouch(true); }, { capture: true, passive: true });
  addEventListener("pointermove", ({ pointerType, movementX, movementY }) => { if (pointerType === "mouse" && (movementX || movementY)) setTouch(false); }, { capture: true, passive: true });
  if (matchMedia("(hover: none), (pointer: coarse)").matches) {
    setTouch(true);
    // Once per phone, say what the tab does.
    try {
      if (grip && !localStorage.getItem("owentools-tab-seen")) {
        localStorage.setItem("owentools-tab-seen", "1");
        const tip = Object.assign(document.createElement("p"), { textContent: "Tap for the menu, hold for more" });
        grip.append(tip);
        wakeGrip(5000);
        setTimeout(() => tip.remove(), 5000);
      }
    } catch { /* storage blocked: skip the tip */ }
  }

  const CORNER = 56; // how close to the corner opens a button, whatever the page has there
  const EXIT = 110;  // leaving the page this close to the corner opens it too, for quick flicks
  const MARGIN = 14; // how far past the button before it closes
  const away = (entry, x, y) => [entry.right ? innerWidth - x : x, entry.bottom ? innerHeight - y : y];

  function wants(entry, x, y) {
    const [dx, dy] = away(entry, x, y);
    if (entry.name === "account" && (alarm || menuOpen())) return true;
    return Math.max(dx, dy) <= CORNER || (entry.corner.classList.contains("is-open")
      && dx <= entry.corner.offsetWidth + MARGIN && dy <= entry.corner.offsetHeight + MARGIN);
  }
  function plan(entry, open, wait = open ? 25 : 350) {
    if (entry.next === open) return;
    entry.next = open;
    clearTimeout(entry.timer);
    entry.timer = setTimeout(() => show(entry.name, open), wait);
  }
  function follow(event, left = 0, top = 0) {
    if (touch || event.pointerType === "touch" || event.buttons) return; // not while dragging or drawing
    for (const entry of corners) plan(entry, wants(entry, event.clientX + left, event.clientY + top));
  }
  addEventListener("pointermove", follow, { capture: true, passive: true });
  // A frame inside the page keeps the pointer to itself, so listen in there too.
  const heard = new WeakSet();
  addEventListener("pointerover", ({ target }) => {
    if (target?.localName !== "iframe") return;
    try {
      const inside = target.contentWindow;
      if (heard.has(inside.document)) return;
      heard.add(inside.document);
      inside.addEventListener("pointermove", (event) => {
        const box = target.getBoundingClientRect();
        follow(event, box.left + target.clientLeft, box.top + target.clientTop);
      }, { capture: true, passive: true });
    } catch { /* another website's frame */ }
  }, { capture: true, passive: true });
  // A game that was holding the pointer lets go: show where the buttons are.
  document.addEventListener("pointerlockchange", () => { if (!document.pointerLockElement) hint(); });
  // A quick flick often overshoots the page. Show the button for a moment, so there is time to come back to it.
  document.documentElement.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "touch") return;
    for (const entry of corners) {
      if (entry.name === "account" && (alarm || menuOpen())) continue;
      const near = !event.buttons && Math.max(...away(entry, event.clientX, event.clientY)) <= EXIT;
      if (near) show(entry.name, true);
      entry.next = near || entry.next;
      plan(entry, false, near ? 1200 : 350);
    }
  });
  // Back from the browser's memory (after minimize): start closed.
  addEventListener("pageshow", (event) => { if (event.persisted) corners.forEach(({ name }) => show(name, false)); });

  // Back from a password-reset email.
  if (/type=recovery|access_token=/.test(location.hash) && !document.querySelector('script[src*="owentools-sync.js"]')) {
    loadAccount().then(() => window.OwenToolsSync.toggleMenu(true), () => {});
  }

  // Over a fullscreen canvas or video the buttons show, but the browser sends clicks to what is underneath.
  addEventListener("click", (event) => {
    if (!document.fullscreenElement?.matches(SEALED)) return;
    const button = [...shadow.querySelectorAll(".is-open a, .is-open button, .grip:not([hidden]) button")].find((one) => {
      const box = one.getBoundingClientRect();
      return event.clientX >= box.left && event.clientX < box.right && event.clientY >= box.top && event.clientY < box.bottom;
    });
    if (!button || event.composedPath().includes(button)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    document.exitFullscreen().finally(() => button.click());
  }, true);
  function hint() {
    if (touch) return;
    for (const entry of corners) {
      show(entry.name, true);
      clearTimeout(entry.timer);
      entry.timer = setTimeout(() => { if (!(entry.name === "account" && (alarm || menuOpen()))) show(entry.name, false); }, 1800);
    }
  }
  // Once per tab, show where they are.
  try {
    const seen = onLauncher ? "owentools-corner-seen-home" : "owentools-corner-seen";
    if (!sessionStorage.getItem(seen)) {
      sessionStorage.setItem(seen, "1");
      hint();
    }
  } catch { /* storage blocked: skip the hint */ }
})();
