/* One way into the labs from everywhere: a Labs menu in the header of all four Game Centers, and links between the labs. */
(() => {
  const root = new URL("../", document.currentScript.src);
  const LABS = [["HR Lab", "mlb/hr-projections.html", "Call today's home runs"], ["Goal Lab", "nhl/goal-lab.html", "Call who scores in the NHL"], ["Bucket Lab", "nba/bucket-lab.html", "Call who goes off in the NBA"]];
  const href = (path) => new URL(path, root).href, here = location.pathname;
  let menu;
  function close(back) {
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    const button = document.querySelector("[data-labs]"); button?.setAttribute("aria-expanded", "false"); if (back) button?.focus();
  }
  function open(button) {
    if (!menu) {
      menu = document.createElement("nav"); menu.className = "labs-menu"; menu.setAttribute("aria-label", "Labs"); menu.hidden = true;
      menu.innerHTML = LABS.map(([name, path, about]) => `<a href="${href(path)}">${name}<small>${about}</small></a>`).join("");
      document.body.append(menu);
    }
    menu.hidden = false; button.setAttribute("aria-expanded", "true");
    const box = button.getBoundingClientRect();
    menu.style.top = `${box.bottom + 6}px`; menu.style.left = `${Math.max(8, Math.min(box.right - menu.offsetWidth, document.documentElement.clientWidth - menu.offsetWidth - 8))}px`;
  }
  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("[data-labs]");
    if (button) { if (menu && !menu.hidden) close(); else open(button); } else if (!event.target.closest?.(".labs-menu")) close();
  });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && menu && !menu.hidden) { event.stopPropagation(); close(true); } }, true);
  addEventListener("scroll", () => close(), { passive: true }); addEventListener("resize", () => close());
  // On a lab page: the other labs, right in the header.
  function links() {
    const back = document.querySelector("header .back"); if (!back || document.querySelector(".lab-links")) return;
    const nav = document.createElement("nav"); nav.className = "lab-links"; nav.setAttribute("aria-label", "Labs");
    nav.innerHTML = LABS.map(([name, path]) => { const on = here.endsWith(path.split("/")[1]) || here.endsWith(path.split("/")[1].replace(".html", "")) || (name === "HR Lab" && here.endsWith("/home-runs")); return on ? `<span aria-current="page">${name}</span>` : `<a href="${href(path)}">${name}</a>`; }).join("");
    const style = document.createElement("style");
    style.textContent = ".lab-links{display:inline-flex;flex:none;gap:2px;padding:3px;border:1px solid rgba(255,255,255,.18);border-radius:99px;font:700 14px/1 'Bahnschrift','Roboto Condensed','Arial Narrow',sans-serif}.lab-links>*{padding:8px 12px;border-radius:99px;color:inherit;text-decoration:none;white-space:nowrap}.lab-links>a:hover{background:rgba(255,255,255,.12)}.lab-links>[aria-current]{background:rgba(255,255,255,.92);color:#10202c}header:has(>.lab-links)>:is(.wordmark,strong){display:none}";
    document.head.append(style); back.after(nav);
  }
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", links); else links();
})();
