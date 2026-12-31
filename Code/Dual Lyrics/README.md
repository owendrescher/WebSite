# Dual Lyrics

Dual Lyrics is a local browser app designed to feel closer to a Spotify-ready companion product than a terminal script.

It does four things:

- detects the current Spotify desktop track on Windows
- fetches lyrics from LRCLIB with fallback matching and plain-lyrics backup
- follows synced LRC timing when available
- automatically shows translated lyric lines when the song is not already in the chosen output language

## Recommended Format

The main experience is now a local web app served by PowerShell. That format is more marketable than a console shell because it is:

- visual and demo-friendly
- closer to a companion product or Spotify integration surface
- easy to evolve into an overlay, Electron app, or hosted UI later

## Open It (double-click)

- Double-click **`Dual Lyrics.vbs`**. It starts the server in the background (no console window) and opens the app in its own window. If a Dual Lyrics window is already open, it brings that one forward.
- Run **`Create Shortcuts.vbs`** once to put a "Dual Lyrics" icon on the Desktop and in the Start Menu, then right-click it and choose **Pin to taskbar**. The pinned icon starts the server too, so it works even when nothing is running, and the open window shows under that same icon. Run it again if you move this folder.
- Browser: your default browser if it supports app windows (Chrome, Brave, Vivaldi), otherwise any installed Chrome-family browser, otherwise your default browser as a normal window. Edge is never picked unless it is all you have. Force one with `launch-dual-lyrics.ps1 -Browser "C:\path\to\browser.exe"`.
- The background server shuts itself down about 20 seconds after you close the last window (or after 20 idle minutes), so nothing lingers.
- If it won't start, a message box shows the error. The server log is at `%TEMP%\dual-lyrics-server.log`.
- `launch-dual-lyrics.ps1 -BrowserTab` opens a normal browser tab instead of an app window.

## Display Settings and Shortcuts

The **Aa** button opens display settings, all remembered between sessions (along with your output language):

- Text size (in fullscreen this also changes how many lines fit)
- Lyric timing: nudge lyrics earlier/later in 0.25s steps if they feel off
- Show/hide translations, pronunciation, timestamps
- Album colors: tints the accent color from the current album art
- Whether fullscreen lyrics also make the window fill the screen

Keys: `F` fullscreen, `C` follow active line, `T` translations, `[` / `]` timing, `+` / `-` text size, `D` display settings, `M` manual lyrics, `Esc` close/exit.

## How Lyrics Load

The page does the heavy lifting itself, in parallel: it searches LRCLIB (exact match, title + artist, and title-only searches at once, matching artists across alphabets and by song length), then translates and romanizes the whole song in a few batched Google requests, retrying any that fail. Typical time is well under a second for lyrics and one to two seconds for translations.

The local server reports what Spotify is playing and acts as a backup lyric source (lyrics.ovh, Shazam, Genius) when LRCLIB has nothing. It no longer translates unless started with `-ServerTranslation`. Logic lives in `app/pipeline.js`.

## Word Links

Hover a word in a translated line to underline what it corresponds to on the other side (works both ways). Phrases that were translated as a whole, like idioms, get a dotted underline; hovering one shows the meaning in this line next to a word-for-word gloss (and romanization for non-Latin scripts). Hovering a single Chinese/Japanese/etc. word shows its romanization and meaning.

Each line costs one request to Google's web translator, made from the page when you hover it (and for the next few lines ahead). Matching is a best guess. Turn it off under Aa > Word links. Logic lives in `app/word-links.js`.

## Run It From PowerShell

Run one PowerShell command:

```powershell
powershell -ExecutionPolicy Bypass -File .\dual-lyrics.ps1
```

That starts the local server and opens the browser app.

Defaults:

- output language is English
- translation is on by default
- if the detected song is already in English, the site keeps the original lyric-only look

You can still override the default output language at launch:

```powershell
powershell -ExecutionPolicy Bypass -File .\dual-lyrics.ps1 -TargetLanguage es
```

## Optional Terminal Shell

The original shell still exists for debugging and quick testing:

```powershell
powershell -ExecutionPolicy Bypass -File .\lyrics-shell.ps1
```

## Files

- `dual-lyrics-server.ps1`: local HTTP server and JSON API
- `dual-lyrics.ps1`: one-command launcher for the full app
- `Dual Lyrics.vbs`: double-click launcher (no console window)
- `launch-dual-lyrics.ps1`: what the .vbs runs; starts the hidden server and opens or focuses the app window
- `Create Shortcuts.vbs` / `create-shortcuts.ps1`: make Desktop / Start Menu shortcuts you can pin to the taskbar
- `dual-lyrics-windows.ps1`: browser picking and taskbar grouping helpers used by the launcher
- `app/icon.ico`, `app/icon.png`: app icon (shortcut and window icon)
- `SpotifyLyrics.Core.psm1`: shared Spotify, lyrics, sync, and translation logic
- `app/index.html`: product-style interface
- `app/styles.css`: UI styling
- `app/app.js`: client polling, progress, and synced lyric behavior
- `app/word-links.js`: hover word links and idiom popups
- `app/pipeline.js`: in-page lyric search, translation and romanization
- `app/romanize.js`: local romanization fallback
- `lyrics-shell.ps1`: terminal fallback

## Notes

- The app is fully independent of Spotify's Web API.
- It refreshes local Spotify state every five seconds and drops back to idle when Spotify closes.
- Song changes are detected from the local track key, and lyrics are reloaded automatically.
- The primary detector uses the Windows media session API.
- If that fails, there is a process/window-title fallback so the app can still attempt to lock onto the song.
- The lyric lookup path tries exact LRCLIB matches, cleaned title variants, LRCLIB search, and then a plain-lyrics fallback.
- If synced lyrics are missing, the UI estimates progress through plain lyrics and auto-scrolls the active line.
- Translation defaults to a Google web fallback with automatic source-language detection.
- You can change the output language from the site without restarting the app.
- The server is local only and listens on `http://localhost:8974/`.

## Most Productive Next Step

The next move from here is improving local detection quality: album art lookup, better paused-state detection for the fallback path, and a stronger translation provider strategy.
