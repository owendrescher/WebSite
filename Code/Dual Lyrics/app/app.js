const els = {
  statusLabel: document.getElementById("status-label"),
  title: document.getElementById("track-title"),
  titleText: document.getElementById("track-title-text"),
  artist: document.getElementById("track-artist"),
  translationChip: document.getElementById("translation-chip"),
  modeChip: document.getElementById("mode-chip"),
  progressBar: document.getElementById("progress-bar"),
  elapsed: document.getElementById("elapsed"),
  duration: document.getElementById("duration"),
  empty: document.getElementById("empty-state"),
  emptyCopy: document.getElementById("empty-copy"),
  scroll: document.getElementById("lyrics-scroll"),
  list: document.getElementById("lyrics-list"),
  jumpButton: document.getElementById("jump-button"),
  fullscreenButton: document.getElementById("fullscreen-button"),
  languageSelect: document.getElementById("language-select"),
  spotifyLink: document.getElementById("spotify-link"),
  albumCover: document.getElementById("album-cover"),
  albumFallback: document.getElementById("album-fallback"),
  panelLanguageFlag: document.getElementById("panel-language-flag"),
  manualToggle: document.getElementById("manual-toggle"),
  manualPanel: document.getElementById("manual-panel"),
  manualTitle: document.getElementById("manual-title"),
  manualArtist: document.getElementById("manual-artist"),
  manualSource: document.getElementById("manual-source"),
  manualLyrics: document.getElementById("manual-lyrics"),
  manualFile: document.getElementById("manual-file"),
  manualTranslate: document.getElementById("manual-translate"),
  youtubeUrl: document.getElementById("youtube-url"),
  youtubeLanguage: document.getElementById("youtube-language"),
  youtubeImport: document.getElementById("youtube-import"),
  manualNote: document.getElementById("manual-note"),
  displayToggle: document.getElementById("display-toggle"),
  displayPanel: document.getElementById("display-panel"),
  textSize: document.getElementById("text-size"),
  textSizeValue: document.getElementById("text-size-value"),
  offsetEarlier: document.getElementById("offset-earlier"),
  offsetLater: document.getElementById("offset-later"),
  offsetReset: document.getElementById("offset-reset"),
  offsetValue: document.getElementById("offset-value"),
  prefTranslation: document.getElementById("pref-translation"),
  prefPhonetic: document.getElementById("pref-phonetic"),
  prefTimestamps: document.getElementById("pref-timestamps"),
  prefTint: document.getElementById("pref-tint"),
  prefTrueFullscreen: document.getElementById("pref-true-fullscreen"),
  prefWordLinks: document.getElementById("pref-word-links"),
  toast: document.getElementById("toast"),
  transport: document.getElementById("transport"),
  transportSlot: document.getElementById("transport-slot"),
  progressTrack: document.getElementById("progress-track"),
  ctlShuffle: document.getElementById("ctl-shuffle"),
  ctlPrev: document.getElementById("ctl-prev"),
  ctlToggle: document.getElementById("ctl-toggle"),
  ctlNext: document.getElementById("ctl-next"),
  ctlRepeat: document.getElementById("ctl-repeat")
};

const SONG_SYNC_POLL_MS = 1000;
const RESET_POSITION_MS = 800;
const DRIFT_RESYNC_MS = 5000;
const LOCAL_API_BASE = "http://localhost:8974";
const IS_LOCAL_APP = ["localhost", "127.0.0.1"].includes(window.location.hostname);
// On the hosted site there is no local program to ask, so source.js answers instead.
const browserSource = !IS_LOCAL_APP && !new URLSearchParams(window.location.search).get("apiBase") ? window.DualLyricsSource : null;
const OFFSET_STEP_MS = 250;
const OFFSET_LIMIT_MS = 5000;
const TEXT_SCALE_MIN = 0.7;
const TEXT_SCALE_MAX = 1.6;
const SEEK_BACK_THRESHOLD_MS = 1500;
const PREFS_KEY = "dualLyrics.prefs.v1";
const DEFAULT_PREFS = {
  textScale: 1,
  offsetMs: 0,
  showTranslation: true,
  showPhonetic: true,
  showTimestamps: true,
  albumTint: true,
  trueFullscreen: true,
  wordLinks: true,
  targetLanguage: ""
};

function loadPrefs() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(PREFS_KEY) || "{}");
    return { ...DEFAULT_PREFS, ...(stored && typeof stored === "object" ? stored : {}) };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

const prefs = loadPrefs();

function savePrefs() {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
  }
}

const state = {
  payload: null,
  serverPayload: null,
  nowKey: "",
  nowAt: 0,
  activeIndex: -1,
  activeTrackKey: "",
  lastRenderKey: "",
  config: null,
  apiBase: "",
  pollInFlight: false,
  pendingImmediateRefresh: false,
  lastImmediateRefreshAtMs: 0,
  transitioningTrack: false,
  followActiveLine: true,
  lastAutoCenteredKey: "",
  suppressScrollTrackingUntilMs: 0,
  scrollAnimationFrame: 0,
  scrollAnimationTargetTop: null,
  fullscreenLyrics: false,
  manualMode: false,
  importedCaptionMeta: null,
  artworkUrl: "",
  artworkOriginalUrl: "",
  lastListTrackKey: "",
  lastFlagKey: null,
  toastTimer: 0,
  controlsIdleTimer: 0,
  playback: {
    trackKey: "",
    anchorPositionMs: 0,
    anchorClientMs: 0,
    endTimeMs: 0,
    playbackStatus: ""
  }
};

const FALLBACK_LANGUAGE_CHOICES = [
  { code: "en", label: "English" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "it", label: "Italian" },
  { code: "de", label: "German" },
  { code: "pt", label: "Portuguese" },
  { code: "ja", label: "Japanese" },
  { code: "ko", label: "Korean" },
  { code: "zh", label: "Chinese" }
];

function normalizeApiBase(base) {
  return String(base || "").trim().replace(/\/+$/, "");
}

function getApiBaseCandidates() {
  if (browserSource) return [browserSource.BASE];
  const params = new URLSearchParams(window.location.search);
  const candidates = [];
  const queryBase = normalizeApiBase(params.get("apiBase"));

  if (queryBase) {
    candidates.push(queryBase);
  }

  if (window.location.protocol === "http:" || window.location.protocol === "https:") {
    candidates.push(normalizeApiBase(new URL(".", window.location.href).href));
  }

  candidates.push(LOCAL_API_BASE);
  return [...new Set(candidates.filter(Boolean))];
}

function getApiUrl(path, base = state.apiBase) {
  return `${base}${path}`;
}

async function requestJson(url) {
  if (browserSource && url.startsWith(browserSource.BASE)) return browserSource.request(url);
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const errorPayload = await response.json();
      if (errorPayload?.error) errorMessage = errorPayload.error;
    } catch {
    }
    throw new Error(errorMessage);
  }

  return response.json();
}

async function resolveApiBase(forceRefresh = false) {
  if (state.apiBase && !forceRefresh) {
    return state.apiBase;
  }

  let lastError = null;
  for (const candidate of getApiBaseCandidates()) {
    try {
      await requestJson(getApiUrl("/api/config", candidate));
      state.apiBase = candidate;
      return candidate;
    } catch (error) {
      lastError = error;
    }
  }

  state.apiBase = "";
  throw lastError || new Error("Could not reach the local Spotify bridge.");
}

async function apiGetJson(path, options = {}) {
  const base = await resolveApiBase(Boolean(options.forceRefresh));
  return requestJson(getApiUrl(path, base));
}

function normalizeLanguageTag(tag) {
  return String(tag || "").trim().toLowerCase();
}

function normalizeLanguageCode(tag) {
  const normalized = normalizeLanguageTag(tag);
  if (!normalized || normalized === "mixed") return "";

  const match = normalized.match(/^[a-z]{2}/);
  if (match) return match[0];
  return normalized.split("-")[0];
}

function normalizeLatinText(text) {
  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getScriptLanguageHint(text) {
  const value = String(text || "");
  if (/[\u3040-\u30ff]/.test(value)) return "ja";
  if (/[\uac00-\ud7af\u1100-\u11ff]/.test(value)) return "ko";
  if (/[\u4e00-\u9fff]/.test(value)) return "zh";
  if (/[\u0400-\u04ff]/.test(value)) return "ru";
  if (/[\u0370-\u03ff]/.test(value)) return "el";
  if (/[\u0600-\u06ff]/.test(value)) return "ar";
  return "";
}

function getLatinLanguageHint(text) {
  const normalized = normalizeLatinText(text);
  if (!normalized) return "";

  const tokens = normalized.split(" ").filter(Boolean);
  if (!tokens.length) return "";

  const fillerTokens = ["ah", "ay", "da", "eh", "ha", "hey", "hm", "hmm", "la", "mm", "na", "oh", "ooh", "uh", "woo", "yeah", "yo"];
  const markers = {
    en: ["and", "for", "from", "like", "the", "with", "you"],
    fr: ["avec", "dans", "des", "du", "est", "et", "jamais", "je", "mais", "mon", "pas", "pour", "que", "qui", "sur", "tous", "une", "vous"],
    it: ["anche", "anni", "che", "come", "con", "della", "gli", "indiana", "me", "nella", "non", "per", "ponte", "quelli", "sei", "sono", "su", "terrazza", "tre", "tutti", "una", "uno"],
    es: ["como", "con", "del", "eres", "esta", "la", "los", "para", "pero", "por", "que", "una", "uno"],
    pt: ["com", "como", "da", "de", "do", "dos", "em", "nao", "para", "por", "que", "se", "uma", "um", "voce"],
    de: ["auf", "das", "dem", "den", "der", "die", "ein", "eine", "ich", "ist", "mit", "nicht", "und", "wir"]
  };

  let bestLanguage = "";
  let bestScore = 0;
  let runnerUp = 0;

  Object.entries(markers).forEach(([language, words]) => {
    let score = 0;
    const matchedWords = new Set();
    tokens.forEach((token) => {
      const isRepeatedFiller = /^(la|na|da|ha|ah|oh|ooh|uh|mm|hm)+$/.test(token);
      if (!fillerTokens.includes(token) && !isRepeatedFiller && words.includes(token)) {
        score += 1;
        matchedWords.add(token);
      }
    });

    if (matchedWords.size < 2) score = 0;
    if (score > bestScore) {
      runnerUp = bestScore;
      bestScore = score;
      bestLanguage = language;
    } else if (score > runnerUp) {
      runnerUp = score;
    }
  });

  if (bestScore < 2 || bestScore <= runnerUp) return "";
  return bestLanguage;
}

function isScriptSpecificLanguage(languageCode) {
  return ["ar", "el", "ja", "ko", "ru", "uk", "bg", "sr", "mk", "be", "zh"].includes(languageCode);
}

function getDisplayLanguageCode(line) {
  const detected = normalizeLanguageCode(line?.sourceLanguage);
  const text = String(line?.text || "");
  const scriptHint = getScriptLanguageHint(text);
  if (scriptHint) return scriptHint;

  const latinHint = getLatinLanguageHint(text);
  if (!detected) return latinHint;
  if (isScriptSpecificLanguage(detected) && !scriptHint) {
    return latinHint || "";
  }

  return detected;
}

function getCountryCodeForLanguage(languageTag) {
  const base = normalizeLanguageCode(languageTag);
  if (!base) return "";

  const flagMap = {
    ar: "sa",
    de: "de",
    en: "gb",
    es: "es",
    fr: "fr",
    hi: "in",
    it: "it",
    ja: "jp",
    ko: "kr",
    nl: "nl",
    pl: "pl",
    pt: "pt",
    ru: "ru",
    sv: "se",
    tr: "tr",
    uk: "ua",
    vi: "vn",
    zh: "cn"
  };

  return flagMap[base] || "";
}

function lineNeedsTranslation(line) {
  const targetLanguage = normalizeLanguageTag(state.payload?.settings?.targetLanguage || state.config?.targetLanguage || "en");
  const sourceLanguage = normalizeLanguageTag(line?.sourceLanguage);
  if (!line?.translation) return false;
  if (!sourceLanguage) return line.translation.trim() !== String(line.text || "").trim();
  if (sourceLanguage === "mixed") return true;

  const targetBase = targetLanguage.split("-")[0];
  const sourceBase = sourceLanguage.split("-")[0];
  return sourceBase !== targetBase;
}

function formatMillis(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const minutes = String(Math.floor(total / 60)).padStart(2, "0");
  const seconds = String(total % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function resetPlaybackState() {
  state.playback = {
    trackKey: "",
    anchorPositionMs: 0,
    anchorClientMs: 0,
    endTimeMs: 0,
    playbackStatus: ""
  };
}

function buildTransientPayload() {
  const settings = state.payload?.settings || state.config || {
    targetLanguage: "en",
    translationProvider: "googleweb",
    languageChoices: []
  };

  return {
    status: "transition",
    settings,
    track: null,
    lyrics: {
      mode: "missing",
      synced: [],
      plain: [],
      sourceLanguage: "",
      translationVisible: false,
      provider: ""
    }
  };
}

function getCurrentTargetLanguage() {
  return normalizeLanguageTag(els.languageSelect.value || state.config?.targetLanguage || "en") || "en";
}

function parseManualLyrics(text) {
  return String(text || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const lrc = line.match(/^\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]\s*(.*)$/);
      if (!lrc) {
        return { text: line, timestampMs: index * 4200, timed: false, sourceLanguage: normalizeLanguageCode(els.manualSource.value) };
      }

      const minutes = Number(lrc[1]);
      const seconds = Number(lrc[2]);
      const fraction = String(lrc[3] || "0").padEnd(3, "0").slice(0, 3);
      return {
        text: lrc[4].trim(),
        timestampMs: ((minutes * 60) + seconds) * 1000 + Number(fraction),
        timed: true,
        sourceLanguage: normalizeLanguageCode(els.manualSource.value)
      };
    })
    .filter((line) => line.text);
}

function getCaptionLanguageCode(languagePattern) {
  const normalized = normalizeLanguageTag(languagePattern).replace(/\.\*$/, "");
  return normalizeLanguageCode(normalized);
}

async function importYouTubeCaptions() {
  const url = els.youtubeUrl.value.trim();
  const language = els.youtubeLanguage.value.trim() || "en.*";
  if (!url) {
    throw new Error("Paste a YouTube URL first.");
  }

  els.manualNote.textContent = "Importing timed YouTube captions...";
  const payload = await apiGetJson(`/api/youtube-captions?url=${encodeURIComponent(url)}&language=${encodeURIComponent(language)}`);
  if (!payload?.lrc_text) {
    throw new Error(payload?.error || "No timed captions were returned.");
  }

  els.manualLyrics.value = payload.lrc_text;
  state.importedCaptionMeta = payload;
  const sourceLanguage = getCaptionLanguageCode(payload.language || language);
  if (sourceLanguage && [...els.manualSource.options].some((option) => option.value === sourceLanguage)) {
    els.manualSource.value = sourceLanguage;
  }

  if (!els.manualTitle.value.trim() && payload.video_id) {
    els.manualTitle.value = `YouTube captions ${payload.video_id}`;
  }

  els.manualNote.textContent = `Imported ${payload.segments?.length || 0} timed caption lines from YouTube. Click Translate pasted lyrics to view them in sync.`;
}

function guessManualSourceLanguage(lines) {
  const selected = normalizeLanguageCode(els.manualSource.value);
  if (selected && selected !== "auto") return selected;

  const joined = lines.map((line) => line.text).slice(0, 12).join(" ");
  return getScriptLanguageHint(joined) || getLatinLanguageHint(joined) || "auto";
}

async function translateLine(text, sourceLanguage, targetLanguage) {
  if (!text.trim()) return "";
  const source = sourceLanguage && sourceLanguage !== "auto" ? sourceLanguage : "auto";
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(`${source}|${targetLanguage}`)}`;
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`Translation failed (${response.status})`);
  const data = await response.json();
  return data?.responseData?.translatedText || text;
}

async function buildManualPayload() {
  const lines = parseManualLyrics(els.manualLyrics.value);
  if (!lines.length) {
    throw new Error("Paste lyrics or import a text file first.");
  }

  const targetLanguage = getCurrentTargetLanguage();
  const sourceLanguage = guessManualSourceLanguage(lines);
  const translated = [];
  const hasTimedLines = lines.some((line) => line.timed);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    els.manualNote.textContent = `Translating line ${i + 1} of ${lines.length}...`;
    const translation = await translateLine(line.text, sourceLanguage, targetLanguage);
    translated.push({
      ...line,
      sourceLanguage,
      translation
    });
  }

  const liveTrack = state.importedCaptionMeta && state.payload?.track ? state.payload.track : null;
  const durationMs = Math.max(
    liveTrack?.endTimeMs || 0,
    60000,
    (translated.at(-1)?.timestampMs || (translated.length * 4200)) + 5000
  );
  const track = liveTrack
    ? {
        ...liveTrack,
        trackKey: `youtube-${liveTrack.trackKey || Date.now()}-${state.importedCaptionMeta.video_id || "captions"}`,
        endTimeMs: durationMs
      }
    : {
        trackKey: `manual-${Date.now()}`,
        title: els.manualTitle.value.trim() || "Manual Lyrics",
        artist: els.manualArtist.value.trim() || "Browser translation",
        album: "",
        sourceApp: state.importedCaptionMeta ? "youtube-captions" : "browser",
        playbackStatus: "Paused",
        positionMs: 0,
        endTimeMs: durationMs,
        lastUpdatedIso: new Date().toISOString()
      };

  return {
    status: "active",
    settings: {
      targetLanguage,
      translationProvider: "browser",
      languageChoices: FALLBACK_LANGUAGE_CHOICES
    },
    track,
    lyrics: {
      mode: hasTimedLines ? "synced" : "plain",
      synced: hasTimedLines ? translated : [],
      plain: hasTimedLines ? [] : translated,
      sourceLanguage,
      translationVisible: true,
      provider: state.importedCaptionMeta ? "youtube" : "browser"
    }
  };
}

function enableManualMode(payload) {
  state.manualMode = true;
  state.payload = payload;
  state.lastRenderKey = "";
  state.followActiveLine = true;
  resetPlaybackState();
  syncPlaybackState(payload);
  updateHeader(payload);
  renderLyrics(payload);
  els.manualNote.textContent = "Translated in browser mode. Live Spotify sync remains optional.";
}

function enterTrackTransition() {
  state.transitioningTrack = true;
  state.lastRenderKey = "";
  state.activeIndex = -1;
  state.activeTrackKey = "";
  resetPlaybackState();
  state.payload = buildTransientPayload();
  updateHeader(state.payload);
  renderLyrics(state.payload);
}

function requestImmediateStateRefresh() {
  const now = Date.now();
  if ((now - state.lastImmediateRefreshAtMs) < 350) return;

  state.lastImmediateRefreshAtMs = now;
  if (state.pollInFlight) {
    state.pendingImmediateRefresh = true;
    return;
  }

  state.pollInFlight = true;
  loadState()
    .catch(() => {})
    .finally(() => {
      state.pollInFlight = false;
    });
}

function rememberActiveIndex(payload, activeIndex) {
  const trackKey = payload?.track?.trackKey || "";
  state.activeTrackKey = trackKey;
  state.activeIndex = activeIndex;
}

function updateJumpButton() {
  els.jumpButton.textContent = state.followActiveLine ? "Following active line" : "Refocus active line";
  els.jumpButton.classList.toggle("attention", !state.followActiveLine);
}

function updateFullscreenButton() {
  els.fullscreenButton.textContent = state.fullscreenLyrics ? "Exit fullscreen" : "Fullscreen lyrics";
  els.fullscreenButton.setAttribute("aria-pressed", String(state.fullscreenLyrics));
}

function setFullscreenLyrics(enabled, options = {}) {
  const { syncBrowser = true } = options;
  state.fullscreenLyrics = Boolean(enabled);
  document.body.classList.toggle("fullscreen-lyrics", state.fullscreenLyrics);
  if (syncBrowser) {
    if (state.fullscreenLyrics && prefs.trueFullscreen && !document.fullscreenElement && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else if (!state.fullscreenLyrics && document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }
  if (state.fullscreenLyrics) {
    document.body.appendChild(els.transport);
    els.transport.classList.add("floating");
    wakeFullscreenControls();
  } else {
    els.transportSlot.appendChild(els.transport);
    els.transport.classList.remove("floating");
    window.clearTimeout(state.controlsIdleTimer);
    document.body.classList.remove("controls-idle");
  }
  state.followActiveLine = true;
  state.lastAutoCenteredKey = "";
  state.lastRenderKey = "";
  updateJumpButton();
  updateFullscreenButton();
  renderLyrics(state.payload);
}

function getRenderableLines(payload) {
  const lyrics = payload?.lyrics;
  const mode = lyrics?.mode || "missing";
  return mode === "synced" ? lyrics.synced : mode === "plain" ? lyrics.plain : [];
}

function applyFullscreenFontSizes(originalSize) {
  const translationSize = Math.max(18, Math.floor(originalSize * 0.58));
  const phoneticSize = Math.max(16, Math.floor(originalSize * 0.45));

  document.documentElement.style.setProperty("--fullscreen-original-size", `${originalSize}px`);
  document.documentElement.style.setProperty("--fullscreen-translation-size", `${translationSize}px`);
  document.documentElement.style.setProperty("--fullscreen-phonetic-size", `${phoneticSize}px`);
}

function fullscreenLineOverflows(line) {
  const verticalOverflow = line.scrollHeight - line.clientHeight > 1;
  const horizontalOverflow = line.scrollWidth - line.clientWidth > 1;
  return verticalOverflow || horizontalOverflow;
}

function applyFullscreenLineFontSizes(line, originalSize) {
  const translationSize = Math.max(18, Math.floor(originalSize * 0.58));
  const phoneticSize = Math.max(16, Math.floor(originalSize * 0.45));
  line.style.setProperty("--line-original-size", `${originalSize}px`);
  line.style.setProperty("--line-translation-size", `${translationSize}px`);
  line.style.setProperty("--line-phonetic-size", `${phoneticSize}px`);
}

function clearFullscreenLineFontSizes(line) {
  line.style.removeProperty("--line-original-size");
  line.style.removeProperty("--line-translation-size");
  line.style.removeProperty("--line-phonetic-size");
}

function fitFullscreenLine(line, baseOriginalSize) {
  clearFullscreenLineFontSizes(line);
  let fittedOriginalSize = baseOriginalSize;
  const minOriginalSize = 18;

  while (fullscreenLineOverflows(line) && fittedOriginalSize > minOriginalSize) {
    fittedOriginalSize -= 2;
    applyFullscreenLineFontSizes(line, fittedOriginalSize);
  }
}

function syncFullscreenSizing() {
  if (!state.fullscreenLyrics) {
    document.documentElement.style.removeProperty("--fullscreen-original-size");
    document.documentElement.style.removeProperty("--fullscreen-translation-size");
    document.documentElement.style.removeProperty("--fullscreen-phonetic-size");
    document.documentElement.style.removeProperty("--fullscreen-line-height");
    return;
  }

  const visibleLines = [...els.list.querySelectorAll(".lyric-line")];
  if (!visibleLines.length) return;

  const availableHeight = Math.max(320, els.scroll.clientHeight - 24);
  const gap = parseFloat(window.getComputedStyle(els.list).rowGap || window.getComputedStyle(els.list).gap || "0") || 0;
  // Text size controls how many lines fit on screen (3-6), then scales the font inside each line.
  const scale = prefs.textScale || 1;
  const visibleCount = Math.max(3, Math.min(6, Math.round(4 / scale)));
  const lineHeight = Math.max(80, Math.floor((availableHeight - (gap * (visibleCount - 1))) / visibleCount));
  const residualScale = scale * (visibleCount / 4);
  const baseOriginalSize = Math.max(24, Math.min(140, Math.floor((lineHeight / 2.36) * residualScale)));

  document.documentElement.style.setProperty("--fullscreen-line-height", `${lineHeight}px`);
  applyFullscreenFontSizes(baseOriginalSize);

  visibleLines.forEach((line) => fitFullscreenLine(line, baseOriginalSize));
}

function getFullscreenFollowOffset(active) {
  const gap = parseFloat(window.getComputedStyle(els.list).rowGap || window.getComputedStyle(els.list).gap || "0") || 0;
  return active.clientHeight + gap;
}

function getPlaybackEstimate() {
  const playback = state.playback;
  if (!playback.trackKey) return 0;

  let position = playback.anchorPositionMs || 0;
  if (playback.playbackStatus === "Playing") {
    position += Math.max(0, Date.now() - playback.anchorClientMs);
  }

  const endTimeMs = playback.endTimeMs || position;
  return Math.min(position, endTimeMs);
}

function syncPlaybackState(payload) {
  const track = payload?.track;
  if (!track) {
    resetPlaybackState();
    return { shouldImmediateRefresh: false };
  }

  const now = Date.now();
  const trackKey = track.trackKey || "";
  const serverPositionMs = Math.max(0, Number(track.positionMs || 0));
  const endTimeMs = Math.max(0, Number(track.endTimeMs || 0));
  const playbackStatus = String(track.playbackStatus || "");
  const sameTrack = state.playback.trackKey === trackKey;
  const estimatedPositionMs = sameTrack ? getPlaybackEstimate() : serverPositionMs;
  const playbackStatusChanged = sameTrack && state.playback.playbackStatus !== playbackStatus;
  const suddenReset =
    sameTrack &&
    state.playback.playbackStatus === "Playing" &&
    playbackStatus === "Playing" &&
    estimatedPositionMs > 5000 &&
    serverPositionMs < RESET_POSITION_MS;
  const largeDrift = sameTrack && Math.abs(serverPositionMs - estimatedPositionMs) > DRIFT_RESYNC_MS;
  const shouldResync =
    !sameTrack ||
    playbackStatusChanged ||
    playbackStatus !== "Playing" ||
    suddenReset ||
    largeDrift;

  const anchorPositionMs = shouldResync ? serverPositionMs : estimatedPositionMs;

  state.playback = {
    trackKey,
    anchorPositionMs: Math.min(anchorPositionMs, endTimeMs || anchorPositionMs),
    anchorClientMs: now,
    endTimeMs,
    playbackStatus
  };

  return {
    shouldImmediateRefresh: suddenReset,
    shouldEnterTransition: suddenReset
  };
}

function getLivePosition(track) {
  if (!track) return 0;
  if (state.playback.trackKey === track.trackKey) {
    return getPlaybackEstimate();
  }

  let position = track.positionMs || 0;
  if (track.playbackStatus === "Playing" && track.lastUpdatedIso) {
    position += Math.max(0, Date.now() - Date.parse(track.lastUpdatedIso));
  }
  return Math.min(position, track.endTimeMs || position);
}

function findSyncedActiveIndex(lines, positionMs) {
  if (!Array.isArray(lines) || !lines.length) return -1;
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    if (positionMs >= lines[i].timestampMs) return i;
  }
  return -1;
}

function findPlainActiveIndex(lines, positionMs, durationMs) {
  if (!Array.isArray(lines) || !lines.length) return -1;
  if (!durationMs || durationMs <= 0) return 0;
  const ratio = Math.max(0, Math.min(1, positionMs / durationMs));
  return Math.min(lines.length - 1, Math.floor(ratio * lines.length));
}

function getLyricLanguageSummary(lyrics) {
  const lines = [
    ...(Array.isArray(lyrics?.synced) ? lyrics.synced : []),
    ...(Array.isArray(lyrics?.plain) ? lyrics.plain : [])
  ];

  const detectedLanguages = [...new Set(
    lines
      .map((line) => getDisplayLanguageCode(line))
      .filter(Boolean)
  )];
  const nonEnglishLanguages = detectedLanguages.filter((language) => language !== "en");
  const flaggableLanguages = nonEnglishLanguages.length >= 2 ? nonEnglishLanguages : [];

  return {
    detectedLanguages,
    flaggableLanguages
  };
}

function createFlagIcon(languageTag, className, titlePrefix) {
  const languageCode = normalizeLanguageCode(languageTag);
  const countryCode = getCountryCodeForLanguage(languageCode);
  if (!languageCode || !countryCode) return null;

  const icon = document.createElement("img");
  icon.className = className;
  icon.src = `https://flagcdn.com/${countryCode}.svg`;
  icon.alt = languageCode.toUpperCase();
  icon.title = `${titlePrefix} ${languageCode.toUpperCase()}`;
  icon.loading = "lazy";
  icon.decoding = "async";
  return icon;
}

function updateLanguageFlag(lyrics) {
  // Runs every animation frame via updateHeader, so only touch the DOM when the languages change.
  const { detectedLanguages } = getLyricLanguageSummary(lyrics);
  const flagKey = detectedLanguages.join(",");
  if (flagKey === state.lastFlagKey) return;
  state.lastFlagKey = flagKey;
  const flags = detectedLanguages
    .map((language) => createFlagIcon(language, "flag-icon flag-icon-heading", "Detected lyric language:"))
    .filter(Boolean);

  els.panelLanguageFlag.replaceChildren();
  if (!flags.length) {
    els.panelLanguageFlag.classList.add("hidden");
    els.panelLanguageFlag.removeAttribute("title");
    return;
  }

  els.panelLanguageFlag.append(...flags);
  els.panelLanguageFlag.classList.remove("hidden");
  els.panelLanguageFlag.title = `Detected lyric languages: ${detectedLanguages.join(", ")}`;
}

/* ---------- Playback controls ----------
 * Sent to the local server, which passes them to Spotify through Windows' media controls
 * (the same route as keyboard media keys). Buttons only appear for controls Spotify accepts.
 */

function currentControls() {
  const payload = state.payload;
  if (!(IS_LOCAL_APP || browserSource) || state.manualMode || payload?.status !== "active") return null;
  return payload?.track?.controls || null;
}

function transportAvailable(action) {
  const controls = currentControls();
  return Boolean(controls && controls[action]);
}

function isPlayingNow() {
  return (state.playback.playbackStatus || state.payload?.track?.playbackStatus) === "Playing";
}

function updateTransport() {
  const controls = currentControls();
  const playing = isPlayingNow();
  const signature = controls
    ? [controls.toggle, controls.next, controls.previous, controls.seek, controls.shuffle, controls.repeat, controls.shuffleActive, controls.repeatMode, playing].join("|")
    : "none";
  if (signature === state.transportSignature) return;
  state.transportSignature = signature;

  els.transport.hidden = !controls;
  els.progressTrack.classList.toggle("seekable", Boolean(controls?.seek));
  if (!controls) return;

  els.ctlToggle.disabled = !controls.toggle;
  els.ctlPrev.disabled = !controls.previous;
  els.ctlNext.disabled = !controls.next;
  els.ctlToggle.classList.toggle("is-playing", playing);
  els.ctlToggle.setAttribute("aria-label", playing ? "Pause" : "Play");

  els.ctlShuffle.hidden = !controls.shuffle;
  els.ctlShuffle.setAttribute("aria-pressed", String(Boolean(controls.shuffleActive)));

  const repeatMode = String(controls.repeatMode || "None");
  els.ctlRepeat.hidden = !controls.repeat;
  els.ctlRepeat.setAttribute("aria-pressed", String(repeatMode !== "None" && repeatMode !== ""));
  els.ctlRepeat.classList.toggle("repeat-one", repeatMode === "Track");
  els.ctlRepeat.title = repeatMode === "Track" ? "Repeat: this song" : repeatMode === "List" ? "Repeat: on" : "Repeat: off";
}

function refreshSoon() {
  [180, 600, 1300].forEach((delay) => window.setTimeout(requestImmediateStateRefresh, delay));
}

// Poll quickly until Spotify reports a different song (or give up after a few seconds).
function pollUntilTrackChanges(previousKey, timeoutMs = 4000) {
  const until = Date.now() + timeoutMs;
  const tick = async () => {
    if (!state.pollInFlight) {
      state.pollInFlight = true;
      try {
        await loadState();
      } finally {
        state.pollInFlight = false;
      }
    }
    const changed = (state.payload?.track?.trackKey || "") !== previousKey;
    if (changed || Date.now() > until) {
      document.body.classList.remove("skipping");
      return;
    }
    window.setTimeout(tick, 120);
  };
  window.setTimeout(tick, 80);
}

function skipTrack(direction) {
  const previousKey = state.payload?.track?.trackKey || "";
  // "Previous" more than 3 s into a song restarts it, like Spotify does.
  if (direction === "previous" && getPlaybackEstimate() > 3000) {
    seekStart();
  } else {
    // Instant feedback: fade the old lyrics and reset the bar while Spotify switches.
    document.body.classList.add("skipping");
    els.progressBar.style.width = "0%";
    els.elapsed.textContent = "00:00";
    pollUntilTrackChanges(previousKey);
  }
  sendControl(direction, {}, { refresh: false });
}

function seekStart() {
  setOptimisticStatus(state.playback.playbackStatus || "Playing", 0);
  state.activeIndex = -1;
  state.lastAutoCenteredKey = "";
}

function setOptimisticControl(field, value) {
  [state.payload, state.serverPayload].forEach((payload) => {
    if (payload?.track?.controls) payload.track.controls[field] = value;
  });
  state.transportSignature = "";
  updateTransport();
}

async function sendControl(action, params = {}, options = {}) {
  const { refresh = true } = options;
  if (!state.apiBase) return;
  const query = new URLSearchParams({ action, ...params });
  try {
    const result = await requestJson(getApiUrl(`/api/control?${query}`));
    if (!result?.ok) showToast(result?.error || "Spotify ignored that");
  } catch {
    showToast("Couldn't reach Spotify");
    document.body.classList.remove("skipping");
  }
  if (refresh) refreshSoon();
}

function setOptimisticStatus(status, positionMs = getPlaybackEstimate()) {
  state.playback.anchorPositionMs = Math.max(0, positionMs);
  state.playback.anchorClientMs = Date.now();
  state.playback.playbackStatus = status;
  [state.payload, state.serverPayload].forEach((payload) => {
    if (payload?.track) payload.track.playbackStatus = status;
  });
  state.transportSignature = "";
  updateTransport();
}

function seekTo(positionMs) {
  const end = state.payload?.track?.endTimeMs || 0;
  const target = Math.round(Math.max(0, end ? Math.min(end - 500, positionMs) : positionMs));
  setOptimisticStatus(state.playback.playbackStatus || "Playing", target);
  // Allow the active line to move backwards right away.
  state.activeIndex = -1;
  state.lastAutoCenteredKey = "";
  sendControl("seek", { positionMs: String(target) });
}

els.ctlToggle.addEventListener("click", () => {
  setOptimisticStatus(isPlayingNow() ? "Paused" : "Playing");
  sendControl("toggle");
});
els.ctlNext.addEventListener("click", () => skipTrack("next"));
// Don't keep focus on a clicked control, so Space means play/pause afterwards.
els.transport.addEventListener("mouseup", (event) => event.target.closest?.("button")?.blur());
els.ctlPrev.addEventListener("click", () => skipTrack("previous"));
els.ctlShuffle.addEventListener("click", () => {
  const on = els.ctlShuffle.getAttribute("aria-pressed") !== "true";
  setOptimisticControl("shuffleActive", on);
  sendControl("shuffle", { value: on ? "on" : "off" });
});
els.ctlRepeat.addEventListener("click", () => {
  const mode = String(currentControls()?.repeatMode || "None");
  const next = mode === "None" || mode === "" ? "list" : mode === "List" ? "track" : "none";
  setOptimisticControl("repeatMode", next === "list" ? "List" : next === "track" ? "Track" : "None");
  sendControl("repeat", { value: next });
});
els.progressTrack.addEventListener("click", (event) => {
  if (!transportAvailable("seek")) return;
  const end = state.payload?.track?.endTimeMs || 0;
  if (!end) return;
  const rect = els.progressTrack.getBoundingClientRect();
  const fraction = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
  seekTo(fraction * end);
});

/* ---------- Client lyric pipeline ----------
 * The page finds lyrics (parallel LRCLIB requests) and translates/romanizes them (parallel
 * Google batches) itself, as soon as a new song shows up. The local server only reports what
 * Spotify is playing and acts as a backup lyric source (lyrics.ovh, Shazam, Genius).
 */

const pipeline = window.DualLyricsPipeline || null;
const client = {
  trackKey: "",
  lookup: null,
  translations: new Map(),
  artwork: new Map()
};

function startClientLookup(track) {
  const key = track.trackKey;
  client.trackKey = key;
  client.lookup = { status: "searching", lyrics: null, startedAt: performance.now() };
  [...client.translations.keys()].forEach((tKey) => {
    if (!tKey.startsWith(`${key}|`)) client.translations.delete(tKey);
  });

  // A picked song brings the lyrics it was found by.
  (track.ownLyrics ? Promise.resolve(track.ownLyrics) : pipeline.findLyrics(track))
    .then((lyrics) => {
      if (client.trackKey !== key) return;
      client.lookup = { status: lyrics ? "found" : "notfound", lyrics, ms: Math.round(performance.now() - client.lookup.startedAt) };
      refreshFromClient();
    })
    .catch(() => {
      if (client.trackKey !== key) return;
      client.lookup = { status: "notfound", lyrics: null };
      refreshFromClient();
    });

  // Beside a song from Spotify only its own artwork may be shown.
  if (!track.artworkUrl && !track.url && !client.artwork.has(key)) {
    client.artwork.set(key, "");
    pipeline.findArtwork(track).then((url) => {
      if (!url) return;
      client.artwork.set(key, url);
      if (client.trackKey === key) refreshFromClient();
    });
  }
}

function runClientTranslation(tKey, texts, target) {
  const needsRoman = (text) => (romanizer ? romanizer.needsRomanization(text) : false);
  pipeline.translateLines(texts, target, needsRoman)
    .then((results) => {
      const entry = client.translations.get(tKey);
      if (!entry) return;
      entry.status = "done";
      entry.results = results;
      refreshFromClient();
    })
    .catch(() => {
      // Let the next poll try again.
      client.translations.delete(tKey);
    });
}

function mergeClientLyrics(serverPayload) {
  if (!pipeline || !serverPayload || serverPayload.status !== "active" || !serverPayload.track) return serverPayload;
  const track = serverPayload.track;
  if (client.trackKey !== track.trackKey) startClientLookup(track);

  const payload = { ...serverPayload, track: { ...track } };
  if (!payload.track.artworkUrl && client.artwork.get(track.trackKey)) {
    payload.track.artworkUrl = client.artwork.get(track.trackKey);
  }

  const serverLyrics = serverPayload.lyrics || {};
  const serverRows = serverLyrics.mode === "synced" ? serverLyrics.synced : serverLyrics.mode === "plain" ? serverLyrics.plain : [];

  let base = null;
  let source = "";
  if (client.lookup?.status === "found") {
    base = client.lookup.lyrics;
    source = "client";
  } else if (Array.isArray(serverRows) && serverRows.length) {
    base = { mode: serverLyrics.mode, synced: serverLyrics.synced || [], plain: serverLyrics.plain || [], provider: serverLyrics.provider };
    source = "server";
  }

  if (!base) {
    const stillLooking = client.lookup?.status === "searching" || serverLyrics.mode === "loading";
    payload.lyrics = {
      ...serverLyrics,
      mode: stillLooking ? "loading" : "missing",
      synced: [],
      plain: [],
      translationVisible: false,
      revision: stillLooking ? "looking" : "none"
    };
    return payload;
  }

  const rows = (base.mode === "synced" ? base.synced : base.plain)
    .map((row) => (typeof row === "string" ? { text: row } : row));
  const target = getCurrentTargetLanguage();
  const texts = rows.map((row) => String(row.text || ""));
  const tKey = `${track.trackKey}|${source}|${target}|${texts.length}|${texts[0] || ""}`;
  let translation = client.translations.get(tKey);
  if (!translation) {
    translation = { status: "running", results: null };
    client.translations.set(tKey, translation);
    runClientTranslation(tKey, texts, target);
  }

  const lines = rows.map((row, index) => {
    const result = translation.results?.[index];
    if (!result) return { ...row };
    return {
      ...row,
      translation: result.translation || row.translation || "",
      phonetic: result.phonetic || row.phonetic || "",
      sourceLanguage: result.sourceLanguage || row.sourceLanguage || ""
    };
  });

  const languages = lines.map((line) => normalizeLanguageCode(line.sourceLanguage)).filter(Boolean);
  const counts = languages.reduce((map, code) => map.set(code, (map.get(code) || 0) + 1), new Map());
  const dominant = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "";

  payload.lyrics = {
    mode: base.mode,
    synced: base.mode === "synced" ? lines : [],
    plain: base.mode === "plain" ? lines : [],
    sourceLanguage: counts.size > 1 ? "mixed" : dominant,
    translationVisible: lines.some((line) => lineNeedsTranslation(line)),
    translating: translation.status === "running",
    provider: base.provider || source,
    revision: `${source}|${translation.status}|${target}`,
    debug: { ...(serverLyrics.debug || {}), client: { lookup: client.lookup?.status, lookupMs: client.lookup?.ms, match: base.match || null } }
  };
  return payload;
}

/* ---------- Instant song changes ----------
 * A tiny "what's playing" check (/api/now: title, artist, position; no artwork or lyrics)
 * runs every 150 ms (paused while the window is minimized). When the song changes the header switches immediately and the lyric
 * search starts at once, instead of waiting for the next full update.
 */
const NOW_POLL_MS = 150;

function applyNowSnapshot(now) {
  const previous = state.serverPayload;
  if (!previous || state.manualMode || !now?.trackKey) return;
  if (now.trackKey === previous.track?.trackKey) return;

  state.nowKey = now.trackKey;
  state.nowAt = Date.now();
  state.serverPayload = {
    ...previous,
    status: "active",
    track: { ...now, artworkUrl: "", controls: now.controls || previous.track?.controls || null },
    lyrics: { mode: "loading", synced: [], plain: [], translationVisible: false, provider: "" }
  };
  state.followActiveLine = true;
  state.lastAutoCenteredKey = "";
  updateJumpButton();
  syncPlaybackState(state.serverPayload);
  document.body.classList.remove("skipping");
  refreshFromClient();
  requestImmediateStateRefresh();
}

function startNowPolling() {
  const tick = async () => {
    if (!state.manualMode && state.apiBase && state.serverPayload && !document.hidden) {
      try {
        applyNowSnapshot(await requestJson(getApiUrl("/api/now")));
      } catch {
        // Older server without /api/now, or briefly unreachable: the regular update covers it.
      }
    }
    window.setTimeout(tick, NOW_POLL_MS);
  };
  window.setTimeout(tick, NOW_POLL_MS);
}

function refreshFromClient() {
  if (!state.serverPayload || state.manualMode) return;
  state.payload = mergeClientLyrics(state.serverPayload);
  updateHeader(state.payload);
  renderLyrics(state.payload);
}

/* ---------- Pronunciation safety net ----------
 * The server normally supplies romanization. If a non-Latin line arrives without it (failed
 * request, manual lyrics, hosted site), show a local version right away (Cyrillic, Greek,
 * Korean, kana) and ask Google for the proper one, which replaces it in place.
 */

const romanizer = window.DualLyricsRomanize || null;
const romanCache = new Map();
const romanAttempts = new Map();
const romanPending = new Set();
let romanTimer = 0;

function getLinePhonetic(line) {
  if (line?.phonetic) return { text: line.phonetic, fallback: false };
  if (!romanizer || !romanizer.needsRomanization(line?.text)) return { text: "", fallback: false };
  const cached = romanCache.get(line.text);
  if (cached) return { text: cached, fallback: false };
  if (cached === undefined) queueRomanization(line.text);
  return { text: romanizer.localRomanize(line.text), fallback: true };
}

function queueRomanization(text) {
  if (romanPending.has(text) || (romanAttempts.get(text) || 0) >= 2) return;
  romanPending.add(text);
  window.clearTimeout(romanTimer);
  romanTimer = window.setTimeout(flushRomanization, 150);
}

async function fetchGoogleRomanization(texts) {
  const url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=rm&dt=t&q=" +
    encodeURIComponent(texts.join("\n"));
  const response = await fetch(url, { cache: "force-cache" });
  if (!response.ok) throw new Error(`Romanization failed (${response.status})`);
  const data = await response.json();
  const joined = (Array.isArray(data?.[0]) ? data[0] : [])
    .filter((segment) => Array.isArray(segment) && segment[0] == null && typeof segment[3] === "string")
    .map((segment) => segment[3])
    .join("");
  if (texts.length === 1) return [joined.replace(/\s+/g, " ").trim()];
  const parts = joined.split("\n").map((part) => part.trim());
  return parts.length === texts.length ? parts : null;
}

function setArticlePhonetic(article, value) {
  let phonetic = article.querySelector(".lyric-phonetic");
  if (!phonetic) {
    phonetic = document.createElement("p");
    phonetic.className = "lyric-phonetic";
    const original = article.querySelector(".lyric-original");
    if (!original) return;
    original.after(phonetic);
  }
  phonetic.textContent = value;
}

async function flushRomanization() {
  const texts = [...romanPending].slice(0, 40);
  texts.forEach((text) => {
    romanPending.delete(text);
    romanAttempts.set(text, (romanAttempts.get(text) || 0) + 1);
  });
  if (romanPending.size) romanTimer = window.setTimeout(flushRomanization, 400);
  if (!texts.length) return;

  let romans = null;
  try {
    romans = await fetchGoogleRomanization(texts);
    if (!romans) {
      // Line count did not line up; ask one line at a time instead.
      romans = [];
      for (const text of texts) {
        romans.push((await fetchGoogleRomanization([text]))[0] || "");
      }
    }
  } catch {
    // Network trouble: keep the local version and try once more a bit later.
    window.setTimeout(() => texts.forEach(queueRomanization), 5000);
    return;
  }

  let changed = false;
  texts.forEach((text, index) => {
    const value = romans[index] || "";
    romanCache.set(text, value);
    if (!value) return;
    els.list.querySelectorAll(".lyric-line").forEach((article) => {
      if (article._line?.text === text && !article._line.phonetic) {
        setArticlePhonetic(article, value);
        changed = true;
      }
    });
  });
  if (changed) syncFullscreenSizing();
}

/* ---------- Word links (hover a word to see what it maps to) ---------- */

const wordLinks = window.DualLyricsWordLinks ? window.DualLyricsWordLinks.createWordLinks() : null;
const wordPopup = document.createElement("div");
wordPopup.className = "word-popup";
wordPopup.setAttribute("role", "tooltip");
document.body.appendChild(wordPopup);

function getLineLinkLanguages(line) {
  return {
    source: getDisplayLanguageCode(line) || normalizeLanguageCode(line?.sourceLanguage) || "auto",
    target: normalizeLanguageTag(state.payload?.settings?.targetLanguage || state.config?.targetLanguage || "en") || "en"
  };
}

function lineCanLink(line) {
  return Boolean(wordLinks && prefs.wordLinks && line?.text && line?.translation && lineNeedsTranslation(line));
}

function fillLinkedText(element, segments, side) {
  const fragment = document.createDocumentFragment();
  segments.forEach((segment, segIndex) => {
    if (segment.group == null) {
      fragment.append(document.createTextNode(segment.text));
      return;
    }
    const span = document.createElement("span");
    span.className = "w";
    span.dataset.g = String(segment.group);
    span.dataset.side = side;
    span.dataset.seg = String(segIndex);
    span.textContent = segment.text;
    fragment.append(span);
  });
  return fragment;
}

function decorateLine(article) {
  const line = article?._line;
  if (!line || article.dataset.linked === "1" || !lineCanLink(line)) return;
  const { source, target } = getLineLinkLanguages(line);
  const links = wordLinks.peek(line, source, target);
  if (!links) return;

  article._links = links;
  article.dataset.linked = "1";

  const original = article.querySelector(".lyric-original");
  if (original && original.firstChild && original.firstChild.nodeType === Node.TEXT_NODE) {
    original.replaceChild(fillLinkedText(original, links.source, "src"), original.firstChild);
    links.groups.forEach((group) => {
      if (!group.idiom) return;
      original.querySelectorAll(`.w[data-g="${group.id}"]`).forEach((span) => span.classList.add("idiom"));
    });
  }

  const translation = article.querySelector(".lyric-translation");
  if (translation) {
    translation.replaceChildren(fillLinkedText(translation, links.target, "tgt"));
  }
}

function requestLineLinks(index, urgent = false) {
  const lines = getRenderableLines(state.payload);
  const line = lines?.[index];
  if (!lineCanLink(line)) return;
  const { source, target } = getLineLinkLanguages(line);
  if (wordLinks.peek(line, source, target)) return;
  wordLinks.request(line, source, target, { urgent }).then((links) => {
    if (!links) return;
    const article = els.list.querySelector(`.lyric-line[data-index="${index}"]`);
    // Payloads are replaced every poll, so compare content rather than object identity.
    if (article && article._line?.text === line.text && article._line?.translation === line.translation) decorateLine(article);
  });
}

function prefetchLineLinks(activeIndex) {
  if (!wordLinks || !prefs.wordLinks) return;
  const start = Math.max(0, activeIndex);
  for (let i = start; i < start + 3; i += 1) requestLineLinks(i);
}

function clearWordHighlight() {
  els.list.querySelectorAll(".w.linked").forEach((span) => span.classList.remove("linked"));
  wordPopup.classList.remove("visible");
}

function appendPopupRow(label, value) {
  if (!value) return;
  const row = document.createElement("div");
  row.className = "word-popup-row";
  const labelEl = document.createElement("span");
  labelEl.className = "word-popup-label";
  labelEl.textContent = label;
  const valueEl = document.createElement("span");
  valueEl.textContent = value;
  row.append(labelEl, valueEl);
  wordPopup.append(row);
}

function showWordPopup(span, links, group) {
  const word = span.dataset.side === "src" ? links.words?.[span.dataset.seg] : null;
  const showIdiom = group.idiom;
  const showWord = !showIdiom && word && !word.latin && (word.roman || word.gloss);
  if (!showIdiom && !showWord) {
    wordPopup.classList.remove("visible");
    return;
  }

  wordPopup.replaceChildren();
  const head = document.createElement("div");
  head.className = "word-popup-head";
  head.append(document.createTextNode(showIdiom ? group.sourceText : span.textContent));
  const roman = showIdiom ? group.roman : word.roman;
  if (roman) {
    const romanEl = document.createElement("span");
    romanEl.className = "word-popup-roman";
    romanEl.textContent = roman;
    head.append(romanEl);
  }
  wordPopup.append(head);

  if (showIdiom) {
    const kind = document.createElement("div");
    kind.className = "word-popup-kind";
    kind.textContent = "Translated as a phrase";
    wordPopup.append(kind);
    appendPopupRow("In this line", `\u201c${group.contextText}\u201d`);
    appendPopupRow("Word for word", group.literal);
  } else {
    appendPopupRow("Means", word.gloss);
  }

  wordPopup.classList.add("visible");
  const rect = span.getBoundingClientRect();
  const popupRect = wordPopup.getBoundingClientRect();
  const margin = 10;
  let left = rect.left + (rect.width / 2) - (popupRect.width / 2);
  left = Math.max(margin, Math.min(window.innerWidth - popupRect.width - margin, left));
  let top = rect.top - popupRect.height - 12;
  if (top < margin) top = rect.bottom + 12;
  wordPopup.style.left = `${Math.round(left)}px`;
  wordPopup.style.top = `${Math.round(top)}px`;
}

els.list.addEventListener("mouseover", (event) => {
  const article = event.target.closest?.(".lyric-line");
  if (!article) return;
  if (article.dataset.linked !== "1") {
    requestLineLinks(Number(article.dataset.index), true);
    return;
  }

  const span = event.target.closest(".w");
  if (!span) return;
  const group = article._links?.groups?.[Number(span.dataset.g)];
  if (!group) return;

  clearWordHighlight();
  article.querySelectorAll(`.w[data-g="${group.id}"]`).forEach((node) => node.classList.add("linked"));
  showWordPopup(span, article._links, group);
});

els.list.addEventListener("mouseout", (event) => {
  const from = event.target.closest?.(".w");
  if (!from) return;
  const to = event.relatedTarget?.closest?.(".w");
  if (to && to.dataset.g === from.dataset.g && to.closest(".lyric-line") === from.closest(".lyric-line")) return;
  clearWordHighlight();
});

els.scroll.addEventListener("scroll", () => {
  if (wordPopup.classList.contains("visible")) clearWordHighlight();
}, { passive: true });

function buildLine(line, index, activeIndex, mode, flaggableLanguages, options = {}) {
  const { hideTime = false } = options;
  const article = document.createElement("article");
  article.className = "lyric-line";
  article.dataset.index = String(index);
  article._line = line;

  if (index === activeIndex) article.classList.add("active");
  else if (index < activeIndex) article.classList.add("past");
  else article.classList.add("future");

  const original = document.createElement("p");
  original.className = "lyric-original";
  original.append(document.createTextNode(line.text || ""));

  const lineLanguage = getDisplayLanguageCode(line);
  if (flaggableLanguages.includes(lineLanguage)) {
    const lineFlag = createFlagIcon(lineLanguage, "flag-icon lyric-line-flag", "Line language:");
    if (lineFlag) {
      original.append(document.createTextNode(" "));
      original.appendChild(lineFlag);
    }
  }

  article.appendChild(original);

  const phoneticInfo = getLinePhonetic(line);
  if (phoneticInfo.text) {
    const phonetic = document.createElement("p");
    phonetic.className = "lyric-phonetic";
    phonetic.textContent = phoneticInfo.text;
    article.appendChild(phonetic);
  }

  const translationVisible = lineNeedsTranslation(line);
  if (translationVisible) {
    const translation = document.createElement("p");
    translation.className = "lyric-translation";
    translation.textContent = line.translation;
    article.appendChild(translation);
  }

  if (mode === "synced" && !hideTime) {
    const time = document.createElement("span");
    time.className = "lyric-time";
    time.textContent = formatMillis(line.timestampMs);
    article.appendChild(time);
  }

  decorateLine(article);
  return article;
}

function updateActiveClasses(activeIndex) {
  const nodes = els.list.querySelectorAll(".lyric-line");
  nodes.forEach((node) => {
    const index = Number(node.dataset.index);
    node.classList.remove("active", "past", "future");
    if (index === activeIndex) node.classList.add("active");
    else if (index < activeIndex) node.classList.add("past");
    else node.classList.add("future");
  });
}

function getCurrentActiveLineKey() {
  return `${state.payload?.track?.trackKey || "idle"}|${state.activeIndex}`;
}

function easeOutCubic(value) {
  return 1 - Math.pow(1 - value, 3);
}

function scrollLyricsTo(top, options = {}) {
  const { behavior = "smooth" } = options;
  const maxTop = Math.max(0, els.scroll.scrollHeight - els.scroll.clientHeight);
  const targetTop = Math.max(0, Math.min(maxTop, top));

  state.scrollAnimationTargetTop = targetTop;
  state.suppressScrollTrackingUntilMs = Date.now() + 650;

  if (behavior !== "smooth") {
    if (state.scrollAnimationFrame) {
      window.cancelAnimationFrame(state.scrollAnimationFrame);
      state.scrollAnimationFrame = 0;
    }
    els.scroll.scrollTop = targetTop;
    return;
  }

  if (state.scrollAnimationFrame) return;

  const durationMs = state.fullscreenLyrics ? 420 : 360;
  const animate = (startedAt, startTop) => {
    const elapsed = performance.now() - startedAt;
    const progress = Math.min(1, elapsed / durationMs);
    const currentTarget = state.scrollAnimationTargetTop ?? targetTop;
    els.scroll.scrollTop = startTop + ((currentTarget - startTop) * easeOutCubic(progress));

    if (progress < 1 && Math.abs(els.scroll.scrollTop - currentTarget) > 0.5) {
      state.scrollAnimationFrame = window.requestAnimationFrame(() => animate(startedAt, startTop));
      return;
    }

    els.scroll.scrollTop = currentTarget;
    state.scrollAnimationFrame = 0;
    state.scrollAnimationTargetTop = null;
    state.suppressScrollTrackingUntilMs = Date.now() + 150;
  };

  const startTop = els.scroll.scrollTop;
  const startedAt = performance.now();
  state.scrollAnimationFrame = window.requestAnimationFrame(() => animate(startedAt, startTop));
}

function getStandardFollowTop(active) {
  // Measure from the lyrics scroll area itself. offsetTop is relative to the page shell, which
  // included the panel header's height and left the active line ~100px above centre.
  const scrollBox = els.scroll.getBoundingClientRect();
  const lineBox = active.getBoundingClientRect();
  const activeCenter = (lineBox.top - scrollBox.top) + els.scroll.scrollTop + (lineBox.height / 2);
  const viewportCenter = els.scroll.clientHeight / 2;
  return activeCenter - viewportCenter;
}

function centerActiveLine(options = {}) {
  const { behavior = "smooth", forceFollow = false } = options;
  const active = els.list.querySelector(".lyric-line.active");
  if (!active) return;

  if (forceFollow) {
    state.followActiveLine = true;
    updateJumpButton();
  }

  state.lastAutoCenteredKey = getCurrentActiveLineKey();
  if (state.fullscreenLyrics) {
    const desiredTop = Math.max(0, active.offsetTop - getFullscreenFollowOffset(active));
    scrollLyricsTo(desiredTop, { behavior });
    return;
  }

  scrollLyricsTo(getStandardFollowTop(active), { behavior });
}

function maybeAutoCenterActiveLine() {
  if (!state.followActiveLine || state.activeIndex < 0) return;

  const activeKey = getCurrentActiveLineKey();
  if (activeKey === state.lastAutoCenteredKey) return;
  centerActiveLine({ behavior: "smooth" });
}

function handleLyricsScroll() {
  if (Date.now() < state.suppressScrollTrackingUntilMs) return;
  if (!state.followActiveLine) return;
  maybeAutoCenterActiveLine();
}

function markManualLyricsScroll() {
  if (!state.followActiveLine) return;
  state.followActiveLine = false;
  if (state.scrollAnimationFrame) {
    window.cancelAnimationFrame(state.scrollAnimationFrame);
    state.scrollAnimationFrame = 0;
    state.scrollAnimationTargetTop = null;
  }
  updateJumpButton();
}

function getLyricsPosition(track) {
  return getLivePosition(track) + (Number(prefs.offsetMs) || 0);
}

function getRawActiveIndex(payload) {
  const lyrics = payload?.lyrics;
  const track = payload?.track;
  const positionMs = getLyricsPosition(track);
  if (lyrics?.mode === "synced") return findSyncedActiveIndex(lyrics.synced, positionMs);
  if (lyrics?.mode === "plain") return findPlainActiveIndex(lyrics.plain, positionMs, track?.endTimeMs || 0);
  return -1;
}

function getActiveIndex(payload) {
  const rawActiveIndex = getRawActiveIndex(payload);
  const trackKey = payload?.track?.trackKey || "";
  const sameTrack = trackKey && trackKey === state.activeTrackKey;

  if (sameTrack && state.activeIndex >= 0 && rawActiveIndex < state.activeIndex) {
    // Hold the line against small timing jitter, but follow a real seek backwards.
    const lyrics = payload?.lyrics;
    const activeLine = lyrics?.mode === "synced" ? lyrics.synced?.[state.activeIndex] : null;
    const positionMs = getLyricsPosition(payload?.track);
    if (!activeLine || (activeLine.timestampMs - positionMs) < SEEK_BACK_THRESHOLD_MS) {
      return state.activeIndex;
    }
  }

  return rawActiveIndex;
}

function getHiResArtworkUrl(url) {
  // iTunes fallback art arrives as 100x100; ask for a sharper version of the same image.
  return String(url || "").replace(/\/(\d{2,3})x\1bb\./, "/600x600bb.");
}

function updateAlbumArt(track) {
  const originalUrl = track?.artworkUrl || "";
  if (originalUrl === state.artworkOriginalUrl) return;
  state.artworkOriginalUrl = originalUrl;

  if (!originalUrl) {
    state.artworkUrl = "";
    els.albumCover.onload = null;
    els.albumCover.onerror = null;
    els.albumCover.removeAttribute("src");
    els.albumCover.classList.add("hidden");
    els.albumFallback.classList.remove("hidden");
    resetAccentColors();
    return;
  }

  const url = getHiResArtworkUrl(originalUrl);
  state.artworkUrl = url;
  els.albumCover.classList.add("loading");
  els.albumCover.classList.remove("hidden");
  els.albumFallback.classList.add("hidden");

  const reveal = () => {
    if (state.artworkOriginalUrl === originalUrl) els.albumCover.classList.remove("loading");
  };
  els.albumCover.onload = reveal;
  els.albumCover.onerror = () => {
    if (state.artworkOriginalUrl !== originalUrl) return;
    if (els.albumCover.src !== originalUrl && url !== originalUrl) {
      state.artworkUrl = originalUrl;
      els.albumCover.src = originalUrl;
      return;
    }
    reveal();
  };
  els.albumCover.src = url;
  if (els.albumCover.complete && els.albumCover.naturalWidth) {
    window.requestAnimationFrame(reveal);
  }

  updateAccentFromArtwork();
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = ((g - b) / d) + (g < b ? 6 : 0);
  else if (max === g) h = ((b - r) / d) + 2;
  else h = ((r - g) / d) + 4;
  return [h * 60, s, l];
}

function hslToRgb(h, s, l) {
  const k = (n) => (n + (h / 30)) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - (a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}

function setAccentColors(primary, secondary) {
  const root = document.documentElement.style;
  root.setProperty("--ar", String(primary[0]));
  root.setProperty("--ag", String(primary[1]));
  root.setProperty("--ab", String(primary[2]));
  root.setProperty("--br", String(secondary[0]));
  root.setProperty("--bgc", String(secondary[1]));
  root.setProperty("--bb", String(secondary[2]));
}

function resetAccentColors() {
  const root = document.documentElement.style;
  ["--ar", "--ag", "--ab", "--br", "--bgc", "--bb"].forEach((name) => root.removeProperty(name));
}

function pickAccentFromPixels(data) {
  const bins = new Array(24).fill(0).map(() => ({ weight: 0, s: 0 }));
  let totalWeight = 0;

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);
    if (s < 0.18 || l < 0.12 || l > 0.92) continue;
    const weight = s * (1 - Math.abs(l - 0.5));
    const bin = bins[Math.floor(h / 15) % 24];
    bin.weight += weight;
    bin.s += s * weight;
    totalWeight += weight;
  }

  if (totalWeight < 6) return null;

  const ranked = bins
    .map((bin, index) => ({ ...bin, hue: (index * 15) + 7.5 }))
    .filter((bin) => bin.weight > 0)
    .sort((a, b) => b.weight - a.weight);
  const main = ranked[0];
  const hueDistance = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));
  const second = ranked.find((bin) => hueDistance(bin.hue, main.hue) >= 40 && bin.weight > main.weight * 0.2);
  const mainSaturation = Math.max(0.5, Math.min(0.85, main.s / main.weight));

  return {
    primary: hslToRgb(main.hue, mainSaturation, 0.68),
    secondary: hslToRgb(second ? second.hue : (main.hue + 40) % 360, 0.8, 0.72)
  };
}

function updateAccentFromArtwork() {
  const url = state.artworkUrl;
  if (!prefs.albumTint || !url) {
    resetAccentColors();
    return;
  }

  const probe = new Image();
  probe.crossOrigin = "anonymous";
  probe.decoding = "async";
  probe.onload = () => {
    if (state.artworkUrl !== url || !prefs.albumTint) return;
    try {
      const size = 36;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      context.drawImage(probe, 0, 0, size, size);
      const accent = pickAccentFromPixels(context.getImageData(0, 0, size, size).data);
      if (accent) setAccentColors(accent.primary, accent.secondary);
      else resetAccentColors();
    } catch {
      resetAccentColors();
    }
  };
  probe.onerror = () => {
    if (state.artworkUrl === url) resetAccentColors();
  };
  probe.src = url;
}

function showConnectionHelp(error) {
  if (state.manualMode) return;
  resetPlaybackState();
  state.transitioningTrack = false;
  state.payload = null;
  state.activeIndex = -1;
  state.activeTrackKey = "";
  state.lastRenderKey = "";

  els.list.replaceChildren();
  els.empty.hidden = false;
  els.statusLabel.textContent = "Local bridge offline";
  setClampedText(els.titleText, "Dual Lyrics", TITLE_LIMIT);
  setClampedText(els.artist, "Use Manual lyrics for browser-only translation, or start the local bridge for Spotify sync.", 200);
  els.translationChip.textContent = "Browser mode available";
  els.modeChip.textContent = "Manual or local bridge";
  els.progressBar.style.width = "0%";
  els.elapsed.textContent = "00:00";
  els.duration.textContent = "00:00";
  els.empty.querySelector("h3").textContent = "Use manual lyrics or start Spotify bridge";
  els.emptyCopy.textContent = `Manual lyrics translate in this page. Automatic Spotify detection still needs the local bridge at ${LOCAL_API_BASE}, because browsers cannot read desktop app playback state directly.`;
  els.panelLanguageFlag.replaceChildren();
  els.panelLanguageFlag.classList.add("hidden");
  state.lastFlagKey = null;
  updateAlbumArt(null);

  if (error?.message) {
    els.fullscreenButton.title = error.message;
  }
}

function renderLyrics(payload) {
  const lyrics = payload?.lyrics;
  const mode = lyrics?.mode || "missing";
  const activeIndex = getActiveIndex(payload);
  const lines = getRenderableLines(payload);
  const renderKey = [
    payload?.track?.trackKey || "idle",
    mode,
    String(lyrics?.translationVisible),
    String(lyrics?.revision || ""),
    String(window.innerWidth),
    String(window.innerHeight),
    state.fullscreenLyrics ? "fullscreen" : "standard"
  ].join("|");

  if (state.lastRenderKey === renderKey) {
    rememberActiveIndex(payload, activeIndex);
    updateActiveClasses(activeIndex);
    prefetchLineLinks(activeIndex);
    maybeAutoCenterActiveLine();
    syncFullscreenSizing();
    return;
  }

  state.lastRenderKey = renderKey;
  rememberActiveIndex(payload, activeIndex);
  state.lastAutoCenteredKey = "";
  els.list.replaceChildren();

  if (payload?.status !== "active") {
    els.empty.hidden = false;
    return;
  }

  if (!lines.length) {
    els.empty.hidden = false;
    if (mode === "loading") {
      els.empty.querySelector("h3").textContent = "Loading lyrics";
      els.emptyCopy.textContent = browserSource ? "" : "Track sync stays live while lyrics continue loading in the background.";
    } else {
      els.empty.querySelector("h3").textContent = "Lyrics not found for this track";
      els.emptyCopy.textContent = browserSource ? "You can paste them under Manual lyrics." : "Spotify sync is still active, but the lyric source has not returned lines for this song.";
    }
    syncFullscreenSizing();
    return;
  }

  els.empty.hidden = true;
  const listTrackKey = payload?.track?.trackKey || "";
  if (listTrackKey !== state.lastListTrackKey) {
    state.lastListTrackKey = listTrackKey;
    els.list.classList.remove("entering");
    void els.list.offsetWidth;
    els.list.classList.add("entering");
  }
  const { flaggableLanguages } = getLyricLanguageSummary(lyrics);
  const fragment = document.createDocumentFragment();
  lines.forEach((line, index) => {
    fragment.appendChild(buildLine(line, index, activeIndex, mode, flaggableLanguages, { hideTime: state.fullscreenLyrics }));
  });
  els.list.appendChild(fragment);
  updateActiveClasses(activeIndex);
  prefetchLineLinks(activeIndex);

  requestAnimationFrame(() => {
    maybeAutoCenterActiveLine();
    syncFullscreenSizing();
  });
}

/* ---------- Title / artist length limits ----------
 * Long names are cut with an ellipsis (full text in the hover tooltip). Chinese, Japanese and
 * Korean characters count double because they are about twice as wide.
 */
const TITLE_LIMIT = 32;
const ARTIST_LIMIT = 60;
const WIDE_CHAR = /[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]/;

function textWidthUnits(text) {
  let units = 0;
  for (const ch of String(text || "")) units += WIDE_CHAR.test(ch) ? 2 : 1;
  return units;
}

function clampText(text, limit) {
  const value = String(text || "").trim();
  if (textWidthUnits(value) <= limit) return value;
  let out = "";
  let units = 0;
  for (const ch of value) {
    const width = WIDE_CHAR.test(ch) ? 2 : 1;
    if (units + width > limit - 1) break;
    out += ch;
    units += width;
  }
  // Prefer to break at a word boundary if one is reasonably close.
  const space = out.lastIndexOf(" ");
  if (space > out.length * 0.6) out = out.slice(0, space);
  return `${out.replace(/[\s\-\u2013\u2014(,:;/]+$/, "")}\u2026`;
}

function setClampedText(element, text, limit) {
  const full = String(text || "");
  if (element.dataset.fullText === full) return;
  element.dataset.fullText = full;
  const shown = clampText(full, limit);
  element.textContent = shown;
  if (shown !== full) element.title = full;
  else element.removeAttribute("title");
  if (element === els.titleText) fitTitle();
}

// Shrink the title until it fits its fixed two-line box, so the card never changes layout.
function fitTitle() {
  const box = els.title;
  const text = els.titleText;
  if (!box || !text || !box.clientHeight) return;
  box.style.fontSize = "";
  // The compact bar shows the title on one line with an ellipsis instead of shrinking it.
  if (document.body.classList.contains("compact-layout")) return;
  const max = parseFloat(window.getComputedStyle(box).fontSize) || 48;
  const min = Math.max(16, Math.floor(max * 0.42));
  const fits = () => text.offsetHeight <= box.clientHeight + 1 && text.scrollWidth <= box.clientWidth + 1;
  let size = max;
  while (!fits() && size > min) {
    size -= 2;
    box.style.fontSize = `${size}px`;
  }
}

function titleOverflows() {
  const box = els.title;
  const text = els.titleText;
  return Boolean(box && text) && (text.offsetHeight > box.clientHeight + 1 || text.scrollWidth > box.clientWidth + 1);
}

window.addEventListener("resize", () => fitTitle());
if (document.fonts?.ready) document.fonts.ready.then(() => fitTitle());
// Fonts for some scripts (Chinese, Japanese, ...) load after the text is first laid out and make it
// taller; re-fit whenever the title's size changes and it no longer fits.
if (window.ResizeObserver && els.titleText) {
  let pending = 0;
  new ResizeObserver(() => {
    if (pending) return;
    pending = window.requestAnimationFrame(() => {
      pending = 0;
      if (titleOverflows()) fitTitle();
    });
  }).observe(els.titleText);
}

function updateHeader(payload) {
  updateTransport(payload);
  const track = payload?.track;
  const lyrics = payload?.lyrics;
  const positionMs = getLivePosition(track);
  const settings = payload?.settings || {};
  const translationVisible = Boolean(lyrics?.translationVisible);

  els.translationChip.textContent = lyrics?.translating
    ? "Translating\u2026"
    : translationVisible
      ? `Translated to ${String(getCurrentTargetLanguage() || settings.targetLanguage || "").toUpperCase()}`
      : "Original language";
  els.modeChip.textContent = payload?.status === "active"
    ? lyrics?.mode === "synced"
      ? "Synced lyrics"
      : lyrics?.mode === "plain"
        ? "Auto-scroll mode"
        : lyrics?.mode === "loading"
          ? "Loading lyrics"
          : "Waiting for lyrics"
    : "Spotify closed";
  updateLanguageFlag(lyrics);

  if (payload?.status !== "active" || !track) {
    state.followActiveLine = true;
    state.lastAutoCenteredKey = "";
    updateJumpButton();
    if (payload?.status === "transition") {
      els.statusLabel.textContent = "Syncing next song";
      setClampedText(els.titleText, "Refreshing track", TITLE_LIMIT);
      setClampedText(els.artist, "Detected a reset or skip. Reloading Spotify state.", 200);
      els.progressBar.style.width = "0%";
      els.elapsed.textContent = "00:00";
      els.duration.textContent = "00:00";
      els.empty.querySelector("h3").textContent = "Loading next song";
      els.emptyCopy.textContent = "The previous track was cleared immediately. Waiting for the next Spotify state sample.";
      updateAlbumArt(null);
      return;
    }

    showSpotifyLink(null);
    if (browserSource) {
      const following = browserSource.mode === "spotify";
      els.statusLabel.textContent = following ? "Waiting for Spotify" : "No song yet";
      els.modeChip.textContent = following ? "Nothing playing" : "No song yet";
      setClampedText(els.titleText, "Dual Lyrics", TITLE_LIMIT);
      setClampedText(els.artist, following ? "Play something in Spotify, on any device." : "Find a song to start.", 200);
      els.progressBar.style.width = "0%";
      els.elapsed.textContent = "00:00";
      els.duration.textContent = "00:00";
      els.empty.querySelector("h3").textContent = following ? "Press play in Spotify" : "Find a song";
      els.emptyCopy.textContent = browserSource.problem || (following
        ? "The lyrics and a translation appear here and follow the song."
        : "Search for it above. Press play here as the song starts, or click the line being sung.");
      updateAlbumArt(null);
      return;
    }

    els.statusLabel.textContent = "Waiting for Spotify";
    setClampedText(els.titleText, "Dual Lyrics", TITLE_LIMIT);
    setClampedText(els.artist, "Local-only detection, lyrics lookup, and translation.", 200);
    els.progressBar.style.width = "0%";
    els.elapsed.textContent = "00:00";
    els.duration.textContent = "00:00";
    els.empty.querySelector("h3").textContent = "Press play in Spotify desktop";
    els.emptyCopy.textContent = "The app checks Spotify every second, keeps song changes ahead of lyric loading, and translates automatically when needed.";
    updateAlbumArt(null);
    return;
  }

  els.statusLabel.textContent = (browserSource ? isPlayingNow() : track.playbackStatus === "Playing") ? "Playing now" : browserSource ? "Paused" : "Detected locally";
  setClampedText(els.titleText, track.title || "Spotify is open", TITLE_LIMIT);
  setClampedText(els.artist, track.artist
    ? `${track.artist}${track.album ? ` - ${track.album}` : ""}`
    : `Detector: ${track.sourceApp || "unknown"}. Full timing may be unavailable.`, ARTIST_LIMIT);
  const progress = track.endTimeMs ? Math.min(100, (positionMs / track.endTimeMs) * 100) : 0;
  els.progressBar.style.width = `${progress}%`;
  els.elapsed.textContent = formatMillis(positionMs);
  els.duration.textContent = formatMillis(track.endTimeMs || 0);
  showSpotifyLink(track);
  updateAlbumArt(track);
}

/** Spotify's design rules: link to the song there, show names in full, leave its artwork as it is. */
function showSpotifyLink(track) {
  const url = browserSource?.mode === "spotify" ? track?.url || "" : "";
  document.body.classList.toggle("from-spotify", Boolean(url));
  els.spotifyLink.hidden = !url;
  if (!url) return;
  if (els.spotifyLink.href !== url) els.spotifyLink.href = url;
  els.titleText.title = track.title;
  els.artist.title = [track.artist, track.album].filter(Boolean).join(" - ");
}

function renderLanguageChoices(config) {
  const choices = Array.isArray(config?.languageChoices) ? config.languageChoices : [];
  if (!choices.length) return;

  els.languageSelect.replaceChildren();
  choices.forEach((choice) => {
    const option = document.createElement("option");
    option.value = choice.code;
    option.textContent = choice.label;
    option.selected = config.targetLanguage === choice.code;
    els.languageSelect.appendChild(option);
  });
}

async function fetchConfig() {
  try {
    state.config = await apiGetJson("/api/config");
  } catch (error) {
    state.config = {
      targetLanguage: "en",
      translationProvider: "browser",
      languageChoices: FALLBACK_LANGUAGE_CHOICES
    };
  }
  renderLanguageChoices(state.config);
}

async function updateTargetLanguage(targetLanguage) {
  await apiGetJson(`/api/preferences?targetLanguage=${encodeURIComponent(targetLanguage)}`);
  state.lastRenderKey = "";
  await fetchConfig();
  await loadState();
}

async function loadState() {
  if (state.manualMode) return;
  try {
    const previousTrackKey = state.payload?.track?.trackKey || "";
    // Once the page has its own lyrics for this song, skip the server's copy to keep polls light.
    const lite = client.lookup?.status === "found" && client.trackKey && client.trackKey === state.serverPayload?.track?.trackKey;
    const requestedAt = Date.now();
    const fetched = await apiGetJson(lite ? "/api/state?lyrics=0" : "/api/state");
    // A quick check already switched to a newer song while this slower update was in flight:
    // drop the stale update so the title doesn't flip back.
    if (state.nowAt > requestedAt && fetched?.track?.trackKey && fetched.track.trackKey !== state.nowKey) {
      return;
    }
    state.serverPayload = fetched;
    state.payload = mergeClientLyrics(fetched);
    // The server restarted on newer code: reload so this page runs the matching version.
    const serverBuild = state.payload?.settings?.serverBuild || "";
    if (serverBuild) {
      if (state.serverBuildSeen && serverBuild !== state.serverBuildSeen && !state.manualMode) {
        window.location.reload();
        return;
      }
      state.serverBuildSeen = serverBuild;
    }
    const currentTrackKey = state.payload?.track?.trackKey || "";
    if (currentTrackKey && currentTrackKey !== previousTrackKey) {
      state.followActiveLine = true;
      state.lastAutoCenteredKey = "";
      updateJumpButton();
    }
    const syncResult = syncPlaybackState(state.payload);
    if (!syncResult?.shouldEnterTransition) {
      state.transitioningTrack = false;
    }
    if (syncResult?.shouldEnterTransition) {
      enterTrackTransition();
    }
    updateHeader(state.payload);
    renderLyrics(state.payload);
    if (syncResult?.shouldImmediateRefresh) {
      requestImmediateStateRefresh();
    }
  } catch (error) {
    showConnectionHelp(error);
  }
}

els.jumpButton.addEventListener("click", () => {
  centerActiveLine({ behavior: "smooth", forceFollow: true });
});
els.fullscreenButton.addEventListener("click", () => {
  setFullscreenLyrics(!state.fullscreenLyrics);
});
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement && state.fullscreenLyrics) {
    setFullscreenLyrics(false, { syncBrowser: false });
  }
});
els.languageSelect.addEventListener("change", (event) => {
  if (state.manualMode) {
    state.config = {
      ...(state.config || {}),
      targetLanguage: event.target.value,
      languageChoices: FALLBACK_LANGUAGE_CHOICES
    };
    els.manualNote.textContent = "Output language changed. Run manual translation again to refresh the lines.";
    return;
  }
  updateTargetLanguage(event.target.value).catch((error) => {
    setClampedText(els.artist, error.message, 200);
  });
});
els.languageSelect.addEventListener("change", (event) => {
  prefs.targetLanguage = event.target.value;
  savePrefs();
});
els.manualToggle.addEventListener("click", () => {
  const isHidden = els.manualPanel.classList.toggle("hidden");
  els.manualToggle.setAttribute("aria-expanded", String(!isHidden));
});
els.manualFile.addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  state.importedCaptionMeta = null;
  els.manualLyrics.value = await file.text();
  if (!els.manualTitle.value.trim()) {
    els.manualTitle.value = file.name.replace(/\.[^.]+$/, "");
  }
});
els.manualLyrics.addEventListener("input", () => {
  state.importedCaptionMeta = null;
});
els.youtubeImport.addEventListener("click", async () => {
  els.youtubeImport.disabled = true;
  try {
    await importYouTubeCaptions();
  } catch (error) {
    els.manualNote.textContent = error.message;
  } finally {
    els.youtubeImport.disabled = false;
  }
});
els.manualTranslate.addEventListener("click", async () => {
  els.manualTranslate.disabled = true;
  try {
    if (browserSource) {
      showPastedLyrics();
      return;
    }
    const payload = await buildManualPayload();
    enableManualMode(payload);
  } catch (error) {
    els.manualNote.textContent = error.message;
  } finally {
    els.manualTranslate.disabled = false;
  }
});
els.scroll.addEventListener("wheel", markManualLyricsScroll, { passive: true });
els.scroll.addEventListener("touchstart", markManualLyricsScroll, { passive: true });
els.scroll.addEventListener("scroll", handleLyricsScroll, { passive: true });
els.scroll.addEventListener("keydown", (event) => {
  if (["ArrowDown", "ArrowUp", "End", "Home", "PageDown", "PageUp", "Space"].includes(event.code)) {
    markManualLyricsScroll();
  }
});
window.addEventListener("resize", () => {
  state.lastRenderKey = "";
  syncFullscreenSizing();
  renderLyrics(state.payload);
});

function startUiTicker() {
  const tick = () => {
    if (state.payload) {
      updateHeader(state.payload);
      if (state.payload.status === "active") {
        const activeIndex = getActiveIndex(state.payload);
        if (activeIndex !== state.activeIndex) {
          renderLyrics(state.payload);
        }
      }
    }

    window.requestAnimationFrame(tick);
  };

  window.requestAnimationFrame(tick);
}

function startStatePolling() {
  const poll = async () => {
    if (!state.pollInFlight) {
      state.pollInFlight = true;
      try {
        await loadState();
      } finally {
        state.pollInFlight = false;
      }
    }

    const nextDelay = state.pendingImmediateRefresh ? 0 : SONG_SYNC_POLL_MS;
    state.pendingImmediateRefresh = false;
    window.setTimeout(poll, nextDelay);
  };

  window.setTimeout(poll, SONG_SYNC_POLL_MS);
}

/* ---------- Display settings, shortcuts, toast ---------- */

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("visible");
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => els.toast.classList.remove("visible"), 1500);
}

function formatOffset(ms) {
  const seconds = (Number(ms) || 0) / 1000;
  if (!seconds) return "0.00s";
  return `${seconds > 0 ? "+" : "-"}${Math.abs(seconds).toFixed(2)}s`;
}

function applyPrefs(options = {}) {
  const { rerender = true } = options;
  document.documentElement.style.setProperty("--lyric-scale", String(prefs.textScale));
  document.body.classList.toggle("hide-translations", !prefs.showTranslation);
  document.body.classList.toggle("hide-phonetic", !prefs.showPhonetic);
  document.body.classList.toggle("hide-timestamps", !prefs.showTimestamps);

  els.textSize.value = String(prefs.textScale);
  els.textSizeValue.textContent = `${Math.round(prefs.textScale * 100)}%`;
  els.offsetValue.textContent = formatOffset(prefs.offsetMs);
  els.offsetValue.title = prefs.offsetMs > 0
    ? "Lyrics are shown early"
    : prefs.offsetMs < 0 ? "Lyrics are shown late" : "No timing adjustment";
  els.prefTranslation.checked = prefs.showTranslation;
  els.prefPhonetic.checked = prefs.showPhonetic;
  els.prefTimestamps.checked = prefs.showTimestamps;
  els.prefTint.checked = prefs.albumTint;
  els.prefTrueFullscreen.checked = prefs.trueFullscreen;
  els.prefWordLinks.checked = prefs.wordLinks;

  if (rerender) {
    state.lastRenderKey = "";
    state.lastAutoCenteredKey = "";
    renderLyrics(state.payload);
  }
}

function setTextScale(value, announce = false) {
  const rounded = Math.round(Number(value) * 20) / 20;
  prefs.textScale = Math.max(TEXT_SCALE_MIN, Math.min(TEXT_SCALE_MAX, rounded || 1));
  savePrefs();
  applyPrefs();
  if (announce) showToast(`Text size ${Math.round(prefs.textScale * 100)}%`);
}

function nudgeOffset(deltaMs) {
  const next = deltaMs === 0 ? 0 : (Number(prefs.offsetMs) || 0) + deltaMs;
  prefs.offsetMs = Math.max(-OFFSET_LIMIT_MS, Math.min(OFFSET_LIMIT_MS, next));
  savePrefs();
  // Let the active line move backwards immediately if lyrics were pushed later.
  state.activeIndex = -1;
  state.lastAutoCenteredKey = "";
  applyPrefs({ rerender: false });
  if (state.payload) renderLyrics(state.payload);
  showToast(prefs.offsetMs === 0
    ? "Lyric timing reset"
    : `Lyrics ${formatOffset(prefs.offsetMs)} ${prefs.offsetMs > 0 ? "earlier" : "later"}`);
}

function setDisplayPanelOpen(open) {
  els.displayPanel.classList.toggle("hidden", !open);
  els.displayToggle.setAttribute("aria-expanded", String(open));
  if (open) wakeFullscreenControls();
}

function wakeFullscreenControls() {
  document.body.classList.remove("controls-idle");
  window.clearTimeout(state.controlsIdleTimer);
  if (!state.fullscreenLyrics) return;
  state.controlsIdleTimer = window.setTimeout(() => {
    const panelOpen = !els.displayPanel.classList.contains("hidden");
    if (state.fullscreenLyrics && !panelOpen) document.body.classList.add("controls-idle");
  }, 2600);
}

function togglePref(key, label) {
  prefs[key] = !prefs[key];
  savePrefs();
  applyPrefs();
  if (label) showToast(`${label} ${prefs[key] ? "on" : "off"}`);
}

function isTypingTarget(target) {
  if (!target) return false;
  if (target.isContentEditable) return true;
  if (target.tagName === "TEXTAREA" || target.tagName === "SELECT") return true;
  return target.tagName === "INPUT" && !["checkbox", "range", "button", "file"].includes(target.type);
}

els.displayToggle.addEventListener("click", () => {
  setDisplayPanelOpen(els.displayPanel.classList.contains("hidden"));
});
els.textSize.addEventListener("input", (event) => setTextScale(event.target.value));
els.offsetEarlier.addEventListener("click", () => nudgeOffset(OFFSET_STEP_MS));
els.offsetLater.addEventListener("click", () => nudgeOffset(-OFFSET_STEP_MS));
els.offsetReset.addEventListener("click", () => nudgeOffset(0));
els.prefTranslation.addEventListener("change", () => togglePref("showTranslation"));
els.prefPhonetic.addEventListener("change", () => togglePref("showPhonetic"));
els.prefTimestamps.addEventListener("change", () => togglePref("showTimestamps"));
els.prefTrueFullscreen.addEventListener("change", () => togglePref("trueFullscreen"));
els.prefWordLinks.addEventListener("change", () => {
  clearWordHighlight();
  togglePref("wordLinks");
});
els.prefTint.addEventListener("change", () => {
  togglePref("albumTint");
  updateAccentFromArtwork();
});

document.addEventListener("keydown", (event) => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
  if (isTypingTarget(event.target)) return;

  const key = event.key;
  let handled = true;
  if (key === "f" || key === "F") {
    setFullscreenLyrics(!state.fullscreenLyrics);
  } else if (key === "Escape") {
    if (!els.displayPanel.classList.contains("hidden")) setDisplayPanelOpen(false);
    else if (state.fullscreenLyrics) setFullscreenLyrics(false);
    else handled = false;
  } else if (key === "c" || key === "C") {
    centerActiveLine({ behavior: "smooth", forceFollow: true });
  } else if (key === "t" || key === "T") {
    togglePref("showTranslation", "Translations");
  } else if (key === "d" || key === "D") {
    setDisplayPanelOpen(els.displayPanel.classList.contains("hidden"));
  } else if (key === "m" || key === "M") {
    els.manualToggle.click();
  } else if (key === "]") {
    nudgeOffset(OFFSET_STEP_MS);
  } else if (key === "[") {
    nudgeOffset(-OFFSET_STEP_MS);
  } else if (key === " " || key === "Spacebar") {
    // Leave Space alone on a focused button or control so it still presses that.
    if (!transportAvailable("toggle") || event.target.closest?.("button, select, input, a")) handled = false;
    else els.ctlToggle.click();
  } else if (key === "n" || key === "N") {
    if (!transportAvailable("next")) handled = false;
    else els.ctlNext.click();
  } else if (key === "p" || key === "P") {
    if (!transportAvailable("previous")) handled = false;
    else els.ctlPrev.click();
  } else if (key === "ArrowRight" || key === "ArrowLeft") {
    if (!transportAvailable("seek") || event.target.closest?.("input, select")) handled = false;
    else seekTo(getPlaybackEstimate() + (key === "ArrowRight" ? 5000 : -5000));
  } else if (key === "+" || key === "=") {
    setTextScale(prefs.textScale + 0.1, true);
  } else if (key === "-" || key === "_") {
    setTextScale(prefs.textScale - 0.1, true);
  } else {
    handled = false;
  }

  if (handled) event.preventDefault();
});

document.addEventListener("mousemove", () => {
  if (state.fullscreenLyrics) wakeFullscreenControls();
}, { passive: true });

if (IS_LOCAL_APP) {
  document.body.classList.add("local-app");
}

// Tell a launcher-started server that this window is going away, so it can shut itself down.
window.addEventListener("pagehide", () => {
  if (!state.apiBase || browserSource) return;
  try {
    fetch(getApiUrl("/api/goodbye"), { keepalive: true, cache: "no-store", mode: "no-cors" }).catch(() => {});
  } catch {
  }
});

async function restoreSavedLanguage() {
  const saved = normalizeLanguageTag(prefs.targetLanguage);
  if (!saved) return;
  const choices = Array.isArray(state.config?.languageChoices) ? state.config.languageChoices : [];
  const match = choices.find((choice) => normalizeLanguageTag(choice.code) === saved);
  if (!match || normalizeLanguageTag(state.config?.targetLanguage) === saved) return;

  if (state.apiBase) {
    els.languageSelect.value = match.code;
    await updateTargetLanguage(match.code);
  } else {
    els.languageSelect.value = match.code;
  }
}

/* ---------- Compact layout switch ----------
 * Half-screen, narrow or tall windows get a slim now-playing bar on top and the lyrics below.
 * The output-language picker moves into the Aa panel there, and back when the window widens.
 */
const COMPACT_QUERY = window.matchMedia("(max-width: 1100px), (max-aspect-ratio: 10 / 11)");
const langPicker = document.querySelector(".lang-picker");
const langPickerHome = langPicker?.parentElement || null;

function applyCompactLayout() {
  const compact = COMPACT_QUERY.matches;
  const changed = document.body.classList.contains("compact-layout") !== compact;
  document.body.classList.toggle("compact-layout", compact);
  if (langPicker) {
    if (compact && langPicker.parentElement !== els.displayPanel) els.displayPanel.prepend(langPicker);
    if (!compact && langPickerHome && langPicker.parentElement !== langPickerHome) langPickerHome.appendChild(langPicker);
  }
  if (!changed) return;
  fitTitle();
  // Rebuild and re-centre the lyrics for the new layout.
  state.lastRenderKey = "";
  state.lastAutoCenteredKey = "";
  if (state.payload) renderLyrics(state.payload);
}

if (COMPACT_QUERY.addEventListener) COMPACT_QUERY.addEventListener("change", applyCompactLayout);
else if (COMPACT_QUERY.addListener) COMPACT_QUERY.addListener(applyCompactLayout);
applyCompactLayout();

/* ---------- The hosted site: find a song, or sign in to Spotify (source.js) ---------- */

/** Pasted lyrics run on the same clock, and through the same translation, as a found song. */
function showPastedLyrics() {
  const lines = parseManualLyrics(els.manualLyrics.value);
  if (!lines.length) throw new Error("Paste lyrics or import a text file first.");
  const timed = lines.some((line) => line.timed);
  browserSource.pick({
    title: els.manualTitle.value.trim() || "Pasted lyrics",
    artist: els.manualArtist.value.trim(),
    durationMs: Math.max(60000, lines.at(-1).timestampMs + 8000),
    lyrics: {
      mode: timed ? "synced" : "plain",
      synced: timed ? lines.map(({ text, timestampMs }) => ({ text, timestampMs })) : [],
      plain: timed ? [] : lines.map((line) => line.text),
      provider: "pasted"
    }
  });
  els.manualPanel.classList.add("hidden");
  els.manualToggle.setAttribute("aria-expanded", "false");
}

function startBrowserSource() {
  const get = (id) => document.getElementById(id);
  const panel = get("song-panel"), toggle = get("song-toggle"), input = get("song-search"), results = get("song-results"), note = get("song-note");
  document.body.classList.add("browser-source");
  els.manualNote.textContent = "Lines with times like [01:23.45] follow the song. Others scroll at a steady pace.";
  els.manualTranslate.textContent = "Show these lyrics";

  const setOpen = (open) => {
    panel.classList.toggle("hidden", !open);
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.addEventListener("click", () => {
    setOpen(panel.classList.contains("hidden"));
    if (!panel.classList.contains("hidden")) input.focus();
  });

  // Search as you type; a newer search cancels the one before it.
  let waiting = 0, search = null;
  const find = async () => {
    const words = input.value.trim();
    search?.abort();
    if (words.length < 2) { results.replaceChildren(); note.textContent = ""; return; }
    search = new AbortController();
    const { signal } = search;
    note.textContent = "Searching";
    try {
      const songs = await browserSource.search(words, signal);
      if (signal.aborted) return;
      note.textContent = songs.length ? "" : "No lyrics found. Try the title and the artist.";
      results.replaceChildren(...songs.map((song) => {
        const row = document.createElement("li"), button = document.createElement("button");
        const title = document.createElement("b"), artist = document.createElement("span"), extra = document.createElement("small");
        button.type = "button";
        title.textContent = song.title;
        artist.textContent = song.artist;
        extra.textContent = song.lyrics.mode === "synced" ? formatMillis(song.durationMs) : "no timing";
        button.append(title, artist, extra);
        button.addEventListener("click", () => {
          browserSource.pick(song);
          setOpen(false);
          showToast("Press play when the song starts");
        });
        row.append(button);
        return row;
      }));
    } catch (error) {
      if (!signal.aborted) note.textContent = "The search didn't answer. Try again in a moment.";
    }
  };
  input.addEventListener("input", () => { window.clearTimeout(waiting); waiting = window.setTimeout(find, 350); });
  get("song-form").addEventListener("submit", (event) => { event.preventDefault(); window.clearTimeout(waiting); find(); });

  // Spotify
  const button = get("spotify-button"), out = get("spotify-out"), setup = get("spotify-setup"), id = get("spotify-id"), said = get("spotify-note");
  get("spotify-redirect").textContent = browserSource.redirectUri();
  get("spotify-copy").addEventListener("click", () => {
    navigator.clipboard.writeText(browserSource.redirectUri()).then(() => showToast("Copied"), () => showToast("Select it and copy"));
  });
  const drawSpotify = () => {
    const { signedIn, mode, problem } = browserSource;
    button.textContent = signedIn && mode === "spotify" ? "Following Spotify" : "Follow my Spotify";
    button.disabled = signedIn && mode === "spotify";
    out.hidden = !signedIn;
    said.textContent = problem || (signedIn ? "" : "Shows whatever you play, on any device.");
    if (signedIn) setup.hidden = true;
  };
  button.addEventListener("click", () => {
    if (browserSource.signedIn) { browserSource.follow(); setOpen(false); return; }
    if (!browserSource.canSignIn()) { said.textContent = "Signing in needs the https address of the site."; return; }
    if (browserSource.clientId()) browserSource.signIn();
    else { setup.hidden = !setup.hidden; }
  });
  out.addEventListener("click", () => browserSource.signOut());
  get("spotify-change").addEventListener("click", () => { id.value = browserSource.clientId(); setup.hidden = !setup.hidden; });
  setup.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = id.value.trim();
    if (!/^[0-9a-f]{32}$/i.test(value)) { said.textContent = "A Client ID is 32 letters and numbers."; return; }
    browserSource.signIn(value);
  });

  window.addEventListener("dual-lyrics-source", () => {
    state.manualMode = false;
    drawSpotify();
    if (browserSource.mode === "spotify" && browserSource.signedIn) setOpen(false);
    loadState();
  });
  window.setInterval(drawSpotify, 2000);

  // Click the line being sung to line the lyrics up with the song.
  els.list.addEventListener("click", (event) => {
    const line = event.target.closest(".lyric-line")?._line;
    if (!line || !Number.isFinite(line.timestampMs) || state.payload?.lyrics?.mode !== "synced" || !transportAvailable("seek") || String(window.getSelection())) return;
    if (browserSource.mode === "picked" && !isPlayingNow()) els.ctlToggle.click();
    // The timing setting moves the lyrics, so take it off again here.
    seekTo(line.timestampMs - (Number(prefs.offsetMs) || 0));
    centerActiveLine({ behavior: "smooth", forceFollow: true });
  });

  browserSource.start();
  drawSpotify();
  setOpen(browserSource.mode !== "spotify");
}

async function bootstrap() {
  if (browserSource) startBrowserSource();
  applyPrefs({ rerender: false });
  await Promise.all([
    fetchConfig(),
    loadState()
  ]);
  await restoreSavedLanguage().catch(() => {});
  updateJumpButton();
  updateFullscreenButton();
  startUiTicker();
  startStatePolling();
  startNowPolling();
}

bootstrap().catch((error) => {
  showConnectionHelp(error);
});
