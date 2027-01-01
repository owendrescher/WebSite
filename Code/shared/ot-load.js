// Smooth loading for every owentools page. Goes first in <head>, without defer:
//   <script src="../shared/ot-load.js"></script>
// Opened by itself, a page is first put inside the frame of shared/ot-shell.js, where tools can be opened,
// split and minimized without reloading. In there, the page before stays on screen until this one is
// laid out, then they cross-fade.
(() => {
  // "/math-quiz" without its last slash would look for the tool's files in the wrong place.
  if (/^https?:$/.test(location.protocol) && /^\/(?!split$)[^/.]+$/.test(location.pathname)) {
    location.replace(`${location.pathname}/${location.search}${location.hash}`);
    return;
  }
  const script = document.currentScript;
  const root = document.documentElement;
  const site = new URL("../", script.src);
  const framed = window.parent !== window;
  if (!framed) {
    const isSplit = /\/split(\.html|\/)?$/.test(location.pathname);
    if (location.protocol === "file:" && !isSplit) {
      // From disk a page can't be reached through another page's address, so go through split.html.
      const code = (text) => text.replace(/[%+&#~]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
      const path = location.pathname.slice(site.pathname.length).replace(/[+&~]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
      location.replace(`${new URL("split.html", site)}?${path}${code(location.search)}${location.hash && `~${code(location.hash.slice(1))}`}`);
      return;
    }
    // Start over as the frame, which opens this same address inside itself. The rest of this page becomes
    // plain hidden text, so none of it runs. (Not window.stop(): browsers never show a tab icon after that.)
    root.style.background = "#050b13";
    document.write("<plaintext hidden>");
    const shell = new URL("shared/ot-shell.js?v=4", site).href;
    setTimeout(() => {
      document.open();
      document.write(`<!DOCTYPE html><html lang="en" style="background:#050b13"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><script src="${shell}"><\/script></body></html>`);
      document.close();
    });
    return;
  }
  const start = performance.now();
  const LONGEST = 1500; // never hold a page back longer than this
  const SETTLE = 400;   // or this long after its own scripts have run
  const QUIET = 30;     // ready once nothing has been added for this long

  // The site's colours, from the launcher page last used.
  let page;
  try { page = sessionStorage.getItem("owentools-page"); } catch { /* storage blocked: blue */ }
  const [accent, high] = {
    languages: ["#ffa157", "#d9600f"],
    library: ["#ff9db0", "#b73350"],
    world: ["#6fe3b4", "#17936b"],
    workshop: ["#f3d568", "#a8851a"],
  }[page] ?? ["#7cc4ff", "#2f7fc4"];

  // Lets a minimized page go quiet and pick up again (ot-corner.js).
  const contexts = new Set();
  for (const name of ["AudioContext", "webkitAudioContext"]) {
    const Real = window[name];
    if (Real) window[name] = class extends Real { constructor(...options) { super(...options); contexts.add(this); } };
  }
  let slept = [];
  window.owentoolsSound = {
    sleep() {
      slept = [...contexts].filter((one) => one.state === "running");
      slept.forEach((one) => one.suspend());
      for (const media of document.querySelectorAll("audio, video")) if (!media.paused) { media.pause(); slept.push(media); }
      window.speechSynthesis?.cancel();
    },
    wake() {
      for (const one of slept) (one.resume?.() ?? one.play?.())?.catch?.(() => {});
      slept = [];
    }
  };

  // In a pane of the frame (not a preview inside another page).
  let named = window.name.startsWith("owentools-pane-");
  try { named ||= "otPane" in window.frameElement.dataset; } catch { /* another site, or opened from disk */ }
  if (named) {
    // While a page is put aside its animation stops, and carries on from there afterwards.
    const frame = window.requestAnimationFrame.bind(window), cancel = window.cancelAnimationFrame.bind(window);
    let held = null, ticket = -1;
    window.requestAnimationFrame = (run) => {
      if (!held) return frame(run);
      held.set(ticket, run);
      return ticket--;
    };
    window.cancelAnimationFrame = (id) => { if (id < 0) held?.delete(id); else cancel(id); };
    addEventListener("message", ({ source, data }) => {
      if (source !== parent) return;
      if (data?.owentools === "sleep" && !held) { held = new Map(); window.owentoolsSound.sleep(); }
      if (data?.owentools === "wake" && held) {
        const waiting = held;
        held = null;
        for (const run of waiting.values()) frame(run);
        window.owentoolsSound.wake();
      }
    });
    // The frame keeps the address bar and the tab's name up to date.
    const moved = () => parent.postMessage({ owentools: "moved", at: 1, here: location.href, title: document.title, icon: document.querySelector('link[rel~="icon"]')?.href }, "*");
    for (const name of ["pushState", "replaceState"]) {
      const real = history[name];
      history[name] = function (...details) { real.apply(this, details); moved(); };
    }
    addEventListener("hashchange", moved);
    addEventListener("popstate", moved);
  }

  const style = document.createElement("style");
  // Tools with their own scroll bar colours keep them: these rules come first and are easy to override.
  style.textContent = `
    :root { --ot-accent: ${accent}; --ot-high: ${high}; }
    * { scrollbar-width: thin; scrollbar-color: var(--ot-high) transparent; }
    @view-transition { navigation: auto; }
    @keyframes ot-out { to { opacity: 0; } }
    @keyframes ot-in { from { opacity: 0; } }
    html.ot-loading:not(.ot-arriving) body { opacity: 0 !important; }
    html.ot-fade body { animation: ot-in .12s ease-out; }
    ::view-transition-group(root) { animation: none; }
    ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
    ::view-transition-old(root) { z-index: 1; mix-blend-mode: normal; animation: ot-out .12s ease-out both; }
    html.ot-loading::view-transition-old(root) { animation-play-state: paused; }
    @media (prefers-reduced-motion: reduce) {
      @view-transition { navigation: none; }
      html.ot-fade body { animation: none; }
    }`;
  script.after(style);
  root.classList.add("ot-loading");

  addEventListener("pagereveal", (event) => {
    if (!event.viewTransition || !root.classList.contains("ot-loading")) return;
    root.classList.add("ot-arriving");
    event.viewTransition.finished.finally(() => root.classList.remove("ot-arriving"));
  });

  let done = false;
  function ready() {
    if (done) return;
    done = true;
    watch.disconnect();
    if (!root.classList.contains("ot-arriving") && !named) {
      root.classList.add("ot-fade");
      setTimeout(() => root.classList.remove("ot-fade"), 300);
    }
    root.classList.remove("ot-loading");
    performance.mark("ot-ready");
    if (named) parent.postMessage({ owentools: "ready", at: 1, here: location.href, title: document.title, icon: document.querySelector('link[rel~="icon"]')?.href }, "*");
  }

  let changed = start;
  const watch = new MutationObserver(() => { changed = performance.now(); });
  watch.observe(root, { childList: true, subtree: true });
  setTimeout(ready, LONGEST);

  document.addEventListener("DOMContentLoaded", () => {
    setTimeout(ready, SETTLE);
    let calm = 0;
    (function settle() {
      void document.body.offsetHeight; // laying the page out makes the browser ask for its fonts
      const busy = performance.now() - changed < QUIET || document.fonts?.status === "loading";
      calm = busy ? 0 : calm + 1;
      if (calm > 1) ready(); else setTimeout(settle, 16);
    })();
  });
})();
