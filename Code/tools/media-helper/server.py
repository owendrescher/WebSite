"""Helper for Video Finder, Video Editor and Caption Helper. The OwenTools server starts it when it is first needed.

Searches YouTube, finds moments inside a video, brings videos in from a link, and converts files a browser can't open.
Needs: pip install yt-dlp imageio-ffmpeg. Finished files go to files/ beside this one and are deleted after three days.
"""
import base64, ipaddress, json, os, re, shutil, socket, subprocess, sys, threading, time, urllib.request, uuid
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, quote_plus, urlsplit

import imageio_ffmpeg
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
JOBS, TURN = {}, threading.Semaphore(2)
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
    if re.search(r"log.?in|sign in|cookies|private|rate.?limit", text, re.I): return "That site wants you to be signed in to see this video. Save the video to this computer and open the file instead."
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


def moments(ask):
    """Stretches worth watching: the most replayed parts, chapters that fit, and where the words are spoken."""
    vid, length = str(ask.get("id")), max(2.0, min(600.0, float(ask.get("length") or 10)))
    words = [w.lower() for w in ask.get("words", []) if len(w) > 2][:8]
    if not re.fullmatch(r"[\w-]{11}", vid): raise ValueError("Not a YouTube video")
    info = SEEN.get(vid)
    if not info:
        with yt_dlp.YoutubeDL({**QUIET, "ignore_no_formats_error": True}) as y:
            raw = y.extract_info(f"https://www.youtube.com/watch?v={vid}", download=False, process=False)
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
        # The opening is always heavily replayed, so peaks in the first 3% are left out.
        heat = [h for h in info["heatmap"] or [] if h["start_time"] > total * .03]
        for h in sorted(heat, key=lambda h: -h["value"])[:12]:
            if h["value"] > .35: add((h["start_time"] + h["end_time"]) / 2, "Most replayed", .5 + h["value"] * .5)
    out.sort(key=lambda o: -o["score"])
    return {"ok": True, "moments": out[:6], "uploaded": info["upload_date"], "heat": bool(info["heatmap"])}


# ---- bringing videos in ----
def job(work):
    if len(JOBS) > 200:
        for k in [k for k, j in JOBS.items() if j["state"] != "working"][:100]: JOBS.pop(k)
    name = uuid.uuid4().hex[:12]; JOBS[name] = {"state": "working", "done": 0, "note": "Waiting"}
    def run():
        with TURN:
            try: JOBS[name].update(work(JOBS[name], name), state="ready", done=1)
            except Exception as e: JOBS[name].update(state="failed", error=plain(e))
    threading.Thread(target=run, daemon=True).start()
    return {"ok": True, "job": name}


def fetch(ask):
    url = str(ask.get("url") or "").strip()
    if not public(url): raise ValueError("Paste a full web address, starting with https://")
    start, end, height, sound = ask.get("start"), ask.get("end"), int(ask.get("height") or 1080), ask.get("kind") == "sound"
    if end is not None and not 0 <= float(start or 0) < float(end): raise ValueError("The clip has to end after it starts.")
    def work(j, name):
        j["note"] = "Finding the video"
        def tell(d):
            whole = d.get("total_bytes") or d.get("total_bytes_estimate")
            j["note"] = "Bringing it in" if d["status"] == "downloading" else "Putting it together"
            if whole: j["done"] = min(.95, d.get("downloaded_bytes", 0) / whole)
        # TikTok and Instagram also hand out copies with no soundtrack, so a copy that carries its own sound comes first there.
        whole = "b[acodec!=none][vcodec!=none]/bv*+ba/b"
        # YouTube turns away some of its plain files at random; its streamed copies (m3u8) still answer.
        hls = "[protocol^=m3u8]"
        ways = ["ba/b", f"ba{hls}/b{hls}/b"] if sound else ["bv*+ba/b", f"bv*{hls}+ba{hls}/b{hls}", f"bv*+ba{hls}/b"] if re.search(r"youtu\.?be", urlsplit(url).hostname or "") else [whole, "bv*+ba", "download/b"]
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
        return {"file": f"/tools/media-helper/files/{made.name}", "title": (info.get("title") or "Video")[:140], "by": info.get("uploader") or "", "page": info.get("webpage_url") or url, "sound": has_sound(made), "height": info.get("height"), "size": made.stat().st_size}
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
            work = {"/api/search": search, "/api/moments": moments, "/api/fetch": fetch}.get(parts.path)
            self.reply(200, work(ask)) if work else self.reply(404, {"ok": False})
        except ConnectionError: self.close_connection = True
        except Exception as e: self.reply(400, {"ok": False, "error": plain(e)})


PORT = int(os.environ.get("MEDIA_PORT", "8977"))
if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", PORT), Handler); server.daemon_threads = True; server.serve_forever()
