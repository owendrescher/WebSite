"""OwenTools local server: every tool on one address.

    python server.py        ->  http://127.0.0.1:5055      (or double-click "Start OwenTools.cmd")

Pages are plain files, so the same folder also works on any static web host. The few tools with
a helper program call it with addresses relative to their own page ("api/..."). This server
answers those calls: it starts a tool's helper the first time it is needed and passes requests on.

Uses only the Python standard library. It listens on this computer only and is not meant to be
put on the internet; publish the files with a static host instead.
"""
import ipaddress
import atexit
import datetime
import http.client
import json
import os
import re
import shutil
import socket
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, quote, unquote, urlsplit

ROOT = Path(__file__).resolve().parent
# 5055 is where Daily Task List has always run. Browsers keep saved data per address,
# so keeping the port keeps the saved tasks.
PORT = int(os.environ.get("OWENTOOLS_PORT", "5055"))
LOGS = ROOT / ".server-logs"
MAX_LEXIS = 64 * 1024 * 1024


class Helper:
    """A tool's own server program, started on first use and stopped with this one."""

    def __init__(self, name, folder, routes, port, command, health, expect, env=None, reuse=False, source=None):
        self.name, self.folder, self.routes = name, folder, routes
        self.port, self.command, self.health, self.expect = port, command, health, expect
        self.env, self.reuse = env or {}, reuse
        self.lock = threading.Lock()
        self.process = None
        # With a source file, the helper is replaced when its code is newer than the running copy.
        self.source, self.stamp, self.used = source, 0, 0.0

    def outdated(self):
        return bool(self.source) and self.source.stat().st_mtime_ns != self.stamp

    def retire(self):
        """Ask a copy left over from an earlier run to close, so its port is free."""
        try:
            conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=3)
            conn.request("POST", "/api/quit", headers={"Host": f"127.0.0.1:{self.port}", "Content-Length": "0"})
            conn.getresponse().read(); conn.close()
        except (OSError, http.client.HTTPException):
            pass
        for _ in range(20):
            if not port_busy(self.port): return
            time.sleep(0.1)

    def alive(self):
        try:
            conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=3)
            conn.request("GET", self.health, headers={"Host": f"127.0.0.1:{self.port}"})
            reply = conn.getresponse()
            body = reply.read(20000).decode("utf-8", "replace")
            conn.close()
            return reply.status == 200 and self.expect in body
        except (OSError, http.client.HTTPException):
            return False

    def ensure(self):
        with self.lock:
            idle, self.used = time.time() - self.used, time.time()
            if self.process and self.process.poll() is None:
                # A page asks after its download every second, so a quiet spell means nothing is under way.
                if not self.outdated() or idle < 5:
                    return
                self.process.terminate(); self.process.wait(5)
            # The tool may already be running from its own launcher: share it.
            if self.reuse and self.alive():
                return
            if self.source and port_busy(self.port) and self.alive():
                self.retire()
            if self.source:
                self.stamp = self.source.stat().st_mtime_ns
            if port_busy(self.port):
                raise RuntimeError(f"{self.name} needs port {self.port}, which another program is using.")
            LOGS.mkdir(exist_ok=True)
            log = open(LOGS / f"{self.name.lower().replace(' ', '-')}.log", "wb")
            self.process = subprocess.Popen(
                self.command, cwd=str(ROOT), env={**os.environ, **self.env},
                stdin=subprocess.DEVNULL, stdout=log, stderr=subprocess.STDOUT)
            log.close()
            for _ in range(120):
                if self.alive():
                    print(f"  started {self.name}")
                    return
                if self.process.poll() is not None:
                    break
                time.sleep(0.25)
            self.stop()
            raise RuntimeError(f"{self.name}'s helper did not start. See .server-logs.")

    def stop(self):
        if self.process and self.process.poll() is None:
            self.process.terminate()
        self.process = None


def port_busy(port):
    with socket.socket() as probe:
        probe.settimeout(0.5)
        return probe.connect_ex(("127.0.0.1", port)) == 0


PY = sys.executable
HELPERS = [
    Helper("Daily Tasks", "Daily Task List", ("api/",), 15055, [PY, "-u", str(ROOT / "Daily Task List" / "server.py")],
           "/api/health", '"ok"', {"PORT": "15055"}),
    Helper("Score Studio", "Score Studio", ("api/",), 8765, [PY, "-u", str(ROOT / "Score Studio" / "server.py")],
           "/api/health", "score-studio", {"STUDIO_PORT": "8765"}, reuse=True),
    # Run through the app object: the script's own __main__ turns on Flask's debugger.
    Helper("Articles", "tools/article-screenshotter/3.1", ("api/", "output/"), 15000,
           [PY, "-u", "-c", "import sys; sys.path.insert(0, sys.argv[1]); import app; "
            "app.app.run(host='127.0.0.1', port=15000, threaded=True)", str(ROOT / "tools" / "article-screenshotter" / "3.1")],
           "/api/health", "article-screenshotter"),
    # Video Finder, Video Editor and Caption Helper.
    Helper("Media", "tools/media-helper", ("api/",), int(os.environ.get("MEDIA_PORT", "8977")), [PY, "-u", str(ROOT / "tools" / "media-helper" / "server.py")],
           "/api/health", "media-helper", {"MEDIA_PORT": os.environ.get("MEDIA_PORT", "8977")}, source=ROOT / "tools/media-helper/server.py"),
]
LYRICS = "Dual Lyrics"
if shutil.which("powershell"):
    HELPERS.append(Helper(
        "Dual Lyrics", f"{LYRICS}/app", ("api/",), 8974,
        ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File",
         str(ROOT / LYRICS / "dual-lyrics-server.ps1"), "-Port", "8974", "-IdleExitMinutes", "20"],
        "/api/config", "targetLanguage", reuse=True))



def load_routes():
    """Short addresses from _redirects: {"/math-quiz/": "/Math Quiz/"} and {"/lexis/": "/Lexis/Lexis-Speak.html"}."""
    folders, pages = {}, {}
    listing = ROOT / "_redirects"
    for line in listing.read_text("utf-8").splitlines() if listing.is_file() else []:
        parts = line.split()
        if len(parts) != 3 or line.startswith("#") or parts[2] not in ("200", "200!") or "://" in parts[1]:
            continue
        short, real = parts[0], unquote(parts[1])
        if short.endswith("/*"):
            folders[short[:-1]] = real.removesuffix(":splat")
        else:
            pages[short] = real
    return folders, pages


FOLDERS, PAGES = load_routes()

# Never served, even locally: programs, logs, hidden folders and personal data.
PRIVATE_SUFFIXES = {".py", ".pyc", ".ps1", ".psm1", ".vbs", ".cmd", ".bat", ".log", ".jsonl", ".tmp"}
PRIVATE_NAMES = re.compile(r"(lexis-(data|backup).*\.json|daily_checklist_state.*\.json)$", re.I)


def public_address(address):
    try:
        parts = urlsplit(address)
        if parts.scheme not in ("http", "https") or not parts.hostname or parts.port not in (None, 80, 443):
            return False
        return all(ipaddress.ip_address(found[4][0]).is_global for found in socket.getaddrinfo(parts.hostname, None))
    except (ValueError, OSError):
        return False


class PublicOnly(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, request, fp, code, msg, headers, newurl):
        if not public_address(newurl):
            raise OSError("redirected somewhere private")
        return super().redirect_request(request, fp, code, msg, headers, newurl)


class Handler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    # Windows can report wrong types for these from the registry.
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
        ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
        ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".csv": "text/csv; charset=utf-8",
        ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wasm": "application/wasm", ".gz": "application/gzip",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    # ---- replies ----
    def send_bytes(self, status, body, kind="application/json; charset=utf-8", headers=()):
        self.send_response(status)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(body)))
        for key, value in headers:
            self.send_header(key, value)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def fail(self, status, message):
        # The request body may be unread, so the connection cannot be reused.
        self.close_connection = True
        self.send_bytes(status, json.dumps({"ok": False, "error": message}).encode(), headers=[("Connection", "close")])

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        if not any(line.lower().startswith(b"cache-control") for line in getattr(self, "_headers_buffer", [])):
            self.send_header("Cache-Control", "no-cache")  # recheck files, so edits show at once
        if urlsplit(self.path).path.endswith((".html", "/")):
            # Once per browser after the corner buttons change: drop saved copies of older pages.
            fresh = f"ot-fresh={int((ROOT / 'shared/ot-corner.js').stat().st_mtime)}"
            if fresh not in self.headers.get("Cookie", ""):
                self.send_header("Clear-Site-Data", '"cache"')
                self.send_header("Set-Cookie", f"{fresh}; Path=/; Max-Age=31536000; SameSite=Lax")
        super().end_headers()

    def log_message(self, fmt, *args):
        pass

    # ---- who may ask ----
    def allowed(self):
        hosts = {f"127.0.0.1:{PORT}", f"localhost:{PORT}"}
        if self.headers.get("Host", "") not in hosts:
            self.fail(403, "This server only answers on this computer.")
            return False
        return True

    def same_site(self):
        """Other websites must not be able to drive the helpers."""
        origin = self.headers.get("Origin")
        if origin and origin not in {f"http://127.0.0.1:{PORT}", f"http://localhost:{PORT}"}:
            return False
        return self.headers.get("Sec-Fetch-Site", "same-origin") in ("same-origin", "none")

    # ---- routing ----
    def handle_any(self):
        if not self.allowed():
            return
        parts = urlsplit(self.path)
        path = unquote(parts.path)
        query = f"?{parts.query}" if parts.query else ""
        # Opening a page by its long address moves on to the short one.
        if self.command == "GET" and self.headers.get("Sec-Fetch-Mode") == "navigate":
            if path + "/" in PAGES or path + "/" in FOLDERS:
                path += "/"
                return self.redirect(quote(path) + query)
            short = self.short(path)
            if short != path:
                return self.redirect(quote(short, safe="/()+,;=@!$&'*~") + query)
        real = self.real(path)
        if real != path:
            path = real
            self.path = quote(path) + query
            parts = urlsplit(self.path)
        if path.startswith("/npb-live/"):
            return self.npb(path[len("/npb-live/"):]) if self.same_site() else self.fail(403, "Not allowed")
        if path == "/read-live/picture/":
            return self.picture(parts.query) if self.same_site() else self.fail(403, "Not allowed")
        if path == "/read-live/":
            return self.article(parts.query) if self.same_site() else self.fail(403, "Not allowed")
        if path.startswith("/Lexis/api/"):
            return self.lexis(path[len("/Lexis/api/"):]) if self.same_site() else self.fail(403, "Not allowed")
        for helper in HELPERS:
            base = f"/{helper.folder}/"
            if path.startswith(base) and path[len(base):].startswith(helper.routes):
                if not self.same_site():
                    return self.fail(403, "Not allowed")
                raw = "/" + parts.path.split("/", base.count("/"))[-1]
                return self.forward(helper, raw + (f"?{parts.query}" if parts.query else ""))
        if self.command not in ("GET", "HEAD"):
            return self.fail(405, "Method not allowed")
        self.static(path, parts)

    do_GET = do_HEAD = do_POST = do_PUT = do_OPTIONS = handle_any

    # ---- short addresses ----
    def real(self, path):
        """Where the files for an address are."""
        if path in PAGES:
            return PAGES[path]
        for short, folder in FOLDERS.items():
            if path.startswith(short):
                path = folder + path[len(short):]
                break
        if not path.endswith("/") and not self.public_file(path) and self.public_file(path + ".html"):
            path += ".html"
        return path

    def short(self, path):
        """The tidy form of a page's address."""
        page = self.real(path)
        for short, target in PAGES.items():
            if page == target:
                return short
        if not page.endswith(("/", ".html")) or not self.public_file(page):
            return path
        for short, folder in sorted(FOLDERS.items(), key=lambda pair: -len(pair[1])):
            if page.startswith(folder):
                page = short + page[len(folder):]
                break
        if page.endswith("/index.html"):
            return page[:-len("index.html")]
        # "members.html" becomes "members", unless a folder already has that name.
        if page.endswith(".html") and not self.public_file(self.real(page)[:-5]):
            return page[:-5]
        return page

    # ---- files ----
    def static(self, path, parts):
        if self.headers["Host"].startswith("localhost"):
            # One address, so browser-saved data is in one place.
            return self.redirect(f"http://127.0.0.1:{PORT}{self.path}")
        target = self.public_file(path)
        if target is None:
            return self.not_found()
        if target.is_dir():
            if not parts.path.endswith("/"):
                return self.redirect(parts.path + "/" + (f"?{parts.query}" if parts.query else ""))
            target = target / "index.html"
            if not target.is_file():
                return self.not_found()
        if self.headers.get("Range") and self.send_range(target):
            return
        if self.command == "HEAD":
            super().do_HEAD()
        else:
            super().do_GET()

    def public_file(self, path):
        if any(c in path for c in ':\\\0'):
            return None
        try:
            target = (ROOT / path.lstrip("/")).resolve()
            relative = target.relative_to(ROOT)
        except (ValueError, OSError):
            return None
        if any(p.startswith(".") or p == "__pycache__" for p in relative.parts):
            return None
        if target.suffix.lower() in PRIVATE_SUFFIXES or PRIVATE_NAMES.match(target.name):
            return None
        return target if target.exists() else None

    def redirect(self, where):
        self.send_bytes(302, b"", headers=[("Location", where)])

    def not_found(self):
        page = ROOT / "404.html"
        self.send_bytes(404, page.read_bytes() if page.is_file() else b"Not found", "text/html; charset=utf-8")

    def send_range(self, target):
        """Lets audio and video players seek."""
        match = re.fullmatch(r"bytes=(\d*)-(\d*)", self.headers["Range"].strip())
        size = target.stat().st_size
        if not match or not any(match.groups()):
            return False
        if match[1]:
            start, end = int(match[1]), min(int(match[2] or size - 1), size - 1)
        else:
            start, end = max(0, size - int(match[2])), size - 1
        if start > end:
            self.send_bytes(416, b"", headers=[("Content-Range", f"bytes */{size}")])
            return True
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(str(target)))
        self.send_header("Content-Length", str(end - start + 1))
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Accept-Ranges", "bytes")
        self.end_headers()
        if self.command != "HEAD":
            with target.open("rb") as stream:
                stream.seek(start)
                left = end - start + 1
                while left:
                    block = stream.read(min(65536, left))
                    if not block:
                        break
                    self.wfile.write(block)
                    left -= len(block)
        return True

    # ---- Japanese baseball ----
    def npb(self, page):
        """World Baseball's results from npb.jp, which other sites cannot read directly. On Netlify, _redirects does this."""
        if self.command not in ("GET", "HEAD") or not re.fullmatch(r"\d{4}/(calendar|games|stats)/(\w+\.html)?", page):
            return self.fail(404, "Not found")
        try:
            request = urllib.request.Request(f"https://npb.jp/bis/eng/{page}", headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(request, timeout=15) as reply:
                body = reply.read(3_000_000)
        except urllib.error.HTTPError as error:
            return self.fail(error.code if error.code == 404 else 502, "npb.jp did not have that page")
        except OSError:
            return self.fail(502, "npb.jp did not answer")
        self.send_bytes(200, body, "text/html; charset=utf-8")

    def article(self, query):
        """A web page for Article Reader. Only public addresses: never this computer or the home network."""
        address = parse_qs(query).get("url", [""])[0]
        if self.command != "GET" or not public_address(address):
            return self.fail(400, "That is not a public web address")
        try:
            request = urllib.request.Request(address, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "Accept": "text/html", "Accept-Language": "*"})
            with urllib.request.build_opener(PublicOnly).open(request, timeout=15) as reply:
                body, kind, where = reply.read(6_000_000), reply.headers.get_content_charset(), reply.geturl()
        except urllib.error.HTTPError as error:
            return self.fail(502, f"The site answered with error {error.code}")
        except (OSError, ValueError):
            return self.fail(502, "The site did not answer")
        found = re.search(rb"charset=[\"']?([\w-]+)", body[:4000])
        for name in (kind, found and found[1].decode("ascii", "ignore"), "utf-8"):
            try:
                text = body.decode(name) if name else None
            except (LookupError, UnicodeDecodeError):
                text = None
            if text is not None:
                break
        self.send_bytes(200, json.dumps({"url": where, "html": text if text is not None else body.decode("utf-8", "replace")}).encode())

    def picture(self, query):
        """A picture from an article, so that Article Reader can keep it. The same rule: public addresses only."""
        address = parse_qs(query).get("url", [""])[0]
        if self.command != "GET" or not public_address(address):
            return self.fail(400, "That is not a public web address")
        try:
            request = urllib.request.Request(address, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "Accept": "image/webp,image/*"})
            with urllib.request.build_opener(PublicOnly).open(request, timeout=20) as reply:
                body, kind = reply.read(12_000_001), reply.headers.get_content_type()
        except (OSError, ValueError):
            return self.fail(502, "The picture did not come")
        if kind not in ("image/jpeg", "image/png", "image/webp", "image/gif", "image/avif", "image/x-icon", "image/vnd.microsoft.icon") or len(body) > 12_000_000:
            return self.fail(415, "Not a picture that can be kept")
        self.send_bytes(200, body, kind)

    # ---- helpers ----
    def forward(self, helper, path):
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            return self.fail(400, "Bad Content-Length")
        if self.headers.get("Transfer-Encoding"):
            return self.fail(411, "Content-Length required")
        try:
            helper.ensure()
        except (RuntimeError, OSError) as exc:
            return self.fail(503, str(exc))
        # Origin was checked above; the helper sees a plain local request.
        drop = {"host", "origin", "referer", "connection", "content-length", "accept-encoding"}
        headers = {k: v for k, v in self.headers.items() if k.lower() not in drop}
        headers["Host"] = f"127.0.0.1:{helper.port}"
        if length or self.command in ("POST", "PUT"):
            headers["Content-Length"] = str(length)
        conn = http.client.HTTPConnection("127.0.0.1", helper.port, timeout=900)
        try:
            conn.request(self.command, path, body=self.body(length) if length else None, headers=headers)
            reply = conn.getresponse()
            data = reply.read()
        except (OSError, http.client.HTTPException) as exc:
            return self.fail(502, f"{helper.name} did not answer ({type(exc).__name__}).")
        finally:
            conn.close()
        keep = [(k, v) for k, v in reply.getheaders()
                if k.lower() in ("cache-control", "content-disposition", "last-modified", "etag")]
        self.send_bytes(reply.status, data, reply.getheader("Content-Type", "application/octet-stream"), keep)

    def body(self, length):
        while length:
            block = self.rfile.read(min(65536, length))
            if not block:
                raise ConnectionError("Upload was cut off")
            length -= len(block)
            yield block

    # ---- Lexis: progress saved to a file (same rules as Lexis/lexis-server.ps1) ----
    lexis_lock = threading.Lock()

    def lexis(self, action):
        folder = ROOT / "Lexis"
        data = folder / "lexis-data.json"
        if action == "ping":
            return self.send_bytes(200, b"lexis", "text/plain")
        if action != "data":
            return self.fail(404, "Not found")
        if self.command == "GET":
            source = data if data.is_file() else folder / "lexis-backup.json"
            with self.lexis_lock:
                body = source.read_bytes() if source.is_file() else b"{}"
            return self.send_bytes(200, body, headers=[("Cache-Control", "no-store")])
        if self.command not in ("PUT", "POST"):
            return self.fail(405, "Method not allowed")
        length = int(self.headers.get("Content-Length") or 0)
        if not 20 <= length <= MAX_LEXIS:
            return self.fail(400, "Bad size")
        body = self.rfile.read(length)
        try:
            valid = len(body) == length and json.loads(body).get("app") == "lexis"
        except (ValueError, AttributeError):
            valid = False
        if not valid:
            return self.fail(400, "Not Lexis data")
        with self.lexis_lock:
            temp = folder / "lexis-data.json.tmp"
            temp.write_bytes(body)
            os.replace(temp, data)
            backups = folder / "backups"
            backups.mkdir(exist_ok=True)
            shutil.copyfile(data, backups / f"lexis-data-{datetime.date.today():%Y-%m-%d}.json")
            for old in sorted(backups.glob("lexis-data-*.json"), reverse=True)[30:]:
                old.unlink(missing_ok=True)
        self.send_response(204)
        self.end_headers()


class Server(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = False  # on Windows, reuse would let two servers share the port
    request_queue_size = 256  # two tools loading side by side ask for a lot at once; the default 5 refuses some

    def handle_error(self, request, client_address):
        if not isinstance(sys.exc_info()[1], (ConnectionError, TimeoutError)):
            super().handle_error(request, client_address)


def stop_helpers():
    for helper in HELPERS:
        helper.stop()


def main():
    url = f"http://127.0.0.1:{PORT}/"
    if port_busy(PORT):
        print(f"Port {PORT} is already in use.\nIf OwenTools is running, open {url}\n"
              "If Daily Task List is running on its own, close it first.")
        return 1
    server = Server(("127.0.0.1", PORT), Handler)
    atexit.register(stop_helpers)
    print(f"OwenTools is running at {url}\nKeep this window open. Close it (or press Ctrl+C) to stop.")
    if "--open" in sys.argv:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
