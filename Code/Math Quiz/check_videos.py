"""Checks the study guide videos against YouTube, since videos get removed or made private.

  python check_videos.py                  check every video in data/videos-*.js
  python check_videos.py linear calc1     check some classes
  python check_videos.py show ID [ID...]  print what YouTube says about a video (title, channel, length, description)
  python check_videos.py list PLAYLIST_ID print the first 100 or so videos of a playlist

It only reads public pages, slowly: a full check takes about half an hour. Needs nothing beyond Python 3.
"""
import glob, json, os, re, sys, time, urllib.error, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.stdout.reconfigure(encoding="utf-8")


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", "Accept-Language": "en"})
    for wait in (3, 12, 0):
        try:
            return urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")
        except Exception as e:
            # 429 means YouTube wants us to slow down, so stop instead of asking again
            if not wait or getattr(e, "code", 0) in (401, 403, 404, 429):
                raise
            time.sleep(wait)


def blob(page, name):
    i = page.find(name)
    i = page.find("{", i) if i >= 0 else -1
    return json.JSONDecoder().raw_decode(page[i:])[0] if i >= 0 else {}


def info(vid):
    """Public details of one video. 'ok' means anyone can watch it, and 'embed' that it plays on other sites."""
    p = blob(get("https://www.youtube.com/watch?v=" + vid), "ytInitialPlayerResponse = ")
    d, s = p.get("videoDetails", {}), p.get("playabilityStatus", {})
    m = p.get("microformat", {}).get("playerMicroformatRenderer", {})
    return {
        "id": vid, "ok": s.get("status") == "OK", "why": s.get("reason", s.get("status", "no details")),
        "embed": bool(s.get("playableInEmbed")), "title": d.get("title", ""), "by": d.get("author", ""),
        "len": int(d.get("lengthSeconds", 0) or 0), "about": d.get("shortDescription", ""),
        "lang": " ".join(sorted({t.get("languageCode", "") + ("(auto)" if t.get("kind") == "asr" else "") for t in p.get("captions", {}).get("playerCaptionsTracklistRenderer", {}).get("captionTracks", [])})),
        "date": m.get("publishDate", "")[:10], "views": d.get("viewCount", ""),
    }


def listing(pid):
    """{video id: title} for the first 100 or so videos of a playlist."""
    found = {}

    def walk(x):
        if isinstance(x, dict):
            r = x.get("playlistVideoRenderer")
            if r:
                found[r["videoId"]] = "".join(t["text"] for t in r["title"]["runs"])
            r = x.get("lockupViewModel")
            if r and r.get("contentType") == "LOCKUP_CONTENT_TYPE_VIDEO":
                found[r["contentId"]] = r["metadata"]["lockupMetadataViewModel"]["title"]["content"]
        for v in x.values() if isinstance(x, dict) else x if isinstance(x, list) else ():
            walk(v)
    walk(blob(get("https://www.youtube.com/playlist?list=" + pid), "ytInitialData = "))
    return found


def brief(vid):
    """Title and channel from YouTube's public oEmbed service, which refuses videos that are gone, private or can't be embedded."""
    try:
        d = json.loads(get("https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=" + vid))
        return {"title": d["title"], "by": d["author_name"]}
    except urllib.error.HTTPError as e:
        if e.code not in (400, 401, 403, 404):
            raise
        return {"why": {401: "can't be played on other sites", 403: "private"}.get(e.code, "removed")}


def saved(only=()):
    """(class, topic, video) for everything in the data files, which hold one JSON object per class."""
    for f in sorted(glob.glob(os.path.join(HERE, "data", "videos-*.js"))):
        text = open(f, encoding="utf-8").read()
        for m in re.finditer(r'MQ\.videos\("(\w+)", ', text):
            if only and m.group(1) not in only:
                continue
            for topic, vids in json.JSONDecoder().raw_decode(text[m.end():])[0].items():
                for v in vids:
                    yield m.group(1), topic, v


def clock(s):
    return f"{s // 3600}:{s // 60 % 60:02}:{s % 60:02}" if s >= 3600 else f"{s // 60}:{s % 60:02}"


def main(args):
    if args[:1] == ["show"]:
        for vid in args[1:]:
            d = info(vid)
            print(f"== {vid} {'' if d['ok'] else 'NOT WATCHABLE (' + d['why'] + ') '}{'' if d['embed'] else 'NOT EMBEDDABLE '}\n{d['title']}\nby {d['by']}, {clock(d['len'])}, {d['date']}, {d['views']} views, captions {d['lang'] or 'none'}\n{d['about'][:2500]}\n")
            time.sleep(1)
        return 0
    if args[:1] == ["list"]:
        for i, (v, t) in enumerate(listing(args[1]).items(), 1):
            print(i, v, t)
        return 0
    seen, bad, n = {}, 0, 0
    for c, t, v in saved(args):
        n += 1
        if v["id"] not in seen:
            try:
                seen[v["id"]] = brief(v["id"])
            except Exception as e:
                print(f"Stopped after {len(seen)} videos: {e}. Try again later" + (", YouTube is asking for fewer requests." if getattr(e, "code", 0) == 429 else "."))
                return 2
            time.sleep(2)
        d, p = seen[v["id"]], []
        if "why" in d:
            p.append(d["why"])
        else:
            if d["title"] != v["title"]: p.append(f"title is now {d['title']!r}")
            if d["by"] != v["by"]: p.append(f"channel is now {d['by']!r}")
        if p:
            bad += 1
            print(f"{c}/{t} {v['id']} {v['title']}: " + "; ".join(p), flush=True)
    print(f"DONE {n} videos, {len(seen)} different: {bad} with problems")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
