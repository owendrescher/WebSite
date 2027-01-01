# owentools

## Run everything locally
Double-click `Start OwenTools.cmd` (or run `python server.py`), then open http://127.0.0.1:5055.
Every tool works from that one address. Helpers for Score Studio, Tasks, Articles and Dual Lyrics
start the first time they are needed. Logs are in `.server-logs`.

Needs Python 3.10+. Tasks link previews and Articles also need:

    pip install -r "Daily Task List/requirements.txt"
    playwright install chromium

## Host it publicly
Serve this folder with any static host. `server.py` is for this computer only; don't expose it.
These parts only work locally: Score Studio scan recognition and Ogg export, full
Articles screenshots, and Tasks link previews. Lexis saves in the browser when hosted.

Hosted, Dual Lyrics finds songs by search, or follows Spotify after signing in there. Signing in needs a
free app at developer.spotify.com with the redirect address `https://<your site>/dual-lyrics/spotify.html`.
Its Client ID can be pasted on the page, or put in `CLIENT_ID` in `Dual Lyrics/app/source.js` to have it on
every device. Never put the Client Secret in this folder.

## Where things are
- `tools/` holds most of the tools. The larger and older ones have their own folder beside it.
- `languages/`, `library/`, `world/` and `workshop/` hold only a landing page each. Games is `index.html` here.
- `shared/` has the corner buttons, page loading, sign in, and in `shared/vendor` the outside libraries.
- `older versions/` keeps earlier builds and pictures nothing uses any more. Of these only
  `Dual Lyrics` still has an address, `/roman-scripts/`.

## The five landing pages
Games, Languages, Library, World and Workshop. `app.js` lists which tool is on which page, so moving
a tool to another page is moving its line there. The folders stay where they are.
The portfolio is not a tile: "owen" in the title opens it. `owen.js` has the animations.
`styles.css` holds the shared look, with each page's colours at the top.
`404.html` sends old folder names to the new ones.

## Addresses
Tools have short addresses, such as `/math-quiz/`, and the folders have plain names. `_redirects` is
the list, read by Netlify and by `server.py`. Hosts that ignore it still work: there
`404.html` sends a short address on to the long one.

For a new tool, add its short address to `_redirects`, to `SHORT` and `HOME` in `404.html`, and as `url` in `app.js`.

## Tab icons
`python shared/make-icons.py` draws every icon into `shared/icons` and puts it on the tool's pages. Run it
after adding a tool or moving one to another page: the drawing comes from `ICONS` in `app.js` and the
colours from the landing page the tool is on.

A split is `split?math-quiz+lexis&at=60`: the two tools, then the divider in percent if it isn't in the middle.

## The corner buttons
`shared/ot-corner.js` adds the same buttons to every tool. They appear when the pointer gets near a corner:

- Top left: "ot", back to the launcher.
- Top right: minimize, and split screen (this tool beside the launcher, in `split.html`).
- Bottom right: sign in. The menu itself comes from `shared/owentools-sync.js`; `mlb/owentools-sync.js` is
  a copy of it, so change both.

On touch screens there is a small "ot" tab on the left edge instead: tap it for the launcher, hold it for the
other buttons, slide it up or down to move it.

The launcher also has a finder (type, "/", or Ctrl+K from inside a tool), and the arrow keys, 1 to 5 or a swipe
change page. `manifest.json` lets phones install the site as an app.

Minimizing remembers the tool and scroll position, and puts a button for it on the launcher. In a split,
that side goes to the launcher, and the tool stays loaded so it comes back exactly as it was.

They open over whatever the page has in that corner, so keep about 96px clear at the top right of a header.

For a new tool, add this before `</body>` (one more `../` inside `tools`). The landing pages use the same line with `data-launcher`,
which leaves only sign in:

    <script src="../shared/ot-corner.js" defer></script>

## Smooth loading
`shared/ot-load.js` keeps the previous page on screen until the next one is ready, then cross-fades.
For a new tool, add this right after `<head>`:

    <script src="../shared/ot-load.js"></script>

It also gives every page the same scroll bars, coloured to match the landing page you came from.

## Video tools
Video Finder, Video Editor and Caption Helper share `tools/media-helper`. `client.js` and `engine.js` run in the
page; `server.py` is a small local program that searches YouTube, fetches videos and converts unusual files.
The root `server.py` starts it when a page first needs it.

- It needs `yt-dlp`, `imageio-ffmpeg` and `numpy` (`python -m pip install -U yt-dlp imageio-ffmpeg numpy`), and a copy of ffmpeg
  at `tools/media-helper/.runtime/ffmpeg.exe`, which git leaves out. YouTube changes often, so when fetching fails, update yt-dlp first.
- YouTube clips are fetched in pieces, so only the seconds asked for are downloaded, usually at up to 1080p.
- YouTube sometimes asks for proof that you aren't a bot after many requests. Waiting is the only fix; the page says so when it happens.
- The helper restarts itself when `server.py` has changed, so an old copy can't linger.
- Fetched videos are kept in `tools/media-helper/files`, which git also leaves out. It can be emptied at any time.
- On a public host there is no helper, so searching and links don't work there. Opening files does.

## Rebuilding the data
`sense.js` listens to Chinese, Cantonese, Japanese and Korean with SenseVoice (FunASR model licence). Whisper, in `ears.js`, handles every other language and works out which one is spoken.

`eyes.js` finds captions that are already part of a video's picture, with PP-OCRv6 small (Apache 2.0), so Caption Helper adds only the lines that are missing. It reads Chinese, Japanese and the Latin alphabet. Each character from SenseVoice keeps its own time. Whisper's words are spread over the moments with a voice in them.

Highlight reels are planned and joined in `server.py` (`plan` and `reel`), and arranged in `tools/video-finder/reel.js`. What YouTube says about a video is kept for five hours in `.runtime/looked.json`, because asking too often gets the connection turned away. Before choosing moments, `survey` checks YouTube's small preview pictures for graphics that stay put while the scene changes, such as labels, logos and banners. Videos full of them are left out, and ones at the edge are zoomed past. Clips of people talking start and end with sentences. Moments run until the speaker finishes the thought or the play ends, and captions tell the person speaking from others talking about them.

`track.js` points upright and square frames at whoever matters. It looks through each camera shot five times a second with the same detectors as `engine.js`, plus MediaPipe's pose model for people seen from the side, then follows the main person, stacks two who are too far apart to share the frame, or stays with the movement in a play. For reels, `gather` brings the clips in first and `reel` crops them along that path. Video Editor uses it for clips set to "Follow automatically".

`roman.js` writes other scripts in Latin letters: pinyin from pinyin-pro, its own rules for Korean, Cyrillic, Greek, Georgian and Armenian, and Google Translate for the rest. `progress.js` is the progress panel with the time left. Caption styles are in `tools/caption-helper/style.js`.

`ears.js`, beside them, turns speech into text for Caption Helper and Video Editor. The journal's suggestions come from
a small language model that runs in the browser. Video Editor's looks, transitions, text styles, stickers and sound effects are all in `tools/video-editor/looks.js`. Green screen, cut-outs, glide, layouts, reversing, silence cutting, beat markers, subtitle and project files, GIF and sound exports are in `extras.js`. Post links, photo search (Openverse and Wikimedia Commons) and credits are in `web.js`. Each file's credit is kept in `doc.sources`.

`build_data.py` in `tools/leader-test`, `tools/universe` and `tools/accents` remakes each tool's data from its sources.
`python build_data.py stars` in `tools/universe` remakes only the stars. That tool's facts, stops and planets are in `facts.js`. `tools/accents/build_sentences.py` remakes the practice sentences from `sentences.txt`.
Run the leader one after an election, then `build_parties.py CACHE_FOLDER` for the parties and issues.
`tools/accents/build_voices.py` lists which recordings in the Speech Accent Archive belong to each country and accent. They play from accent.gmu.edu and are CC BY-NC-SA 4.0, so keep the credit and keep the page non-commercial.

`tools/accents/build_origins.py` remakes the map and the sounds of each speaker's own language. New accents go in `accents.txt`: the script leaves out any instruction it
can't match to its source article.

## NHL and NBA Game Centers

`nhl/` and `nba/` share one engine in `shared/arena/`. Its README covers the files, the season logs and how to update them.
