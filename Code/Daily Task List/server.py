"""Daily Tasks local server: serves the site and turns links into post-ready previews.

    python server.py            ->  http://127.0.0.1:5055

This replaces the standalone "Article Screenshotter": instead of a raw full-page
screenshot it returns the headline, lead image and first paragraphs (so the app
can draw a popup-free card) plus a cleaned-up 4:5 screenshot of the real page.
"""
import base64
import ipaddress
import os
import re
import socket
import threading
from html.parser import HTMLParser
from urllib.parse import parse_qs, quote, urljoin, urlparse

import requests
from flask import Flask, jsonify, redirect, request, send_from_directory
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.abspath(__file__))
SHARED = os.path.join(ROOT, "..", "shared")
PORT = int(os.environ.get("PORT", "5055"))
EXTRA_ORIGINS = {o.strip() for o in os.environ.get("ALLOWED_ORIGINS", "").split(",") if o.strip()}
MAX_BYTES = 10 * 1024 * 1024
UA = ("Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36")

app = Flask(__name__, static_folder=None)
app.config["MAX_CONTENT_LENGTH"] = 64 * 1024
slots = threading.Semaphore(2)  # at most two headless browsers at once

# Ad, tracking and consent-popup hosts that are never loaded.
BLOCKED = (
    "doubleclick.net", "googlesyndication.com", "googletagmanager.com", "google-analytics.com",
    "adnxs.com", "taboola.com", "outbrain.com", "criteo.", "amazon-adsystem.com",
    "onetrust.com", "cookielaw.org", "cookiebot.com", "didomi.io", "privacy-center.org",
    "quantcast.com", "quantserve.com", "consensu.org", "usercentrics.eu", "privacy-mgmt.com",
    "sourcepoint", "trustarc.com", "piano.io", "tinypass.com",
)


class Refused(ValueError):
    pass


def check_url(url):
    """Only public http(s) addresses: the server must not be usable to read the local network."""
    parts = urlparse(url)
    if parts.scheme not in ("http", "https") or not parts.hostname:
        raise Refused("Only http(s) links are supported")
    try:
        infos = socket.getaddrinfo(parts.hostname, parts.port or 443, proto=socket.IPPROTO_TCP)
    except (socket.gaierror, UnicodeError, ValueError):
        raise Refused("That address could not be found")
    for info in infos:
        if not ipaddress.ip_address(info[4][0].split("%")[0]).is_global:
            raise Refused("Private or local addresses are not allowed")
    return url


def safe_get(url, accept="*/*"):
    for _ in range(6):
        check_url(url)
        r = requests.get(url, headers={"User-Agent": UA, "Accept": accept}, timeout=20,
                         stream=True, allow_redirects=False)
        if r.is_redirect:
            url = urljoin(url, r.headers["Location"])
            continue
        r.raise_for_status()
        body = b""
        for chunk in r.iter_content(65536):
            body += chunk
            if len(body) > MAX_BYTES:
                raise Refused("That file is too large")
        return r.headers.get("Content-Type", "").split(";")[0].strip().lower(), body, url
    raise Refused("Too many redirects")


def data_url(mime, body):
    return f"data:{mime};base64,{base64.b64encode(body).decode()}"


def image_data(url):
    if not url:
        return None
    try:
        mime, body, _ = safe_get(url, "image/*")
        if mime.startswith("image/") and "svg" not in mime:
            return data_url(mime, body)
    except Exception:
        pass
    return None


VIDEO_HOSTS = {
    "youtube.com": "https://www.youtube.com/oembed?format=json&url=",
    "youtu.be": "https://www.youtube.com/oembed?format=json&url=",
    "vimeo.com": "https://vimeo.com/api/oembed.json?url=",
    "tiktok.com": "https://www.tiktok.com/oembed?url=",
    "soundcloud.com": "https://soundcloud.com/oembed?format=json&url=",
    "open.spotify.com": "https://open.spotify.com/oembed?url=",
}


def oembed_endpoint(url):
    host = (urlparse(url).hostname or "").lower()
    for domain, endpoint in VIDEO_HOSTS.items():
        if host == domain or host.endswith("." + domain):
            return endpoint + quote(url, safe="")
    return None


class MetaParser(HTMLParser):
    """Fallback for direct image links and pages that refuse the headless browser."""

    def __init__(self):
        super().__init__()
        self.meta, self.title, self._in_title = {}, "", False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "meta":
            key = a.get("property") or a.get("name")
            if key and a.get("content"):
                self.meta.setdefault(key.lower(), a["content"])
        elif tag == "title":
            self._in_title = True

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False

    def handle_data(self, data):
        if self._in_title:
            self.title += data


EXTRACT_JS = r"""() => {
  const meta = (...names) => { for (const n of names) {
    const el = document.querySelector(`meta[property="${n}"],meta[name="${n}"]`);
    if (el && el.content) return el.content.trim(); } return ''; };
  const text = el => (el ? el.innerText.replace(/\s+/g, ' ').trim() : '');
  const h1 = document.querySelector('article h1') || document.querySelector('h1');
  const scope = document.querySelector('article [itemprop="articleBody"]')
    || document.querySelector('[itemprop="articleBody"]')
    || document.querySelector('article') || document.querySelector('main') || document.body;
  const paragraphs = [...scope.querySelectorAll('p')]
    .filter(p => !p.closest('nav,aside,footer,header,figure,form,[role="dialog"]') && p.offsetParent)
    .map(text).filter(t => t.length > 70 && !/cookie|subscribe|newsletter|sign up/i.test(t.slice(0, 120)))
    .slice(0, 4);
  return {
    title: meta('og:title', 'twitter:title') || text(h1) || document.title,
    description: meta('og:description', 'twitter:description', 'description'),
    site: meta('og:site_name', 'application-name'),
    author: meta('author', 'article:author'),
    date: meta('article:published_time', 'date'),
    image: meta('og:image:secure_url', 'og:image', 'twitter:image')
      || ([...scope.querySelectorAll('img')].find(i => (i.naturalWidth || i.width) >= 200 && (i.naturalHeight || i.height) >= 150) || {}).currentSrc || '',
    paragraphs: paragraphs.map(t => t.replace(/\[\d+\]/g, ''))
  };
}"""

# Removes anything floating over the article, then returns where the headline starts.
CLEAN_JS = r"""() => {
  const junk = ['#onetrust-consent-sdk', '#didomi-host', '#CybotCookiebotDialog', '#qc-cmp2-container',
    '[id^="sp_message"]', '.fc-consent-root', '.tp-modal', '.tp-backdrop', '[aria-modal="true"]',
    '[role="dialog"]', '[role="alertdialog"]', '[class*="cookie" i]', '[id*="cookie" i]',
    '[class*="consent" i]', '[id*="consent" i]', '[class*="newsletter" i]', '[class*="paywall-overlay" i]',
    '[class*="advert" i]', '[id*="google_ads"]', 'ins.adsbygoogle', 'iframe'];
  for (const sel of junk) for (const el of document.querySelectorAll(sel)) {
    if (el === document.body || el === document.documentElement || el.querySelector('h1')) continue;
    el.remove();
  }
  for (const el of document.body.querySelectorAll('*')) {
    const cs = getComputedStyle(el);
    // consent walls blur the whole page; only undo blur on wrappers of the headline, never on teaser text
    if (cs.filter.includes('blur') && el.querySelector('h1')) el.style.setProperty('filter', 'none', 'important');
    if ((cs.position === 'fixed' || cs.position === 'sticky') && !el.querySelector('h1')) el.remove();
  }
  for (const el of [document.documentElement, document.body]) {
    for (const [k, v] of [['overflow', 'visible'], ['position', 'static'], ['filter', 'none'], ['height', 'auto']])
      el.style.setProperty(k, v, 'important');
  }
  const h1 = document.querySelector('article h1') || document.querySelector('h1');
  if (!h1) return 0;
  return Math.max(0, h1.getBoundingClientRect().top + window.scrollY - 70);
}"""


def render_page(url):
    """Returns (info dict, screenshot data URL or None)."""
    host_ok, private_hit = {}, []

    def allowed(target):
        if target.startswith(("data:", "blob:", "about:")):
            return True
        host = urlparse(target).hostname or ""
        if host not in host_ok:
            try:
                check_url(target)
                host_ok[host] = True
            except Refused:
                host_ok[host] = False
        return host_ok[host]

    def route(r):
        req = r.request
        host = urlparse(req.url).hostname or ""
        if req.resource_type == "media" or any(b in host for b in BLOCKED) or not allowed(req.url):
            return r.abort()
        return r.continue_()

    def watch(req):  # redirects skip route(), so verify every request that actually happened
        if not allowed(req.url):
            private_hit.append(req.url)

    with slots, sync_playwright() as p:
        browser = p.chromium.launch()
        try:
            ctx = browser.new_context(viewport={"width": 540, "height": 900}, device_scale_factor=2,
                                      is_mobile=True, has_touch=True, user_agent=UA,
                                      service_workers="block")
            page = ctx.new_page()
            page.route("**/*", route)
            page.on("request", watch)
            res = page.goto(url, wait_until="domcontentloaded", timeout=35000)
            try:
                page.wait_for_load_state("networkidle", timeout=6000)
            except Exception:
                pass
            if private_hit:
                raise Refused("That page redirects to a private address")
            title = page.title().lower()
            blocked = (res is not None and res.status >= 400) or any(
                s in title for s in ("just a moment", "access denied", "are you a robot", "attention required"))
            if blocked:
                raise RuntimeError("the site blocks automated visits")
            y = page.evaluate(CLEAN_JS)
            # trigger lazy-loaded images in the part we capture
            page.evaluate("y => window.scrollTo(0, y)", y)
            page.wait_for_timeout(900)
            y = page.evaluate(CLEAN_JS)
            info = page.evaluate(EXTRACT_JS)
            height = page.evaluate("document.documentElement.scrollHeight")
            clip_h = min(675, max(200, height - y))
            shot = page.screenshot(full_page=True, type="jpeg", quality=88,
                                   clip={"x": 0, "y": y, "width": 540, "height": clip_h})
            return info, data_url("image/jpeg", shot)
        finally:
            browser.close()


SPOTIFY_HOSTS = ("open.spotify.com", "spotify.link", "spotify.app.link")


def spotify_page(url):
    """The plain web page behind a shared Spotify link. Share links carry tracking that bounces
    a phone browser to the app, and short links only name the page inside an app-link address."""
    for _ in range(5):
        parts = urlparse(url)
        inner = parse_qs(parts.query)
        inner = (inner.get("$full_url") or inner.get("$fallback_url") or [""])[0]
        if inner and (urlparse(inner).hostname or "") == "open.spotify.com":
            url = inner
            continue
        if parts.hostname == "open.spotify.com":
            return f"https://open.spotify.com{parts.path}"
        check_url(url)
        r = requests.get(url, headers={"User-Agent": UA}, timeout=20, stream=True, allow_redirects=False)
        r.close()
        if not r.is_redirect:
            break
        url = urljoin(url, r.headers["Location"])
    return url


def spotify_preview(url, out):
    """A song, album, playlist or episode: the cover art and who made it, read from the public page."""
    _, body, _ = safe_get(spotify_page(url), "text/html")
    parser = MetaParser()
    parser.feed(body.decode("utf-8", "replace"))
    m = parser.meta
    title = re.sub(r"^Listen to | - (?:Album|Single|EP|Compilation) by .*$| \| Spotify$", "",
                   m.get("og:title", "")).strip()
    cover = image_data(m.get("og:image"))
    if not title or not cover:
        raise ValueError("no cover on the page")
    description = m.get("og:description", "")
    parts = [p.strip() for p in description.split("\u00b7")]
    what, author, album, year = "", m.get("music:musician_description", ""), "", ""
    if "Song" in parts[1:]:
        what, author, album = "Song", author or parts[0], parts[1] if parts[1] != "Song" else ""
    elif len(parts) > 1 and parts[1] in ("Album", "Single", "EP", "Compilation"):
        what, author = parts[1], author or parts[0]
    else:
        kind = urlparse(out["url"]).path.strip("/").split("/")[0]
        what = {"playlist": "Playlist", "episode": "Episode", "show": "Podcast", "artist": "Artist"}.get(kind, "")
        if kind == "episode" and parts:
            author = parts[0]
    if parts and re.fullmatch(r"(19|20)\d\d", parts[-1]):
        year = parts[-1]
    elif len(parts) > 2 and re.fullmatch(r"(19|20)\d\d", parts[2]):
        year = parts[2]
    out.update(kind="music", title=title, author=author, album=album, what=what, date=year,
               site="Spotify", image=cover, description=description if what == "Playlist" else "")
    return out


def preview(url):
    check_url(url)
    host = (urlparse(url).hostname or "").removeprefix("www.")
    out = {"url": url, "kind": "article", "title": "", "description": "", "site": host,
           "author": "", "date": "", "image": None, "shot": None, "paragraphs": [], "warnings": []}

    if (urlparse(url).hostname or "").lower() in SPOTIFY_HOSTS:
        try:
            return spotify_preview(url, out)
        except Refused:
            raise
        except Exception as exc:
            app.logger.warning("spotify lookup failed for %s: %s", url, exc)

    endpoint = oembed_endpoint(url)
    if endpoint:
        try:
            import json
            data = json.loads(safe_get(endpoint, "application/json")[1])
            out.update(kind="video", title=data.get("title", ""), author=data.get("author_name", ""),
                       site=data.get("provider_name") or host, image=image_data(data.get("thumbnail_url")))
            return out
        except Exception:
            out["warnings"].append("Video details were unavailable; used the page instead.")

    path = urlparse(url).path.lower()
    if path.endswith((".jpg", ".jpeg", ".png", ".webp", ".gif")):
        img = image_data(url)
        if img:
            out.update(kind="image", image=img, title=path.rsplit("/", 1)[-1])
            return out

    try:
        info, shot = render_page(url)
        out["shot"] = shot
        for key in ("title", "description", "author", "date", "paragraphs"):
            out[key] = info.get(key) or out[key]
        out["site"] = info.get("site") or host
        out["image"] = image_data(urljoin(url, info["image"])) if info.get("image") else None
    except Refused:
        raise
    except Exception as exc:
        app.logger.warning("browser capture failed for %s: %s", url, exc)
        out["warnings"].append("This site would not load in the capture browser, so there is no "
                               "screenshot. You can upload your own screenshot instead.")
        try:
            mime, body, final = safe_get(url, "text/html")
            parser = MetaParser()
            parser.feed(body.decode("utf-8", "replace"))
            m = parser.meta
            out["title"] = m.get("og:title") or parser.title.strip()
            out["description"] = m.get("og:description") or m.get("description", "")
            out["image"] = image_data(urljoin(final, m["og:image"])) if m.get("og:image") else None
        except Exception:
            pass
    if not out["title"]:
        out["title"] = host
    return out


def origin_ok(origin):
    if not origin:
        return True
    host = urlparse(origin).hostname
    return host in ("127.0.0.1", "localhost") or origin in EXTRA_ORIGINS


@app.after_request
def cors(resp):
    origin = request.headers.get("Origin")
    if origin and origin_ok(origin):
        resp.headers["Access-Control-Allow-Origin"] = origin
        resp.headers["Access-Control-Allow-Headers"] = "Content-Type"
        resp.headers["Vary"] = "Origin"
    resp.headers["X-Content-Type-Options"] = "nosniff"
    return resp


@app.get("/api/health")
def health():
    return jsonify(ok=True)


@app.route("/api/preview", methods=["POST", "OPTIONS"])
def api_preview():
    if request.method == "OPTIONS":
        return "", 204
    # JSON-only + origin check stops other websites from driving this server.
    if not origin_ok(request.headers.get("Origin")) or not request.is_json:
        return jsonify(error="Not allowed from this page"), 403
    url = str((request.get_json(silent=True) or {}).get("url", "")).strip()
    try:
        return jsonify(preview(url))
    except Refused as exc:
        return jsonify(error=str(exc)), 400
    except Exception as exc:
        app.logger.exception("preview failed")
        return jsonify(error=f"Could not read that link ({type(exc).__name__})"), 502


# Only the files the app needs are served; personal exports in this folder are not.
@app.get("/")
def home():
    return send_from_directory(ROOT, "index.html")


@app.get("/tasks_v1.html")
@app.get("/index.html")
def old_paths():
    return redirect("/")


@app.get("/v4/<path:name>")
def assets(name):
    return send_from_directory(os.path.join(ROOT, "v4"), name)


@app.get("/shared/<path:name>")
def shared(name):
    return send_from_directory(SHARED, name)


if __name__ == "__main__":
    print(f"Daily Tasks running at http://127.0.0.1:{PORT}")
    app.run(host="127.0.0.1", port=PORT, threaded=True)
