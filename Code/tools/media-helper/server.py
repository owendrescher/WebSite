"""Helper for Video Finder, Video Editor and Caption Helper. The OwenTools server starts it when it is first needed.

Searches YouTube, finds moments inside a video, brings videos in from a link, and converts files a browser can't open.
Needs: pip install yt-dlp imageio-ffmpeg numpy. Finished files go to files/ beside this one and are deleted after three days.
"""
import difflib, base64, ipaddress, json, os, re, shutil, socket, subprocess, sys, threading, time, urllib.error, urllib.request, uuid
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, quote_plus, urljoin, urlsplit

import imageio_ffmpeg
import numpy as np
import yt_dlp

# YouTube now shortens dates to "2y ago", which yt-dlp can't read yet.
from yt_dlp.extractor.youtube._base import YoutubeBaseInfoExtractor as Base
_parse = Base._parse_time_text
def _dates(self, text, *rest, **more):
    if text and (m := re.search(r"(\d+)\s*(y|mo|w|d|h|m|s) ago", text)):
        return int(time.time()) - int(m[1]) * {"y": 31557600, "mo": 2629800, "w": 604800, "d": 86400, "h": 3600, "m": 60, "s": 1}[m[2]]
    return _parse(self, text, *rest, **more)
Base._parse_time_text = _dates

HERE = Path(__file__).resolve().parent
FILES = HERE / "files"; FILES.mkdir(exist_ok=True)
# yt-dlp only recognises ffmpeg by its plain name.
FFMPEG = HERE / ".runtime" / "ffmpeg.exe" if os.name == "nt" else HERE / ".runtime" / "ffmpeg"
if not FFMPEG.exists():
    FFMPEG.parent.mkdir(exist_ok=True); shutil.copy2(imageio_ffmpeg.get_ffmpeg_exe(), FFMPEG)
FFMPEG = str(FFMPEG)
JOBS, TURN = {}, threading.Semaphore(3)
QUIET = {"quiet": True, "no_warnings": True, "noprogress": True, "socket_timeout": 20, "ffmpeg_location": FFMPEG}
try:  # with "pip install deno yt-dlp-ejs" YouTube offers HD; without it, 360p
    import deno; QUIET["js_runtimes"] = {"deno": {"path": deno.find_deno_bin()}}
except ImportError: pass
SEEN = {}  # searches and moments already looked up

for old in FILES.iterdir():
    if old.is_file() and old.stat().st_mtime < time.time() - 3 * 86400: old.unlink(missing_ok=True)


def public(address):
    try:
        parts = urlsplit(address)
        return parts.scheme in ("http", "https") and bool(parts.hostname) and all(ipaddress.ip_address(f[4][0]).is_global for f in socket.getaddrinfo(parts.hostname, None))
    except (ValueError, OSError): return False


def plain(error):
    text = re.sub(r"\x1b\[[\d;]*m|^ERROR:\s*(\[[^\]]+\]\s*)?([\w-]+:\s)?", "", str(error)).strip()
    if re.search(r"not a bot|HTTP Error 429|too many requests", text, re.I): return "YouTube is turning away this connection for now because of too many requests. It usually passes within an hour. Until then, play the video on YouTube, or open a file you already have."
    if re.search(r"confirm your age|age.restricted|inappropriate for some", text, re.I): return "YouTube only shows this video to people who are signed in and old enough, so it can't be saved here."
    if re.search(r"private video|members.only|been removed|unavailable|not available", text, re.I): return "This video is private, removed or not shown in your country, so it can't be saved."
    if re.search(r"log.?in|sign in|cookies|private|rate.?limit", text, re.I): return "That site wants you to be signed in to see this video. Save the video to this computer and open the file instead."
    if "HTTP Error 404" in text or "does not exist" in text: return "Nothing was found at that link. Check that it is spelled right."
    if "Unsupported URL" in text: return "No video was found at that link."
    return text.split("\n")[0][:240] or "The video did not come."


# ---- searching ----
def sieve(f):
    """YouTube's own search filters, packed the way its address expects."""
    def pair(field, value): return bytes([field << 3, value]) if field < 16 else bytes([(field << 3 & 127) | 128, field >> 4, value])
    inner = pair(2, 1)
    if f.get("since"): inner = pair(1, int(f["since"])) + inner
    if f.get("size"): inner += pair(3, int(f["size"]))
    for key, field in (("hd", 4), ("captions", 5), ("cc", 6), ("fourk", 14)):
        if f.get(key): inner += pair(field, 1)
    return base64.urlsafe_b64encode((pair(1, int(f["sort"])) if f.get("sort") else b"") + bytes([18, len(inner)]) + inner).decode()


def search_one(q, f, count):
    key = json.dumps([q, f, count], sort_keys=True)
    if key in SEEN: return SEEN[key]
    with yt_dlp.YoutubeDL({**QUIET, "extract_flat": True, "playlistend": count, "extractor_args": {"youtubetab": {"approximate_date": [""]}}}) as y:
        info = y.extract_info(f"https://www.youtube.com/results?search_query={quote_plus(q)}&sp={quote_plus(sieve(f))}", download=False)
    out = []
    for e in info.get("entries") or []:
        if not e or not re.fullmatch(r"[\w-]{11}", e.get("id") or ""): continue
        when = e.get("timestamp")
        out.append({"id": e["id"], "title": e.get("title") or "", "about": e.get("description") or "", "seconds": e.get("duration"), "channel": e.get("channel") or e.get("uploader") or "",
                    "views": e.get("view_count"), "year": time.gmtime(when).tm_year if when else None, "live": e.get("live_status") == "is_live", "short": "/shorts/" in (e.get("url") or "")})
    SEEN[key] = out
    return out


def search(ask):
    queries = [str(q)[:150] for q in ask.get("queries", []) if str(q).strip()][:5]
    found, errors = {}, []
    def run(q):
        try: return search_one(q, ask.get("filters") or {}, 40)
        except Exception as e: errors.append(plain(e)); return []
    with ThreadPoolExecutor(3) as pool:
        for turn, rows in enumerate(pool.map(run, queries)):
            for place, r in enumerate(rows):
                hit = found.setdefault(r["id"], {**r, "rank": 0}); hit["rank"] += 1 / (place + 8 + turn * 3)
    if not found and errors: raise RuntimeError(errors[0])
    return {"ok": True, "videos": sorted(found.values(), key=lambda r: -r["rank"])}


def peaks(heat, total):
    """Where people go back to watch again. Each peak is judged against the minutes around it, since replays always thin out towards the end of a video."""
    heat = heat or []; v = [h["value"] for h in heat]; out = []
    for n, h in enumerate(heat):
        # Openings and endings are replayed by people arriving and leaving.
        if h["start_time"] < max(2, total * .03) or h["end_time"] > total * .985: continue
        if (n and v[n - 1] > v[n]) or (n + 1 < len(v) and v[n + 1] >= v[n]): continue
        lift = v[n] - sorted(v[max(2, n - 9):n + 10])[len(v[max(2, n - 9):n + 10]) // 2]
        if lift > .03: out.append({"at": (h["start_time"] + h["end_time"]) / 2, "wide": h["end_time"] - h["start_time"], "value": v[n], "lift": lift, "score": min(1, .45 * v[n] + 1.1 * lift)})
    return sorted(out, key=lambda h: -h["score"])


def moments(ask):
    """Stretches worth watching: the most replayed parts, chapters that fit, and where the words are spoken."""
    vid, length = str(ask.get("id")), max(2.0, min(600.0, float(ask.get("length") or 10)))
    words = [w.lower() for w in ask.get("words", []) if len(w) > 2][:8]
    if not re.fullmatch(r"[\w-]{11}", vid): raise ValueError("Not a YouTube video")
    info = SEEN.get(vid)
    if not info:
        raw = look(f"https://www.youtube.com/watch?v={vid}")
        info = {k: raw.get(k) for k in ("heatmap", "chapters", "duration", "upload_date", "height")}; info["lines"] = []
        tracks = raw.get("subtitles") or {}; auto = raw.get("automatic_captions") or {}
        track = next((tracks[k] for k in tracks if k.startswith("en")), None) or auto.get("en-orig") or auto.get("en") or next(iter(tracks.values()), None)
        link = next((t["url"] for t in track or [] if t.get("ext") == "json3"), None)
        if link:
            try:
                with urllib.request.urlopen(urllib.request.Request(link, headers={"User-Agent": "Mozilla/5.0"}), timeout=12) as r:
                    for e in json.load(r).get("events", []):
                        text = "".join(s.get("utf8", "") for s in e.get("segs") or []).strip()
                        if text: info["lines"].append([e.get("tStartMs", 0) / 1000, text])
            except (OSError, ValueError): pass
        SEEN[vid] = info
    total, out = info["duration"] or 0, []
    def add(middle, why, score, lead=.5):
        start = max(0.0, min(middle - length * lead, total - length)) if total else max(0.0, middle)
        if not any(abs(start - o["start"]) < length * .8 for o in out): out.append({"start": round(start, 1), "end": round(min(start + length, total or start + length), 1), "why": why, "score": round(score, 3)})
    if total and total <= length * 1.6: out.append({"start": 0, "end": total, "why": "The whole video", "score": 1.2})
    else:
        for c in info["chapters"] or []:
            if any(w in (c.get("title") or "").lower() for w in words): add(c["start_time"], f"Chapter: {c['title']}", 1.1, 0)
        for t, text in info["lines"]:
            hits = sum(w in text.lower() for w in words)
            if hits: add(t, f"Said here: “{text[:70]}”", .55 + .12 * hits, .3)
        for h in peaks(info["heatmap"], total)[:8]: add(h["at"], "Most replayed" if h["value"] > .6 else "Replayed more than the parts around it", .55 + h["score"] * .6)
    out.sort(key=lambda o: -o["score"])
    return {"ok": True, "moments": out[:8], "uploaded": info["upload_date"], "heat": [round(h["value"], 3) for h in info["heatmap"] or []], "seconds": total}


# ---- highlight reels ----
RATE, WIDE, TALL = 12.5, 32, 18  # the small grey copy that plays are judged on


def shrink(tile):
    """Any preview picture as 160 by 90 numbers."""
    k = max(1, tile.shape[1] // 160); h, w = tile.shape[0] // k * k, tile.shape[1] // k * k; t = tile[:h, :w].astype(np.float32).reshape(h // k, k, w // k, k).mean((1, 3))
    return t[np.linspace(0, t.shape[0] - 1, 90).round().astype(int)][:, np.linspace(0, t.shape[1] - 1, 160).round().astype(int)]


def previews(info):
    """Small pictures from all through a video, out of at most four of its preview sheets."""
    b = info.get("sheets"); out = []
    if not b: return np.zeros((0, 90, 160), np.float32)
    n = len(b["urls"]); urls = b["urls"] if n <= 4 else [b["urls"][int((k + .5) * n / 4)] for k in range(4)]
    def sheet(u):
        try: d = subprocess.run([FFMPEG, "-loglevel", "error", "-i", "-", "-f", "image2pipe", "-vcodec", "pgm", "-"], input=grab(u, {"User-Agent": "Mozilla/5.0"}, 2), capture_output=True).stdout; head = d.split(b"\n", 3); W, H = map(int, head[1].split()); return np.frombuffer(head[3], np.uint8)[:W * H].reshape(H, W)
        except (OSError, ValueError, IndexError): return None
    with ThreadPoolExecutor(4) as pool: sheets = [a for a in pool.map(sheet, urls) if a is not None]
    for a in sheets:
        w = a.shape[1] // b["columns"]; h = round(w * b["h"] / b["w"])
        out += [shrink(a[y * h:(y + 1) * h, x * w:(x + 1) * w]) for y in range(a.shape[0] // h) for x in range(b["columns"])]
    out = [f for f in out if f.std() > 12]; return np.array(out, np.float32) if out else np.zeros((0, 90, 160), np.float32)


def fixed(F):
    """Where edges stay put while the scene changes: labels, logos, banners, countdown numbers. Gives a 90 by 160 map."""
    gx, gy = np.zeros_like(F), np.zeros_like(F); gx[:, :, 1:-1] = F[:, :, 2:] - F[:, :, :-2]; gy[:, 1:-1] = F[:, 2:] - F[:, :-2]; mag = np.hypot(gx, gy)
    on = (((mag > 28).mean(0) > .4) & (np.hypot(gx.mean(0), gy.mean(0)) / (mag.mean(0) + 1e-3) > .5)).astype(np.float32); on[:2] = on[-2:] = 0; on[:, :2] = on[:, -2:] = 0
    # Lettering is dense. Single specks are chance.
    pad = np.pad(on, 2); near = sum(pad[2 + y:92 + y, 2 + x:162 + x] for y in range(-2, 3) for x in range(-2, 3)) / 25; near = near > .36; near[:, near[10:80].mean(0) > .5] = False; return near  # a line from top to bottom is a split screen


def window(mask, spare=6):
    """The part of the picture to keep so that fixed graphics fall outside it, zooming no further than it must. Under 84% only suits people talking, so the caller decides."""
    total = np.pad(mask.astype(float).cumsum(0).cumsum(1), ((1, 0), (1, 0))); best = None
    for size in (1, .97, .94, .91, .88, .86, .84, .81, .78, .75, .72, .68, .65):
        h, w = int(90 * size), int(160 * size)
        for y in range(0, 90 - h + 1):
            for x in range(0, 160 - w + 1, 2):
                n = total[y + h, x + w] - total[y, x + w] - total[y + h, x] + total[y, x]; cost = n + (1 - size) * 420 + (abs(x + w / 2 - 80) * 2 + abs(y + h / 2 - 45)) * .25
                if n <= spare and (best is None or cost < best[0]): best = (cost, [round(x / 160, 3), round(y / 90, 3), round(w / 160, 3), round(h / 90, 3)])
    return best and best[1]


def scenes(F):
    """One picture of each different shot."""
    low = F.reshape(len(F), 10, 9, 16, 10).mean((2, 4)).reshape(len(F), -1); low = low - low.mean(1, keepdims=True); pick = []
    for i in range(len(F)):
        if all(np.abs(low[i] - low[j]).mean() > 16 for j in pick): pick.append(i)
    return pick


def banner(clip):
    """A news strip or label along the bottom during this one clip, which a check of the whole video can miss. Gives the strip's map and its size."""
    if len(clip) < 4: return None, 0
    mask = fixed(clip).astype(np.float32); mask[:58] = 0; rows = mask[58:].mean(1); return mask, float((rows > .3).mean())


def survey(info, tall=False):
    """How good a source a video is, from its preview pictures alone. cover: how much of it sits under fixed graphics. still: how often nothing changes."""
    F = previews(info)
    if len(F) < 6: return {"cover": 0, "crop": None, "still": 0, "scenes": 0}
    pick = scenes(F)
    still = float((np.abs(np.diff(F, axis=0)).mean((1, 2)) < 1.2).mean())
    # With only a few different shots, the scenery itself stays put and can't be told from a label, so only the edges of the picture are judged.
    mask = fixed(F[pick[:60]] if len(pick) >= 4 else F)
    if len(pick) < 16: mask[18:66, 24:136] = False
    few = 6 if len(pick) >= 16 else 150  # a little steady scenery is no label
    count = mask.astype(np.float32)
    if tall: count[:, :34] *= .15; count[:, 126:] *= .15; mask = mask & (count > .5)  # an upright frame leaves the corners out
    if few > 6: count[:26, 30:118] *= .35  # signs and flags behind a speaker are at the top, banners at the bottom
    full = window(count, few) if count.sum() > few else [0, 0, 1, 1]
    return {"cover": float(mask.mean()), "crop": full if full and full[2] < 1 else None, "hidden": full is not None, "still": still, "scenes": len(pick)}


REACTS = re.compile(r"laugh|applau|cheer|boo(s|ing)|gasp", re.I)
def said(info):
    """Every word with its time, from YouTube's captions, and where the audience reacts."""
    key = "words-" + str(info.get("id"))
    if key in SEEN: return SEEN[key]
    tracks, auto, words, react = info.get("subtitles") or {}, info.get("automatic_captions") or {}, [], []
    track = auto.get("en-orig") or auto.get("en") or next((tracks[k] for k in tracks if k.startswith("en")), None); link = next((t["url"] for t in track or [] if t.get("ext") == "json3"), None)
    if link:
        try:
            for e in json.loads(grab(link, {"User-Agent": "Mozilla/5.0"}, 2)).get("events", []):
                for g in e.get("segs") or []:
                    t, text = (e.get("tStartMs", 0) + g.get("tOffsetMs", 0)) / 1000, g.get("utf8", "").replace("\n", " ").strip()
                    if not text: continue
                    if re.fullmatch(r"(>>\s*)?[\[(].*[\])]", text): react += [t] if REACTS.search(text) else []
                    else: words.append((t, text.replace(">>", "").strip()))
        except (OSError, ValueError): pass
    SEEN[key] = (sorted(w for w in words if w[1]), react); return SEEN[key]


NARRATOR = re.compile(r"\b(subscribe|welcome back|joining us|joins us|our (reporter|correspondent)|i'm \w+ \w+ (with|for|in)|coming up|stay tuned|let's (take a )?(listen|look)|breaking news|according to|sources say|hit the like|in this video|eyewitness news|back to you|reporting (live )?from|the mayor says|check this out|this (guy|man) is|(next|first|special) guest|years old)\b", re.I)
OWN = re.compile(r"^(i|i'm|i've|i'll|i'd|me|my|we|we're|we've|we'll|us|our)$", re.I)
SMALLTALK = re.compile(r"(pleasure|joy|honou?r|great|good|glad|nice) to (be here|have you|see you|meet you|be with)|thank(s| you)( all| both)?( so much)? for (having|joining|coming|being)|how are you|please welcome|give it up for|ladies and gentlemen|thank you,? thank you", re.I)
def is_name(word, who):
    """A name as captions may have misspelled it, such as Zoran for Zohran."""
    return word in who or any(len(w) > 4 and w[0] == word[:1] and abs(len(w) - len(word)) < 3 and difflib.SequenceMatcher(None, w, word).ratio() > .8 for w in who)


def own_words(text, who):
    """Is this the person speaking, or someone talking about them? People rarely say their own name. Gives 0.4 to 1.25."""
    words = re.findall(r"[\w']+", text.lower())
    if len(words) < 8: return 1.0
    named = sum(is_name(w.removesuffix("'s"), who) for w in words) / len(words); asked = sum(w in ("you", "your", "you're", "you've") for w in words) / len(words) + (.05 if text.rstrip().endswith("?") else 0) + (.06 if re.search(r"\b(mr\.?|madam) \w+|\bassembly(man|member),", text, re.I) else 0); mine = sum(bool(OWN.match(w)) for w in words) / len(words)
    return max(.4, min(1.25, .92 + min(.28, mine * 2.2) - min(.4, named * 14) - min(.4, max(0, asked - .035) * 6) - (.3 if NARRATOR.search(text) else 0) - .22 * min(2, len(SMALLTALK.findall(text)))))


def talked_about(info, who):
    """How much of a video is someone else discussing the person: their name, again and again."""
    words = [w[1].lower().strip(".,!?\"").removesuffix("'s") for w in said(info)[0]]
    return 0 if len(words) < 60 or not who else sum(is_name(w, who) for w in words) / len(words) * 100


def voice_of(info): return min((f for f in info.get("formats") or [] if f.get("protocol") == "m3u8_native" and f.get("vcodec") == "none"), key=lambda f: (-(f.get("language_preference") or -1), f.get("tbr") or f.get("quality") or 0), default=None)


def levels(file):
    """Loudness, four times a second."""
    raw = subprocess.run([FFMPEG, "-hide_banner", "-loglevel", "error", "-protocol_whitelist", "file", "-i", str(file), "-vn", "-ac", "1", "-ar", "8000", "-f", "s16le", "-"], stdin=subprocess.DEVNULL, capture_output=True).stdout
    wave = np.frombuffer(raw[:len(raw) // 4000 * 4000], np.int16).astype(np.float32).reshape(-1, 2000); return np.sqrt((wave ** 2).mean(1)) if len(wave) else np.zeros(1)


def listen(info, start, end, file):
    try: at = pieces(voice_of(info), start, end, file, lambda *a: None); return levels(file), at
    finally: file.unlink(missing_ok=True)


def sketch(info, start, end, tag):
    """A tiny copy of one stretch: when the camera cuts, how much moves, and how loud it is. Also keeps it on disk for a thumbnail."""
    streams = [f for f in info.get("formats") or [] if f.get("protocol") == "m3u8_native"]
    sights = [f for f in streams if f.get("vcodec") not in (None, "none") and (f.get("height") or 0) >= 140]; voice = voice_of(info)
    if not sights or not voice: raise RuntimeError("No streamed copy")
    files = [FILES / f"{tag}.{k}.part" for k in "va"]
    with ThreadPoolExecutor(2) as pool: at = list(pool.map(lambda p: pieces(p[0], start, end, p[1], lambda *a: None), zip((min(sights, key=lambda f: (f["height"], f.get("tbr") or 0)), voice), files)))
    run = lambda file, *a: subprocess.run([FFMPEG, "-hide_banner", "-loglevel", "error", "-protocol_whitelist", "file", "-i", str(file), *a, "-"], stdin=subprocess.DEVNULL, capture_output=True).stdout
    raw = np.frombuffer(run(files[0], "-vf", f"fps={RATE},scale={WIDE}:{TALL}:flags=area,format=gray", "-f", "rawvideo"), np.uint8); pics = raw[:len(raw) // (WIDE * TALL) * WIDE * TALL].reshape(-1, TALL, WIDE).astype(np.float32)
    loud = levels(files[1])
    files[1].unlink(missing_ok=True)
    if len(pics) < 10: files[0].unlink(missing_ok=True); raise RuntimeError("Nothing to look at")
    sharp = np.frombuffer(run(files[0], "-vf", "fps=2,scale=160:90,format=gray", "-f", "rawvideo"), np.uint8); sharp = sharp[:len(sharp) // 14400 * 14400].reshape(-1, 90, 160).astype(np.float32)
    step = np.abs(np.diff(pics, axis=0)).mean((1, 2)); around = np.array([np.median(step[max(0, i - 6):i + 7]) for i in range(len(step))])
    cuts = [at[0] + (i + 1) / RATE for i in range(len(step)) if step[i] > 14 and step[i] > 3.2 * around[i] + 4 and step[i] == step[max(0, i - 3):i + 4].max()]
    return {"at": at[0], "pics": pics, "step": step, "cuts": cuts, "sharp": sharp, "loud": loud, "loud_at": at[1], "file": files[0]}


def noise(k, a, b):
    part = k["loud"][max(0, int((a - k["loud_at"]) * 4)):max(1, int((b - k["loud_at"]) * 4))]; return float(part.mean()) if len(part) else 0.0


def play_around(k, middle, want, low, high):
    """Start on the camera cut before the moment and end on one after it, so a play isn't chopped."""
    before = [c for c in k["cuts"] if middle - want * .7 <= c <= middle - min(1.5, want * .15)]; start = before[-1] if before else middle - want * .4
    after = [c for c in k["cuts"] if start + want * .75 <= c <= start + want * 1.5]; end = min(after, key=lambda c: abs(c - start - want)) if after else start + want
    # A hair inside each cut, so no frame of the neighbouring shot shows.
    return max(low, start + (.08 if before else 0)), min(high, end - (.1 if after else 0))


LEADS = re.compile(r"^(a|an|the|of|to|in|on|at|for|and|or|but|that|is|are|was|were|i|i'm|i've|you|he|she|we|they|my|your|his|her|our|their|with|by|as|if|so|because|who|not|don't|would|will|can|have|has|had|be|very|this)$", re.I)
def words_around(info, k, t, want, low, high):
    """For people talking: whole sentences around the moment, and the laugh or applause that follows."""
    words = [w for w in said(info)[0] if low <= w[0] <= high]; loud, at = k["loud"], k["loud_at"]
    if len(words) > 6:
        begins = [words[0][0]] + [b[0] for a, b in zip(words, words[1:]) if b[0] - a[0] > .9 or re.search(r"[.?!]$", a[1])]
        ends = [min(a[0] + .75, b[0] - .06) for a, b in zip(words, words[1:]) if b[0] - a[0] > .9 and not LEADS.match(a[1].strip(",")) and not re.search(r"(,|\blike,?)$", a[1], re.I) or re.search(r"[.?!]$", a[1])] + [words[-1][0] + .7]
    else:  # no captions: the quiet gaps between phrases
        level = np.percentile(loud, 60) * .42; quiet = loud < level; begins = [at + i / 4 for i in range(1, len(quiet)) if quiet[i - 1] and not quiet[i]]; ends = [at + i / 4 for i in range(1, len(quiet)) if not quiet[i - 1] and quiet[i]]
    ends = sorted(ends + [x + 1.8 for x in said(info)[1] if low <= x <= high - 1.8])  # applause closes a line
    early = [x for x in begins if t - want * .9 <= x <= t + .6]
    # The set-up matters in speech: take the earliest sentence that still leaves room for the moment itself.
    near = [x for x in early if x >= t - want * .55] or early; start = (near[0] if near else t - want * .4) - .12
    late = [x for x in ends if start + want * .75 <= x <= start + want * 2]; end = 0
    if late:
        # The best place to stop is where the speaker lets it land: a long pause, or the laugh and applause after the line.
        react = said(info)[1]; after = lambda x: next((w[0] for w in words if w[0] > x), x + 2) - x; landed = lambda x: min(1.6, max(0, after(x))) + (1.4 if any(x - 2 < q < x + 1.6 for q in react) else 0) + min(.8, .5 * max(0, noise(k, x, x + 1) / (float(np.median(loud)) + 1e-6) - 1)) - .5 * abs(x - start - want * 1.25) / want
        end = max([x for x in late if x >= t + 1] or late, key=landed)
    if not end:
        # Captions without punctuation: stop in the longest breath, and not straight after a word that leads on to the next.
        gaps = [(b[0] - a[0] - .06 * len(a[1]) - (.5 if LEADS.match(a[1]) else 0), min(a[0] + .35 + .07 * len(a[1]), b[0] - .06)) for a, b in zip(words, words[1:]) if start + want * .8 <= b[0] <= start + want * 1.7]
        if gaps: end = max(gaps)[1]
        else: spots = np.arange(start + want * .9, min(high, start + want * 1.5), .25); end = float(min(spots, key=lambda x: noise(k, x - .25, x + .25))) if len(spots) else start + want
    # Stay for the reaction.
    usual = float(np.median(loud)) + 1e-6; more = end
    while more < min(high, end + 3) and noise(k, more, more + .5) > usual * 1.15 and not any(more + .1 < w[0] < more + .5 for w in words): more += .5
    return max(low, start), min(high, more)


def prints(k, a, b):
    """What the clip looks like, for spotting the same play in another video."""
    p = k["pics"][int((a - k["at"]) * RATE):int((b - k["at"]) * RATE):3]; p = p[:, 2:16, 2:30].reshape(len(p), 7, 2, 14, 2).mean((2, 4))  # score bars and logos sit at the edges
    p = p.reshape(len(p), -1)
    return (p - p.mean(1, keepdims=True)) / (p.std(1, keepdims=True) + 6)


def alike(a, b):
    if len(a) < 4 or len(b) < 4: return False
    near = np.array([np.abs(b - x).mean(1).min() for x in a[::2]]); return bool((near < .42).mean() > .35)


def candidates(vid, want, most, tag, view=None, who=()):
    """The best moments in one video, each with its exact cuts."""
    info = look(f"https://www.youtube.com/watch?v={vid}"); total = info.get("duration") or 0; out, kept = [], []; view = view or survey(info); who = set(who)
    if not total: return []
    words, react = said(info); hot = peaks(info.get("heatmap"), total)[:most + 1]; MOST, MORE = "Most replayed", "Replayed more than the parts around it"
    spans = [(h["at"], h["wide"], h["score"], MOST if h["value"] > .6 else MORE, h["value"]) for h in hot]
    # A short clip is one moment. People replay its start, so the graph says little.
    if total <= want * 2: spans = [(total * .5, 0, .62, "A short clip of one moment", None)]
    if len(spans) < most and react and total > want * 2.2:  # where the audience laughs or claps, just after the line that did it
        taken = [x[0] for x in spans]
        for t in react:
            if max(4, total * .02) < t < total * .97 and not any(abs(t - x) < want * 1.6 for x in taken): taken.append(t); spans.append((t - 1.5, 0, .44, "The audience reacts here", None))
            if len(spans) >= most + 2: break
    if not spans:  # No replay figures: listen for where the crowd and commentators get loud, in the first fifteen minutes.
        upto = min(total, 900); loud, loud_at = listen(info, 0, upto, FILES / f"{tag}-w.part"); n = max(1, int(want * 4)); run = np.convolve(loud, np.ones(n) / n, "same"); base, spread = float(np.median(run)), float(run.std()) + 1e-6; taken = []
        for i in np.argsort(-run):
            t = float(loud_at + i / 4)
            if t < max(4, total * .03) or t > upto * .97 or any(abs(t - x) < want * 2 for x in taken): continue
            taken.append(t); spans.append((t, 0, float(min(.5, .25 + .08 * (run[i] - base) / spread)), "Loudest part, YouTube has no replay data for this video", None))
            if len(spans) >= most + 1: break
    try:
        edges = [(max(0, t - wide / 2 - want * 1.3), min(total, t + wide / 2 + want * 2.1)) for t, wide, *_ in spans]
        def quick(n):
            try: return sketch(info, *edges[n], f"{tag}-{n}")
            except (RuntimeError, ValueError, OSError): return None
        with ThreadPoolExecutor(3) as pool: looks = list(pool.map(quick, range(len(spans))))
        # Whether this is a video of people talking or of something happening is judged on all its moments together, so one slow play isn't cut like a speech.
        calm = [float(np.median(k["step"])) < 1.9 for k in looks if k]; speech = sum(calm) * 2 > len(calm)
        for (t, wide, score, why, value), (a, b), k in zip(spans, edges, looks):
            if not k: continue
            kept.append(k["file"])
            # In a long video one step of the replay graph covers many seconds. The loudest part of it is the moment.
            if wide > want: spots = np.arange(t - wide / 2, t + wide / 2, .5); t = float(max(spots, key=lambda x: noise(k, x - 1, x + 3)))
            stir_near = lambda p, q: k["step"][max(0, int((p - k["at"]) * RATE)):max(1, int((q - k["at"]) * RATE))]; mood = stir_near(t - want / 2, t + want / 2); talk = len(mood) > 0 and float(np.median(mood)) < (3 if speech else .7)
            if total <= want * 1.7: start, end = max(a, .3 if total > want else 0), min(b, total - (.4 if total > want else .1))  # short enough to show from start to finish
            elif talk: start, end = words_around(info, k, t, want, a, b)
            else:
                if why.startswith("Loudest"): t = max(a, t - want * .3)  # the noise comes at the end of a play
                start, end = play_around(k, t, want, a, b)
            lo, hi = int((start - k["at"]) * RATE), int((end - k["at"]) * RATE); moving, light = k["step"][lo:hi], k["pics"][lo:hi]
            if end - start < min(want * .62, total * .7) or not len(moving) or light.mean() < 14: continue
            stir = float(np.median(moving)); frozen = float((moving < .12).mean())
            # Photographs, slides and title cards: nothing moves at all.
            if frozen > .45: continue
            clip = k["sharp"][int((start - k["at"]) * 2):int((end - k["at"]) * 2)]; crop = view["crop"] if view["crop"] and (talk or view.get("tall") or view["crop"][2] >= .84) else None
            strip, size = banner(clip); under = 0
            if size > .2:  # this stretch has its own banner: zoom past it if that is possible
                own = window(strip, 60); free = talk or view.get("tall"); crop = own if free and own and own[2] < 1 else crop; under = 0 if crop and free else size * .3
            cover = under + float(fixed(clip).mean()) if not talk and len(clip) > 5 else .012 if crop else view["cover"] + under
            edge = light[:, :, [0, 1, 2, -3, -2, -1]]; boxed = float((edge.max((1, 2)) < 30).mean()) > .3  # a phone video with black sides
            if boxed and not (talk and view.get("tall")): score *= .4
            text = " ".join(w[1] for w in words if start - .2 <= w[0] <= end); reacted = any(start < x < end + 1 for x in react)
            out.append({"id": vid, "start": round(start, 2), "end": round(end, 2), "why": why, "replay": value, "talk": talk, "said": text[:300], "crop": crop, "stir": round(stir, 2), "cover": round(cover, 4),
                        "score": (.35 + .45 * min(1, score) + (.18 if reacted else 0) if speech else score + (.1 if reacted else 0)) * ((own_words(text, who) if len(text) > 25 else .45 if words else 1) if speech else 1) * (min(1, .6 + stir / 10) if not talk else 1) * (1 - min(.45, cover * 3.5)), "prints": prints(k, start, end), "sketch": k})
        out.sort(key=lambda c: -c["score"]); chosen = []
        for c in out:
            if any(c["start"] < o["end"] + .5 and o["start"] < c["end"] + .5 or alike(c["prints"], o["prints"]) for o in chosen): continue
            k = c.pop("sketch"); pic = FILES / f"{tag}-{len(chosen)}.jpg"
            subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-protocol_whitelist", "file", "-i", str(k["file"]), "-ss", f"{c['start'] - k['at'] + (c['end'] - c['start']) * .45:.2f}", "-frames:v", "1", str(pic)], stdin=subprocess.DEVNULL, capture_output=True)
            c["picture"] = f"/tools/media-helper/files/{pic.name}" if pic.exists() else None; chosen.append(c)
            if len(chosen) >= most: break
        return chosen
    finally:
        for f in kept: f.unlink(missing_ok=True)


def same_words(a, b):
    """The same line from two broadcasters."""
    cut = lambda t: re.findall(r"[a-z']+", t.lower()); a, b = cut(a), cut(b); three = lambda w: {tuple(w[i:i + 3]) for i in range(len(w) - 2)}; x, y = three(a), three(b)
    return min(len(x), len(y)) >= 5 and len(x & y) / min(len(x), len(y)) > .3


def plan(ask):
    """Choose clean videos, pick the best moments across them, and show each moment once."""
    videos = [v for v in ask.get("videos", []) if re.fullmatch(r"[\w-]{11}", str(v.get("id")))][:12]; total, want = max(10.0, min(600.0, float(ask.get("seconds") or 60))), max(3.0, min(30.0, float(ask.get("each") or 15)))
    if not videos: raise ValueError("Choose at least one video to take clips from.")
    picky = bool(ask.get("auto")); need = min(len(videos), 7 if picky else 8); who = {w for w in re.findall(r"[a-z']+", str(ask.get("who") or "").lower()) if len(w) > 2}; people = bool(ask.get("people"))
    def work(j, name):
        missed, found, good = [], [], []; j["note"] = "Checking which videos are clean"
        def check(n):
            v = videos[n]
            if j.get("stop") or len([g for g in good if g[2] < .012]) >= need: return
            try: info = look(f"https://www.youtube.com/watch?v={v['id']}"); view = survey(info, bool(ask.get("tall"))); view["tall"] = bool(ask.get("tall"))
            except Exception as e: missed.append([v.get("title"), plain(e)]); return
            tall = (info.get("sheets") or {}).get("h", 0) > (info.get("sheets") or {}).get("w", 1)
            # What stays on screen after zooming past it. A banner no zoom can hide counts in full.
            bad = (min(.02, view["cover"] * .25) if view.get("hidden") else view["cover"]) + (.05 if view["still"] > .45 else 0) + (.02 if tall and not ask.get("tall") else 0)
            about = talked_about(info, who) if people else 0; view["about"] = about
            if picky: bad += min(.05, max(0, about - .5) * .03)
            good.append((n, view, bad)); j["done"] = .3 * len(good) / need; j["note"] = f"Checked {len(good)} {'video' if len(good) == 1 else 'videos'}"
        with ThreadPoolExecutor(2) as pool: list(pool.map(check, range(len(videos))))
        if j.get("stop"): raise Stopped
        if not good: raise RuntimeError(missed[0][1] if missed else "None of those videos could be used.")
        if picky:  # the cleanest ones, but a better match still counts
            good.sort(key=lambda g: g[2] * 9 + g[0] * .018); dropped = [g for g in good[need:]] + [g for g in good[:need] if g[2] > .06]; good[:] = [g for g in good[:need] if g[2] <= .06] or good[:2]
            missed += [[videos[g[0]].get("title"), "more about the person than from them" if g[1].get("about", 0) > 1.2 else "graphics over the picture" if g[1]["cover"] > .012 else "mostly still pictures" if g[1]["still"] > .45 else "others fit better"] for g in dropped if g not in good]
        done = [0]; most = max(3, min(6, int(total / want / len(good) * 2) + 2))
        def one(g):
            n, view, bad = g; v = videos[n]
            if j.get("stop"): return []
            try: got = candidates(v["id"], want, most, f"{name}-{n}", view, who if people else ())
            except Exception as e: missed.append([v.get("title"), plain(e)]); print("plan:", v["id"], repr(e), flush=True); got = []
            done[0] += 1; j["done"] = .3 + .65 * done[0] / len(good); j["note"] = f"Watched {done[0]} of {len(good)}"
            # Replay peaks are only relative to their own video, so a peak in a video millions have seen counts for more.
            fame = .62 + .08 * np.log10(max(10, v.get("views") or 1000))
            for c in got: c.update(title=v.get("title") or "", channel=v.get("channel") or "", score=float(c["score"] * fame * (1 - .03 * n)))
            return got
        with ThreadPoolExecutor(2) as pool:
            for got in pool.map(one, good): found += got
        if j.get("stop"): raise Stopped
        found.sort(key=lambda c: -c["score"]); chosen, spare, long, used = [], [], 0.0, {}
        for c in found:
            if any(alike(c["prints"], o["prints"]) or alike(o["prints"], c["prints"]) or same_words(c["said"], o["said"]) for o in chosen + spare): continue
            size = c["end"] - c["start"]
            # No video supplies more than about a third of the reel while others have something.
            crowded = used.get(c["id"], 0) + size > max(total * .38, want * 1.5) and len(good) > 2
            if long + size <= total + want * .5 and long < total - 1.5 and not crowded: chosen.append(c); long += size; used[c["id"]] = used.get(c["id"], 0) + size
            elif len(spare) < 16: spare.append(c)
        while long < total - want and spare: c = spare.pop(0); chosen.append(c); long += c["end"] - c["start"]
        if not chosen: raise RuntimeError(missed[0][1] if missed else "No clear moments were found in those videos. Try others.")
        turn, left = [], chosen[:]
        while left: turn.append(left.pop(next((i for i, c in enumerate(left) if not turn or c["id"] != turn[-1]["id"]), 0)))  # no two in a row from one video when that can be helped
        chosen = turn
        for c in chosen + spare: c.pop("prints"); c.pop("sketch", None); c["score"] = round(c["score"], 3)
        return {"clips": chosen, "spare": spare, "missed": missed}
    return job(work)


def camera_cuts(file):
    """The exact moments the picture jumps to another shot, counted in thirtieths of a second."""
    raw = np.frombuffer(subprocess.run([FFMPEG, "-hide_banner", "-loglevel", "error", "-protocol_whitelist", "file", "-i", str(file), "-an", "-vf", "fps=30,scale=48:27:flags=area,format=gray", "-f", "rawvideo", "-"], stdin=subprocess.DEVNULL, capture_output=True).stdout, np.uint8); pics = raw[:len(raw) // 1296 * 1296].reshape(-1, 1296).astype(np.float32)
    if len(pics) < 4: return [], len(pics) / 30
    step = np.abs(np.diff(pics, axis=0)).mean(1); out = []
    for i in range(len(step)):
        near = np.r_[step[max(0, i - 8):i], step[i + 1:i + 9]]
        if step[i] > 9 and step[i] > 3.5 * np.median(near) + 4 and step[i] >= near.max() and (not out or (i + 1) / 30 - out[-1] > .25): out.append(round((i + 1) / 30, 4))
    return out, len(pics) / 30


def moment(c, j, quiet, tag):
    """One clip at full quality. Kept for a while, so making the reel again in another shape is quick."""
    keep = FILES / f"cut-{c['id']}-{round(float(c['start']) * 100)}-{round(float(c['end']) * 100)}.mp4"
    if keep.exists(): keep.touch(); return keep
    for turn in range(3):
        if j.get("stop"): raise Stopped
        try: raw, _ = youtube(f"https://www.youtube.com/watch?v={c['id']}", float(c["start"]), float(c["end"]), 1080, False, quiet, f"{tag}-raw"); raw.replace(keep); return keep
        except (Stopped, ValueError): raise
        except Exception:
            if turn == 2: raise
            LOOKED.pop(c["id"], None); time.sleep(1 + turn * 2)


def reel_clips(ask):
    clips = [c for c in ask.get("clips", []) if re.fullmatch(r"[\w-]{11}", str(c.get("id"))) and 0 <= float(c["start"]) < float(c["end"]) <= float(c["start"]) + 120][:60]
    if not clips: raise ValueError("There are no moments to join.")
    return clips


def gather(ask):
    """Bring every clip in first, so the page can look at who is on screen before the reel is framed."""
    clips = reel_clips(ask)
    def work(j, name):
        done, lock = [0], threading.Lock(); j["note"] = "Bringing in the clips"
        def one(n):
            f = moment(clips[n], j, {"stop": False}, f"{name}-{n}"); cuts, long = camera_cuts(f)
            with lock: done[0] += 1; j["done"] = done[0] / len(clips); j["note"] = f"Brought in {done[0]} of {len(clips)} clips"
            return {"file": f"/tools/media-helper/files/{f.name}", "cuts": cuts, "long": long}
        with ThreadPoolExecutor(2) as pool: return {"clips": list(pool.map(one, range(len(clips))))}
    return job(work)


def framed(shots, w, h, tag):
    """The filter that follows the subject: each shot is cropped along its path, or shows two people one above the other."""
    graph, files = [f"[0:v]fps=30,format=yuv444p,split={len(shots)}" + "".join(f"[s{i}]" for i in range(len(shots)))], []; num = lambda v, a=0.0, b=1.0: min(b, max(a, float(v)))
    for i, s in enumerate(shots):
        a, b = round(num(s["a"], 0, 600) * 30), round(num(s["b"], 0, 600) * 30); parts = s["parts"][:2]; cells = []
        if not parts:  # shown whole, over a blurred copy of itself
            graph.append(f"[s{i}]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS,split[a{i}][b{i}];[a{i}]scale={w // 8}:{h // 8}:force_original_aspect_ratio=increase,crop={w // 8}:{h // 8},gblur=sigma=6,scale={w}:{h},eq=brightness=-.14[g{i}];[b{i}]scale={w}:{h}:force_original_aspect_ratio=decrease:flags=lanczos[h{i}];[g{i}][h{i}]overlay=(W-w)/2:(H-h)/2,setsar=1,format=yuv444p[f{i}]"); continue
        graph.append(f"[s{i}]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS" + (f",split[c{i}0][c{i}1]" if len(parts) == 2 else f"[c{i}0]"))
        for k, p in enumerate(parts):
            pw, ph = num(p["w"], .05), num(p["h"], .05); keys = np.array([[float(v) for v in q[:3]] for q in p["keys"][:3000]]); t = np.arange(a, b) / 30; xs, ys = [np.clip(np.interp(t, keys[:, 0], keys[:, n]), 0, 1 - size) for n, size in ((1, pw), (2, ph))]; still = max(np.ptp(xs), np.ptp(ys)) < .002; move = ""
            if not still:
                # One instruction per frame, so the camera glides instead of stepping.
                cmd = FILES / f"{tag}-{i}{k}.cmd"; cmd.write_text("".join(f"{max(0, n / 30 - .004):.4f} crop@p{i}{k} x iw*{x:.5f}, crop@p{i}{k} y ih*{y:.5f};\n" for n, (x, y) in enumerate(zip(xs, ys))), "utf-8"); files.append(cmd); move = f"sendcmd=f={cmd.name},"
            high = h // len(parts); graph.append(f"[c{i}{k}]{move}crop@p{i}{k}=w=iw*{pw:.4f}:h=ih*{ph:.4f}:x=iw*{xs[0]:.5f}:y=ih*{ys[0]:.5f},scale={w}:{high}:flags=lanczos,setsar=1[d{i}{k}]"); cells.append(f"[d{i}{k}]")
        if len(parts) == 2: graph.append(f"{''.join(cells)}vstack,drawbox=y=ih/2-4:h=8:color=black:t=fill[e{i}]"); cells = [f"[e{i}]"]
        graph.append(f"{cells[0]}null[f{i}]")
    graph.append("".join(f"[f{i}]" for i in range(len(shots))) + f"concat=n={len(shots)},format=yuv420p[v]"); return ";".join(graph), files


def reel(ask):
    """Bring every moment in at full quality and join them into one video."""
    clips = reel_clips(ask); w, h = {"tall": (1080, 1920), "square": (1080, 1080)}.get(ask.get("shape"), (1920, 1080))
    def work(j, name):
        made, done, lock = [None] * len(clips), [0], threading.Lock()
        def one(n):
            c, part = clips[n], f"{name}-{n}"; raw = moment(c, j, {"stop": False}, part); long = float(c["end"]) - float(c["start"]); out = FILES / f"{part}.ts"
            if j.get("stop"): raise Stopped
            fit = f"scale={w}:{h}:force_original_aspect_ratio=decrease:flags=lanczos"
            x, y, cw, ch = [min(1.0, max(0.0, float(q))) for q in c["crop"]] if c.get("crop") and len(c["crop"]) == 4 else (0, 0, 1, 1); ch = max(.5, ch); cw = max(.5, cw); cut = "" if cw >= 1 else f"crop=iw*{cw:.3f}:ih*{ch:.3f}:iw*{min(x, 1 - cw):.3f}:ih*{min(y, 1 - ch):.3f},"  # zoomed past a label
            if c.get("shots") and w <= h: sight, _ = framed(c["shots"][:80], w, h, part)
            # Without a path to follow, an upright reel shows the picture over a blurred copy of itself.
            else: sight = f"[0:v]fps=30,{cut}{fit},pad={w}:{h}:(ow-iw)/2:(oh-ih)/2,setsar=1[v]" if (w, h) == (1920, 1080) else f"[0:v]fps=30,{cut}split[a][b];[a]scale={w // 8}:{h // 8}:force_original_aspect_ratio=increase,crop={w // 8}:{h // 8},gblur=sigma=6,scale={w}:{h},eq=brightness=-.14[back];[b]crop='min(iw,ih*{1.25 if h > w else 1.4})':ih,{fit}[front];[back][front]overlay=(W-w)/2:(H-h)/2,setsar=1[v]"
            p = subprocess.run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error", "-protocol_whitelist", "file", "-i", str(raw), "-filter_complex", f"{sight};[0:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000,apad,atrim=0:{long:.3f},afade=t=in:d=0.12,afade=t=out:st={max(0, long - .25):.3f}:d=0.25[s]", "-map", "[v]", "-map", "[s]", "-t", f"{long:.3f}", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-ar", "48000", "-b:a", "192k", str(out)], stdin=subprocess.DEVNULL, capture_output=True, cwd=FILES)
            if p.returncode: print("reel:", p.stderr.decode("utf8", "replace")[-600:], flush=True); raise RuntimeError("One of the clips could not be joined.")
            made[n] = out
            with lock: done[0] += 1; j["done"] = .93 * done[0] / len(clips); j["note"] = f"Framed {done[0]} of {len(clips)} clips" if c.get("shots") else f"Brought in {done[0]} of {len(clips)} clips"
        j["note"] = "Bringing in the clips"
        try:
            with ThreadPoolExecutor(2) as pool: list(pool.map(one, range(len(clips))))
            j["note"] = "Joining them"; out, order = FILES / f"{name}-reel.mp4", FILES / f"{name}.txt"; order.write_text("".join(f"file '{m.name}'\n" for m in made), "utf-8")
            p = subprocess.run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(order), "-c", "copy", "-bsf:a", "aac_adtstoasc", "-movflags", "+faststart", str(out)], stdin=subprocess.DEVNULL, capture_output=True); order.unlink(missing_ok=True)
            if p.returncode or not out.exists(): raise RuntimeError("The clips could not be joined.")
            return {"file": f"/tools/media-helper/files/{out.name}", "size": out.stat().st_size}
        finally:
            for f in FILES.glob(f"{name}-*"):
                if not f.name.endswith("-reel.mp4"): f.unlink(missing_ok=True)
    return job(work)


def listing(ask):
    """The videos in a pasted playlist or channel link."""
    url = str(ask.get("url") or ""); host = (urlsplit(url).hostname or "").lower()
    if not re.search(r"(^|\.)youtube\.com$", host): raise ValueError("That isn't a YouTube playlist or channel link.")
    if re.search(r"/(@[^/]+|channel/[^/]+|c/[^/]+|user/[^/]+)/?$", urlsplit(url).path): url = url.split("?")[0].rstrip("/") + "/videos"
    with yt_dlp.YoutubeDL({**QUIET, "extract_flat": True, "playlistend": 100}) as y: info = y.extract_info(url, download=False)
    return {"ok": True, "title": info.get("title") or "", "videos": [{"id": e["id"], "title": e.get("title") or "", "about": "", "seconds": e.get("duration"), "channel": e.get("channel") or info.get("channel") or "", "views": e.get("view_count"), "year": None, "live": e.get("live_status") == "is_live", "short": False, "rank": 1} for e in info.get("entries") or [] if e and re.fullmatch(r"[\w-]{11}", e.get("id") or "")]}


# ---- bringing videos in ----
def job(work):
    if len(JOBS) > 200:
        for k in [k for k, j in JOBS.items() if j["state"] != "working"][:100]: JOBS.pop(k)
    name = uuid.uuid4().hex[:12]; JOBS[name] = {"state": "working", "done": 0, "note": "Waiting"}
    def run():
        with TURN:
            if JOBS[name].get("stop"): return JOBS[name].update(state="failed", error="Stopped.", stopped=True)
            try: JOBS[name].update(work(JOBS[name], name), state="ready", done=1)
            except Stopped: JOBS[name].update(state="failed", error="Stopped.", stopped=True)
            except Exception as e: JOBS[name].update(state="failed", error="Stopped." if JOBS[name].get("stop") else plain(e), stopped=bool(JOBS[name].get("stop")))
    threading.Thread(target=run, daemon=True).start()
    return {"ok": True, "job": name}


class Stopped(Exception): pass


def grab(url, headers, tries=7):
    """One small file, asked for again when the site hiccups."""
    for n in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=20) as r: return r.read()
        except OSError:
            if n == tries - 1: raise
            time.sleep(min(4, .3 * 2 ** n))


def pieces(f, start, end, out, count):
    """Download only the pieces of a stream that cover start to end. Returns when the first one begins."""
    headers, base = f.get("http_headers") or {}, f["url"]
    head, todo, clock, long = None, [], 0.0, 0.0
    for line in grab(base, headers).decode("utf-8", "replace").splitlines():
        if line.startswith("#EXT-X-MAP") and (m := re.search(r'URI="([^"]+)"', line)): head = urljoin(base, m[1])
        elif line.startswith("#EXTINF:"): long = float(line[8:].split(",")[0])
        elif line and not line.startswith("#"):
            if clock + long > start and (end is None or clock < end): todo.append((clock, urljoin(base, line)))
            clock += long
    if not todo: raise ValueError("That part is past the end of the video.")
    count(0, len(todo))
    with out.open("wb") as file, ThreadPoolExecutor(8) as pool:
        if head: file.write(grab(head, headers))
        for n in range(0, len(todo), 8):
            for body in pool.map(lambda t: grab(t[1], headers), todo[n:n + 8]): file.write(body); count(1, 0)
    return todo[0][0]


# YouTube turns a connection away when it asks too often, so what it says about a video is kept for five hours, also across restarts. Its addresses last six.
KNOWN, KNOWING = FILES.parent / ".runtime" / "looked.json", threading.Lock()
try: LOOKED = {k: v for k, v in json.loads(KNOWN.read_text("utf-8")).items() if v[0] > time.time() - 18000}
except (OSError, ValueError): LOOKED = {}
MADE = {}
def tube_id(url): return (re.search(r"(?:v=|youtu\.be/|shorts/|embed/|live/)([\w-]{11})", url) or [0, url])[1]


def look(url):
    vid = tube_id(url)
    with KNOWING:
        for k in [k for k, (t, _) in LOOKED.items() if t < time.time() - 18000]: LOOKED.pop(k, None)
    if vid not in LOOKED:
        with yt_dlp.YoutubeDL({**QUIET, "noplaylist": True}) as y: raw = y.extract_info(url, download=False)
        info = {k: raw.get(k) for k in ("id", "title", "description", "duration", "channel", "uploader", "uploader_id", "webpage_url", "view_count", "upload_date", "height", "heatmap", "chapters", "is_live", "subtitles")}
        info["formats"] = [{k: f.get(k) for k in ("format_id", "protocol", "url", "vcodec", "acodec", "width", "height", "tbr", "quality", "language_preference", "http_headers")} for f in raw.get("formats") or [] if f.get("protocol") == "m3u8_native"]
        # Sheets of small preview pictures, the ones YouTube shows when you hover over its timeline.
        sheets = [f for f in raw.get("formats") or [] if f.get("protocol") == "mhtml" and f.get("width") and f.get("fragments")]; best = max(sheets, key=lambda f: f["width"], default=None)
        info["sheets"] = best and {"w": best["width"], "h": best["height"], "rows": best["rows"], "columns": best["columns"], "fps": best["fps"], "urls": [x["url"] for x in best["fragments"]]}
        info["automatic_captions"] = {k: v for k, v in (raw.get("automatic_captions") or {}).items() if k in ("en", "en-orig")}
        with KNOWING:
            LOOKED[vid] = (time.time(), info)
            try: KNOWN.write_text(json.dumps(LOOKED), "utf-8")
            except OSError: pass
    return LOOKED[vid][1]


def youtube(url, start, end, height, sound, j, name):
    """YouTube's streamed copy comes in pieces of about five seconds, so a clip takes seconds, whatever the video's length."""
    info = look(url)
    if info.get("is_live"): raise ValueError("This one is still live. Try again when it has finished.")
    begin, long = max(0.0, float(start or 0)), info.get("duration") or 0
    if long and begin >= long: raise ValueError(f"That part is past the end. The video is {int(long // 60)}:{int(long % 60):02} long.")
    end = None if end is None else min(float(end), long or float(end))
    streams = [f for f in info.get("formats") or [] if f.get("protocol") == "m3u8_native"]
    size = lambda f: min(f.get("width") or 1e9, f.get("height") or 1e9)
    sights = [f for f in streams if f.get("vcodec") not in (None, "none") and f.get("height")]
    voices = [f for f in streams if f not in sights and f.get("vcodec") == "none"]
    fits = [f for f in sights if size(f) <= height] or sights
    if (not sound and not fits) or not voices: raise RuntimeError("No streamed copy")
    # The sharpest that fits. At the same size, H.264 opens everywhere.
    sight = None if sound else max(fits, key=lambda f: (size(f) if fits is not sights else -size(f), str(f["vcodec"]).startswith("avc1"), f.get("tbr") or 0))
    voice = max(voices, key=lambda f: (f.get("language_preference") or -1, f.get("quality") or 0, int(re.sub(r"\D", "", f["format_id"]) or 0)))
    got, lock = [0, 0], threading.Lock()
    def count(done, more):
        with lock:
            got[0] += done; got[1] += more
            if j.get("stop"): raise Stopped
            j["done"] = .9 * got[0] / max(1, got[1]); j["note"] = "Bringing it in"
    parts = [(f, FILES / f"{name}.{n}.part") for n, f in (("v", sight), ("a", voice)) if f]
    try:
        with ThreadPoolExecutor(2) as pool: at = list(pool.map(lambda p: pieces(p[0], begin, end, p[1], count), parts))
        j["note"] = "Cutting the clip" if end is not None else "Putting it together"
        out, args = FILES / f"{name}-y.{'mp3' if sound else 'mp4'}", []
        for _, file in parts: args += ["-i", str(file)]
        # Jumping into a stream lands on its next full frame, up to five seconds late. Trimming after decoding is exact.
        keep = not sound and end is None and not begin and str(sight["vcodec"]).startswith("avc1")
        if begin: args += ["-af", f"atrim=start={begin - at[-1]:.4f},asetpts=PTS-STARTPTS"]
        if begin and not sound: args += ["-vf", f"trim=start={begin - at[0]:.4f},setpts=PTS-STARTPTS"]
        if end is not None: args += ["-t", f"{end - begin:.3f}"]
        if sound: args += ["-vn", "-c:a", "libmp3lame", "-q:a", "2"]
        else:
            # A whole H.264 video is kept as it is. A clip is rewritten, so it can start on any frame.
            args += ["-map", "0:v:0", "-map", "1:a:0", *(["-c:v", "copy"] if keep else ["-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p"]), "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart"]
        p = subprocess.run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error", "-protocol_whitelist", "file", *args, str(out)], stdin=subprocess.DEVNULL, capture_output=True)
        if p.returncode or not out.exists() or out.stat().st_size < 500 or not has_sound(out): out.unlink(missing_ok=True); raise RuntimeError("The pieces did not fit together")
        return out, {**info, "height": None if sound else size(sight)}
    finally:
        for _, file in parts: file.unlink(missing_ok=True)


def about(ask):
    """What a pasted YouTube link points at."""
    vid = str(ask.get("id"))
    if not re.fullmatch(r"[\w-]{11}", vid): raise ValueError("That isn't a YouTube video link.")
    e = look(f"https://www.youtube.com/watch?v={vid}")
    day = e.get("upload_date") or ""
    return {"ok": True, "video": {"id": vid, "title": e.get("title") or "", "about": e.get("description") or "", "seconds": e.get("duration"), "channel": e.get("channel") or "", "views": e.get("view_count"), "year": int(day[:4]) if day else None, "live": bool(e.get("is_live")), "short": False}}


class Careful(urllib.request.HTTPRedirectHandler):
    """Follows a redirect only to another public address."""
    def redirect_request(self, req, fp, code, msg, headers, new):
        if not public(new): raise ValueError("That link leads somewhere that isn't public.")
        return super().redirect_request(req, fp, code, msg, headers, new)
OPEN = urllib.request.build_opener(Careful)
AGENT = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) OwenTools", "Accept": "image/*,*/*;q=0.5"}


def photo(url, name):
    """One picture from the web, kept in files/."""
    if not public(url): raise ValueError("That picture's address isn't a public web address.")
    try:
        with OPEN.open(urllib.request.Request(url, headers=AGENT), timeout=25) as r: kind, data = r.headers.get_content_type(), r.read(60_000_001)
    except urllib.error.HTTPError as e: raise ValueError(f"The site that holds that picture wouldn't hand it over ({e.code}).")
    ext = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif"}.get(kind)
    if not ext: raise ValueError("That address isn't a picture.")
    if len(data) > 60_000_000: raise ValueError("That picture is too large.")
    out = FILES / f"{name}.{ext}"; out.write_bytes(data); return f"/tools/media-helper/files/{out.name}"


def picture(ask): return job(lambda j, name: {"file": photo(str(ask.get("url") or ""), name)})


def site(url):
    host = (urlsplit(url).hostname or "").lower()
    return next((n for h, n in (("tiktok.com", "TikTok"), ("instagram.com", "Instagram"), ("youtube.com", "YouTube"), ("youtu.be", "YouTube")) if host == h or host.endswith("." + h)), host.removeprefix("www."))


def signed(info, url):
    """Who made it and where it is, for the credits."""
    name, where = site(url), info.get("webpage_url") or url
    user = info.get("uploader_id") if name == "YouTube" else info.get("uploader") if name == "TikTok" else info.get("channel")
    return {"title": re.sub("^Video by", "Post by", info.get("title") or "Post")[:140], "by": info.get("uploader") or info.get("channel") or "", "user": str(user or "").lstrip("@"), "page": where.split("?")[0] if name in ("TikTok", "Instagram") else where, "site": name}


def gallery(url, j, name):
    """The pictures and videos of a post with photos in it. None when the post is a plain video."""
    where = site(url)
    if where == "TikTok":
        with OPEN.open(urllib.request.Request(url, headers={**AGENT, "Accept": "text/html"}), timeout=25) as r: real, page = r.geturl(), r.read(5_000_000).decode("utf8", "replace")
        if "/photo/" not in real: return None
        m = re.search(r'id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>(.*?)</script>', page, re.S)
        scope = (json.loads(m[1]) if m else {}).get("__DEFAULT_SCOPE__", {})
        item = next((v["itemInfo"]["itemStruct"] for v in scope.values() if isinstance(v, dict) and (v.get("itemInfo") or {}).get("itemStruct")), {})
        shots = [(i.get("imageURL") or {}).get("urlList") or [] for i in (item.get("imagePost") or {}).get("images") or []]
        shots = [next((u for u in l if ".heic" not in u), l[0]) for l in shots if l]
        if not shots: raise ValueError("TikTok didn't hand over the photos in this post. Save them from the app and open the files instead.")
        who = item.get("author") or {}; info = {"title": item.get("desc"), "uploader": who.get("uniqueId"), "webpage_url": real}; todo = [("photo", u) for u in shots]
    elif where == "Instagram" and "/p/" in urlsplit(url).path:
        with yt_dlp.YoutubeDL({**QUIET, "ignore_no_formats_error": True}) as y: info = y.extract_info(url, download=False)
        cards = info.get("entries") or [info]
        if len(cards) == 1 and cards[0].get("formats"): return None
        # Small copies carry their size in the address, such as s150x150. One without it is the full picture.
        def area(t): m = re.search(r"[_=]s(\d+)x(\d+)", t["url"]); return int(m[1]) * int(m[2]) if m else (t.get("width") or 9999) * (t.get("height") or 9999)
        big = lambda c: max(c.get("thumbnails") or [{"url": c.get("thumbnail")}], key=area)["url"]
        todo = [("video", n + 1) if c.get("formats") else ("photo", big(c)) for n, c in enumerate(cards)]
    else: return None
    items = []
    for n, (kind, what) in enumerate(todo):
        if j.get("stop"): raise Stopped
        j["done"], j["note"] = n / len(todo), f"Bringing in {n + 1} of {len(todo)}"
        if kind == "photo": items.append({"kind": "image", "file": photo(what, f"{name}-{n}")}); continue
        with yt_dlp.YoutubeDL({**QUIET, "playlist_items": str(what), "outtmpl": str(FILES / f"{name}-{n}.%(ext)s"), "format": "b[acodec!=none][vcodec!=none]/bv*+ba/b", "merge_output_format": "mp4"}) as y: y.extract_info(url)
        if file := next(FILES.glob(f"{name}-{n}.*"), None): items.append({"kind": "video", "file": f"/tools/media-helper/files/{file.name}"})
    return {"items": items, **signed(info, url)}


def fetch(ask):
    url = str(ask.get("url") or "").strip()
    if not public(url): raise ValueError("Paste a full web address, starting with https://")
    start, end, height, sound = ask.get("start"), ask.get("end"), int(ask.get("height") or 1080), ask.get("kind") == "sound"
    if end is not None and not 0 <= float(start or 0) < float(end): raise ValueError("The clip has to end after it starts.")
    every = bool(ask.get("every")) and end is None; same = json.dumps([url, start, end, height, sound, every])
    if (old := MADE.get(same)) and all((FILES / i["file"].rsplit("/", 1)[-1]).exists() for i in old.get("items") or [old]): return job(lambda j, name: old)
    def work(j, name):
        r = bring(j, name); MADE[same] = r; return r
    def bring(j, name):
        j["note"] = "Finding the video"; is_tube = bool(re.search(r"(^|\.)(youtu\.be|youtube\.com|youtube-nocookie\.com)$", urlsplit(url).hostname or ""))
        if is_tube:
            try:
                made, info = youtube(url, start, end, height, sound, j, name)
                return {"file": f"/tools/media-helper/files/{made.name}", **signed(info, url), "sound": True, "height": info["height"], "size": made.stat().st_size}
            except (Stopped, ValueError): raise
            except yt_dlp.utils.DownloadError as e:
                if not re.search(r"timed out|temporar|HTTP Error 5|connection", str(e), re.I): raise
            except Exception as e: LOOKED.pop(tube_id(url), None); print("streamed copy failed:", repr(e), flush=True)
            j.update(done=0, note="Trying another way")
        elif every and (found := gallery(url, j, name)): return found
        def tell(d):
            if j.get("stop"): raise Stopped
            whole = d.get("total_bytes") or d.get("total_bytes_estimate")
            j["note"] = "Bringing it in" if d["status"] == "downloading" else "Putting it together"
            if whole: j["done"] = min(.95, d.get("downloaded_bytes", 0) / whole)
        # TikTok and Instagram also hand out copies with no soundtrack, so a copy that carries its own sound comes first there.
        whole = "b[acodec!=none][vcodec!=none]/bv*+ba/b"
        # YouTube turns away some of its plain files at random; its streamed copies (m3u8) still answer.
        hls = "[protocol^=m3u8]"
        ways = ["ba/b", f"ba{hls}/b{hls}/b"] if sound else ["bv*+ba/b", f"bv*{hls}+ba{hls}/b{hls}", f"bv*+ba{hls}/b"] if is_tube else [whole, "bv*+ba", "download/b"]
        made = info = None
        for n, way in enumerate(ways):
            tag = f"{name}{'abc'[n]}"
            opts = {**QUIET, "noplaylist": True, "playlist_items": "1", "outtmpl": str(FILES / f"{tag}.%(ext)s"), "progress_hooks": [tell], "merge_output_format": "mp4",
                    "format": way, "format_sort": [f"res:{height}", "vcodec:h264", "acodec:aac", "ext:mp4"], "max_filesize": 3_000_000_000}
            try:
                with yt_dlp.YoutubeDL(opts) as y: got = y.extract_info(url, download=True)
            except yt_dlp.utils.DownloadError:
                if made or n == len(ways) - 1:
                    if made: break
                    raise
                continue
            file = next((p for p in FILES.glob(f"{tag}.*") if p.suffix in (".mp4", ".mkv", ".webm", ".mov", ".m4a", ".mp3", ".opus")), None)
            if not file: continue
            if made: made.unlink(missing_ok=True)
            made, info = file, (got.get("entries") or [got])[0]
            if has_sound(file): break
        for p in FILES.glob(f"{name}[abc].*"):
            if p != made: p.unlink(missing_ok=True)
        if not made: raise RuntimeError("The site did not send a video.")
        if sound: made = convert_file(made, name + "-s", j, start, end, True)
        # YouTube refuses requests for part of a video, so a clip is cut from the whole one here.
        elif end is not None or made.suffix != ".mp4": made = convert_file(made, name + "-c", j, start, end)
        return {"file": f"/tools/media-helper/files/{made.name}", **signed(info, url), "sound": has_sound(made), "height": info.get("height"), "size": made.stat().st_size}
    return job(work)


def has_sound(file):
    p = subprocess.run([FFMPEG, "-hide_banner", "-protocol_whitelist", "file", "-i", str(file)], stdin=subprocess.DEVNULL, capture_output=True, text=True, encoding="utf-8", errors="replace")
    return " Audio: " in p.stderr


def convert_file(source, name, j, start=None, end=None, sound=False):
    j["note"] = "Cutting the clip" if end is not None else "Converting"; cut = [] if end is None else ["-ss", str(max(0, float(start or 0))), "-t", str(float(end) - max(0, float(start or 0)))]; out = FILES / f"{name}.{'mp3' if sound else 'mp4'}"
    pic = ["-vn", "-c:a", "libmp3lame", "-q:a", "2"] if sound else ["-map", "0:v:0?", "-map", "0:a:0?", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart"]
    p = subprocess.Popen([FFMPEG, "-y", "-hide_banner", "-protocol_whitelist", "file", *cut, "-i", str(source), *pic, str(out)],
                         stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace")
    whole, clock = 0, lambda m: int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3])
    for line in p.stderr:
        if m := re.search(r"Duration: (\d+):(\d+):([\d.]+)", line): whole = whole or clock(m)
        if (m := re.search(r"time=(\d+):(\d+):([\d.]+)", line)) and whole: j["done"] = min(.97, clock(m) / whole)
    if p.wait() or not out.exists() or out.stat().st_size < 500: raise RuntimeError("That file could not be read as video or audio.")
    source.unlink(missing_ok=True)
    return out


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def log_message(self, *a): pass
    def reply(self, code, data):
        body = json.dumps(data).encode(); self.send_response(code); self.send_header("Content-Type", "application/json; charset=utf-8"); self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body))); self.end_headers(); self.wfile.write(body)
    def here(self): return self.headers.get("Host") == f"127.0.0.1:{PORT}" and not self.headers.get("Origin")
    def do_GET(self):
        if not self.here(): return self.reply(403, {"ok": False})
        parts = urlsplit(self.path)
        if parts.path == "/api/health": return self.reply(200, {"ok": True, "app": "media-helper"})
        if parts.path == "/api/job":
            j = JOBS.get(parse_qs(parts.query).get("id", [""])[0]); return self.reply(200, j) if j else self.reply(404, {"state": "failed", "error": "That job is gone. Start it again."})
        self.reply(404, {"ok": False})
    def do_POST(self):
        size, parts = int(self.headers.get("Content-Length") or 0), urlsplit(self.path)
        if not self.here(): self.close_connection = True; return self.reply(403, {"ok": False})
        if parts.path == "/api/quit": self.reply(200, {"ok": True}); threading.Timer(.2, os._exit, (0,)).start(); return  # the next OwenTools takes over
        try:
            if parts.path == "/api/convert":
                if not 0 < size < 6_000_000_000: self.close_connection = True; return self.reply(413, {"ok": False, "error": "That file is too large."})
                raw = FILES / f"{uuid.uuid4().hex[:12]}.upload"
                with raw.open("wb") as f:
                    while size:
                        block = self.rfile.read(min(1 << 20, size))
                        if not block: raise ConnectionError
                        f.write(block); size -= len(block)
                return self.reply(200, job(lambda j, name: {"file": f"/tools/media-helper/files/{convert_file(raw, name, j).name}"}))
            if size > 100_000: self.close_connection = True; return self.reply(413, {"ok": False})
            ask = json.loads(self.rfile.read(size) or b"{}")
            if parts.path == "/api/stop":
                if (j := JOBS.get(str(ask.get("id")))) and j["state"] == "working": j["stop"] = True
                return self.reply(200, {"ok": True})
            work = {"/api/about": about, "/api/search": search, "/api/moments": moments, "/api/fetch": fetch, "/api/plan": plan, "/api/reel": reel, "/api/gather": gather, "/api/list": listing, "/api/picture": picture}.get(parts.path)
            self.reply(200, work(ask)) if work else self.reply(404, {"ok": False})
        except ConnectionError: self.close_connection = True
        except Exception as e: self.reply(400, {"ok": False, "error": plain(e)})


PORT = int(os.environ.get("MEDIA_PORT", "8977"))
if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", PORT), Handler); server.daemon_threads = True; server.serve_forever()
