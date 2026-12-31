/*
 * What is playing, for the hosted site, where the Windows program behind the local version isn't there.
 * It answers the same requests as that program (/api/state, /api/now, /api/control ...), so app.js
 * treats both alike. Two ways to know the song:
 *
 *   a song picked from the search, or pasted, which runs on a clock of its own
 *   Spotify's Web API, after signing in (https://developer.spotify.com, authorization code with PKCE)
 *
 * Signing in needs the Client ID of a Spotify app. It is not a secret: put it in CLIENT_ID to have it
 * on every device, or paste it on the page to keep it in that browser only.
 */
(function (global) {
  "use strict";

  const CLIENT_ID = "";

  const BASE = "browser:";
  const API = "https://api.spotify.com/v1/me/player";
  const TOKEN_URL = "https://accounts.spotify.com/api/token";
  const SCOPES = "user-read-playback-state user-read-currently-playing user-modify-playback-state";
  const KEYS = { id: "dualLyrics.spotify.clientId", token: "dualLyrics.spotify.token", pending: "dualLyrics.spotify.pending" };
  const POLL = { playing: 3000, idle: 8000, hidden: 30000 };
  const LANGUAGES = [
    ["en", "English"], ["es", "Spanish"], ["fr", "French"], ["it", "Italian"], ["de", "German"], ["pt", "Portuguese"], ["nl", "Dutch"], ["sv", "Swedish"],
    ["pl", "Polish"], ["tr", "Turkish"], ["ru", "Russian"], ["uk", "Ukrainian"], ["ar", "Arabic"], ["hi", "Hindi"], ["vi", "Vietnamese"], ["ja", "Japanese"], ["ko", "Korean"], ["zh", "Chinese"]
  ].map(([code, label]) => ({ code, label }));

  const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const write = (key, value) => {
    try { if (value == null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked */ }
  };

  let targetLanguage = "en";
  let source = read(KEYS.token) ? "spotify" : "picked";
  let picked = null;  // { track, position, at, playing }
  let spotify = null; // the same, as of Spotify's last answer
  let problem = "";
  let timer = 0;
  let asking = false;
  let askAgain = false;
  let waitUntil = 0;
  let premium = true; // until Spotify says otherwise

  const changed = () => global.dispatchEvent(new Event("dual-lyrics-source"));
  const current = () => (source === "spotify" ? spotify : picked);
  const positionOf = (one) => {
    const at = one.position + (one.playing ? Date.now() - one.at : 0);
    return Math.max(0, one.track.endTimeMs ? Math.min(at, one.track.endTimeMs) : at);
  };

  function snapshot() {
    const one = current();
    if (!one) return null;
    if (source === "picked" && one.playing && one.track.endTimeMs && positionOf(one) >= one.track.endTimeMs) {
      Object.assign(one, { playing: false, position: 0, at: Date.now() });
    }
    return {
      ...one.track,
      playbackStatus: one.playing ? "Playing" : "Paused",
      positionMs: Math.round(positionOf(one)),
      lastUpdatedIso: new Date().toISOString(),
      controls: one.controls
    };
  }

  /* ---------- a picked song ---------- */

  let count = 0;
  function pick({ title, artist = "", album = "", durationMs = 0, lyrics = null }) {
    count += 1;
    source = "picked";
    clearTimeout(timer);
    picked = {
      track: { trackKey: `picked-${count}-${title}`, title, artist, album, sourceApp: "browser", artworkUrl: "", endTimeMs: durationMs, ownLyrics: lyrics },
      position: 0,
      at: Date.now(),
      playing: false,
      controls: { toggle: true, seek: true, next: false, previous: false, shuffle: false, repeat: false }
    };
    changed();
  }

  /** Songs LRCLIB has lyrics for: timed ones first, one entry for each song. */
  async function search(words, signal) {
    const response = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(words)}`, { signal });
    if (!response.ok) throw new Error(`The lyrics search answered ${response.status}`);
    const { looseKey, parseLrc, isDoubled } = global.DualLyricsPipeline._internal;
    const wanted = looseKey(words).split(" ");
    const seen = new Map();
    for (const item of await response.json()) {
      if (item.instrumental || !(item.syncedLyrics || item.plainLyrics)) continue;
      const title = looseKey(item.trackName), artist = looseKey(item.artistName), all = ` ${title} ${artist} `;
      // Words the title doesn't need, such as the singer's name again.
      const singer = artist.split(" ");
      const extra = title.split(" ").filter((word) => !wanted.includes(word) || singer.includes(word)).length;
      const score = wanted.filter((word) => all.includes(` ${word} `)).length * 10 + (item.syncedLyrics ? 6 : 0) - extra * 2 - (artist ? 0 : 20) - (isDoubled(item.syncedLyrics) ? 5 : 0);
      const key = `${title}|${artist}`;
      if (!seen.has(key) || seen.get(key).score < score) seen.set(key, { score, item });
    }
    return [...seen.values()].sort((a, b) => b.score - a.score).slice(0, 8).map(({ item }) => {
      const synced = parseLrc(item.syncedLyrics);
      const plain = synced.length ? [] : String(item.plainLyrics || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
      return {
        title: item.trackName, artist: item.artistName, album: item.albumName || "", durationMs: Math.round(Number(item.duration) * 1000) || 0,
        lyrics: { mode: synced.length ? "synced" : "plain", synced, plain, provider: "lrclib" }
      };
    });
  }

  /* ---------- Spotify ---------- */

  const clientId = () => CLIENT_ID || read(KEYS.id) || "";
  const redirectUri = () => `${location.origin}/dual-lyrics/spotify.html`;
  const canSignIn = () => location.protocol === "https:" && Boolean(global.crypto?.subtle);
  const base64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

  /** Call from a click. Opens Spotify's own sign-in page; spotify.html finishes the job. */
  async function signIn(id = clientId()) {
    if (!CLIENT_ID) write(KEYS.id, id);
    // Opened before the first await, or the browser would block it as a pop-up.
    const popup = global.open("", "dual-lyrics-spotify", "width=480,height=760");
    const verifier = base64(crypto.getRandomValues(new Uint8Array(48)));
    const state = base64(crypto.getRandomValues(new Uint8Array(16)));
    write(KEYS.pending, { verifier, state, id, redirect: redirectUri() });
    const challenge = base64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
    const url = `https://accounts.spotify.com/authorize?${new URLSearchParams({
      client_id: id, response_type: "code", redirect_uri: redirectUri(), scope: SCOPES, state, code_challenge_method: "S256", code_challenge: challenge
    })}`;
    if (popup) popup.location.href = url; else global.top.location.href = url;
  }

  function signOut(message = "") {
    write(KEYS.token, null);
    premium = true;
    clearTimeout(timer);
    spotify = null;
    source = "picked";
    problem = message;
    changed();
  }

  async function freshToken() {
    const good = () => { const token = read(KEYS.token); return token && token.until - 60000 > Date.now() ? token.access : null; };
    if (good()) return good();
    const refresh = async () => {
      const token = read(KEYS.token); // another tab may have just done this
      if (good() || !token) return good();
      const response = await fetch(TOKEN_URL, { method: "POST", body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: token.refresh, client_id: token.id }) });
      if (response.status === 400 || response.status === 401) { signOut("Spotify asks you to sign in again."); return null; }
      if (!response.ok) throw new Error(`Spotify answered ${response.status}`);
      const data = await response.json();
      write(KEYS.token, { ...token, access: data.access_token, refresh: data.refresh_token || token.refresh, until: Date.now() + data.expires_in * 1000 });
      return data.access_token;
    };
    return navigator.locks ? navigator.locks.request("dual-lyrics-spotify", refresh) : refresh();
  }

  async function call(path = "", method = "GET") {
    const token = await freshToken();
    if (!token) return null;
    const response = await fetch(API + path, { method, headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (response.status === 401) { const old = read(KEYS.token); if (old) write(KEYS.token, { ...old, until: 0 }); }
    if (response.status === 429) {
      const data = await response.json().catch(() => null);
      const spent = JSON.stringify(data || "").includes("QUOTA_EXCEEDED");
      waitUntil = Date.now() + Math.max(Number(response.headers.get("Retry-After")) || 0, spent ? 600 : 10) * 1000;
      throw new Error(spent ? "Spotify’s limit for this app is used up for now." : "Spotify asked for a short pause.");
    }
    return response;
  }

  function fromSpotify(data, askedAt) {
    const item = data?.item;
    if (!item) return null;
    const off = data.actions?.disallows || {};
    const now = Date.now();
    return {
      track: {
        trackKey: `spotify-${item.uri || item.id || item.name}`,
        title: item.name,
        artist: (item.artists || []).map((one) => one.name).join(", ") || item.show?.name || "",
        album: item.album?.name || "",
        sourceApp: "Spotify",
        url: /^https:\/\/open\.spotify\.com\//.test(item.external_urls?.spotify) ? item.external_urls.spotify : "https://open.spotify.com/",
        artworkUrl: (item.album?.images || item.images || [])[0]?.url || "",
        endTimeMs: item.duration_ms || 0
      },
      position: (data.progress_ms || 0) + (data.is_playing ? (now - askedAt) / 2 : 0),
      at: now,
      playing: Boolean(data.is_playing),
      // Without Premium Spotify refuses every one of these, so they show as unavailable.
      controls: !premium ? { toggle: false, seek: false, next: false, previous: false, shuffle: false, repeat: false } : {
        toggle: true, seek: !off.seeking, next: !off.skipping_next, previous: !off.skipping_prev,
        shuffle: !off.toggling_shuffle, shuffleActive: Boolean(data.shuffle_state),
        repeat: !off.toggling_repeat_context, repeatMode: { context: "List", track: "Track" }[data.repeat_state] || "None"
      }
    };
  }

  function askIn(ms) {
    clearTimeout(timer);
    if (source === "spotify") timer = setTimeout(ask, ms);
  }

  async function ask() {
    clearTimeout(timer);
    if (source !== "spotify") return;
    if (asking) { askAgain = true; return; }
    if (waitUntil > Date.now()) { askIn(waitUntil - Date.now()); return; }
    asking = true;
    try {
      const askedAt = Date.now();
      const response = await call();
      if (source !== "spotify") return;
      if (response) {
        if (response.status !== 200 && response.status !== 204 && response.status !== 401) {
          throw new Error(response.status === 403 ? "Spotify refused this account. Add it under User Management in your Spotify app." : `Spotify answered ${response.status}`);
        }
        if (response.status !== 401) spotify = response.status === 200 ? fromSpotify(await response.json(), askedAt) : null;
        problem = "";
      }
    } catch (error) {
      problem = error instanceof TypeError ? "Couldn’t reach Spotify." : error.message;
    } finally {
      asking = false;
    }
    if (askAgain) { askAgain = false; askIn(0); return; }
    const usual = document.hidden ? POLL.hidden : spotify?.playing ? POLL.playing : POLL.idle;
    // Look again just after this song ends.
    const left = spotify?.playing && spotify.track.endTimeMs ? spotify.track.endTimeMs - positionOf(spotify) + 350 : Infinity;
    askIn(Math.max(waitUntil - Date.now(), Math.min(usual, Math.max(400, left))));
  }

  function follow() {
    if (!read(KEYS.token)) return;
    source = "spotify";
    problem = "";
    changed();
    ask();
  }

  async function control(query) {
    const one = current();
    if (!one) return { ok: false, error: "Nothing is playing" };
    const action = query.get("action"), value = query.get("value");
    const at = Math.max(0, Number(query.get("positionMs")) || 0);
    const wasPlaying = one.playing;
    if (action === "toggle") Object.assign(one, { position: positionOf(one), at: Date.now(), playing: !wasPlaying });
    if (action === "seek") Object.assign(one, { position: at, at: Date.now() });
    if (source === "picked") return { ok: true };

    const request = {
      toggle: [wasPlaying ? "/pause" : "/play", "PUT"],
      seek: [`/seek?position_ms=${Math.round(at)}`, "PUT"],
      next: ["/next", "POST"],
      previous: ["/previous", "POST"],
      shuffle: [`/shuffle?state=${value === "on"}`, "PUT"],
      repeat: [`/repeat?state=${{ list: "context", track: "track" }[value] || "off"}`, "PUT"]
    }[action];
    if (!request) return { ok: false, error: "Not available here" };
    try {
      const response = await call(...request);
      askIn(350);
      if (response?.ok) return { ok: true };
      if (response?.status === 403) {
        const reason = (await response.json().catch(() => null))?.error?.reason;
        if (reason === "PREMIUM_REQUIRED") premium = false;
        return { ok: false, error: premium ? "Spotify doesn’t allow that right now" : "Spotify only allows this with Premium" };
      }
      return { ok: false, error: response?.status === 404 ? "Open Spotify on a device first" : "Spotify ignored that" };
    } catch (error) {
      askIn(350);
      return { ok: false, error: error.message };
    }
  }

  /* ---------- the requests app.js makes ---------- */

  const settings = () => ({ targetLanguage, translationProvider: "browser", languageChoices: LANGUAGES });

  async function request(url) {
    const { pathname, searchParams } = new URL(url.slice(BASE.length), "http://x");
    if (pathname === "/api/config") return settings();
    if (pathname === "/api/preferences") { targetLanguage = searchParams.get("targetLanguage") || targetLanguage; return { ok: true, targetLanguage }; }
    if (pathname === "/api/now") return snapshot();
    if (pathname === "/api/control") return control(searchParams);
    if (pathname === "/api/state") {
      const track = snapshot();
      return { status: track ? "active" : "idle", settings: settings(), track, lyrics: { mode: "missing", synced: [], plain: [], sourceLanguage: "", translationVisible: false, provider: "" } };
    }
    throw new Error("This part needs the local version.");
  }

  // spotify.html, in its own window, has just stored a token.
  global.addEventListener("storage", (event) => {
    if (event.key !== KEYS.token) return;
    if (!event.newValue) { if (source === "spotify") signOut(); return; }
    if (!event.oldValue) follow();
  });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && source === "spotify") ask(); });

  function start() {
    problem = read("dualLyrics.spotify.problem") || "";
    write("dualLyrics.spotify.problem", null);
    if (source === "spotify") ask();
  }

  global.DualLyricsSource = {
    BASE, request, start, search, pick, signIn, signOut, follow, clientId, redirectUri, canSignIn,
    get mode() { return source; },
    get signedIn() { return Boolean(read(KEYS.token)); },
    get problem() { return problem; }
  };
})(window);
