/* What the three video tools share: talking to the media helper, and the browser video library. */
const Media = (() => {
  const API = "/tools/media-helper/api/", local = ["127.0.0.1", "localhost"].includes(location.hostname);
  const NEEDS = "This part needs OwenTools running on your computer. Open it with “Start OwenTools”.";
  async function ask(path, body) {
    if (!local) throw Error(NEEDS);
    let r; try { r = await fetch(API + path, body === undefined ? {} : { method: "POST", headers: body instanceof Blob ? {} : { "Content-Type": "application/json" }, body: body instanceof Blob ? body : JSON.stringify(body) }); } catch { throw Error("The OwenTools server isn't answering. Check that its window is still open."); }
    const j = await r.json().catch(() => ({})); if (!r.ok || j.ok === false) throw Error(j.error || "The video helper had a problem. Restart OwenTools and try again."); return j;
  }
  async function wait(started, tell = () => {}) { for (;;) { await new Promise((r) => setTimeout(r, 600)); const j = await ask(`job?id=${started.job}`); if (j.state === "ready") return j; if (j.state === "failed") throw Error(j.error); tell(j.done, j.note); } }
  const bring = async (what, tell) => wait(await ask("fetch", what), tell);
  const convert = async (file, tell) => { tell?.(0, "Sending the file"); return wait(await ask("convert", file), tell); };
  const time = (s, fine) => { s = Math.max(0, s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = fine ? (Math.floor(s * 10) / 10 % 60).toFixed(1).padStart(4, "0") : String(Math.floor(s % 60)).padStart(2, "0"); return `${h ? `${h}:${String(m).padStart(2, "0")}` : m}:${x}`; };
  let bunny; const lib = () => bunny ||= import("https://cdn.jsdelivr.net/npm/mediabunny@1.66.8/dist/bundles/mediabunny.min.mjs").catch(() => { bunny = null; throw Error("The video library did not load. Check your connection and try again."); });
  const save = (blob, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
  return { local, NEEDS, ask, bring, convert, time, lib, save };
})();
