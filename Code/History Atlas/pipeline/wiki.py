"""One polite client for Wikipedia, Commons and Wikidata.

Wikimedia allows anonymous tools only a few requests a minute. Ask for many
pages per request, space requests out, and wait exactly as long as told to.
"""
import json, sys, time, urllib.error, urllib.parse, urllib.request

UA = {"User-Agent": "history-atlas-builder/0.2 (non-commercial educational map)"}
PACE = 6.5
_last = [0.0]


def get(url, data=None, headers=None, pace=PACE, timeout=120):
    for attempt in range(12):
        time.sleep(max(0, _last[0] + pace - time.time()))
        _last[0] = time.time()
        try:
            req = urllib.request.Request(url, data=data, headers={**UA, **(headers or {})})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            wait = e.headers.get("Retry-After") or ""
            if e.code in (429, 503, 502, 504):
                print("  told to wait", wait or "?", "after", e.code, file=sys.stderr)
                time.sleep(int(wait) + 3 if wait.isdigit() else 30 * (attempt + 1))
                continue
            raise
        except (TimeoutError, OSError) as e:
            print("  retrying after", type(e).__name__, file=sys.stderr)
            time.sleep(15 * (attempt + 1))
    raise RuntimeError("gave up on " + url[:120])


def api(host="en.wikipedia.org", **params):
    params.update(format="json", formatversion=2)
    # POST, because fifty titles do not fit in an address
    return json.loads(get(f"https://{host}/w/api.php", data=urllib.parse.urlencode(params).encode()))


def query_all(host="en.wikipedia.org", **params):
    cont = {}
    while True:
        d = api(host, action="query", **params, **cont)
        yield d.get("query", {})
        if "continue" not in d:
            return
        cont = d["continue"]


def chunks(seq, n):
    seq = list(seq)
    for i in range(0, len(seq), n):
        yield seq[i:i + n]


def wikitext(titles):
    """{asked title: (real title, wikitext)} for up to 50 titles."""
    pages, hop = {}, {}
    for q in query_all(prop="revisions", rvprop="content", rvslots="main", redirects=1, titles="|".join(titles)):
        for k in ("normalized", "redirects"):
            hop.update({r["from"]: r["to"] for r in q.get(k, [])})
        for p in q.get("pages", []):
            if p.get("revisions"):
                pages[p["title"]] = p["revisions"][0]["slots"]["main"]["content"]
    out = {}
    for t in titles:
        x, n = t, 0
        while x in hop and n < 5:
            x, n = hop[x], n + 1
        out[t] = (x, pages[x]) if x in pages else None
    return out


def sparql(q):
    raw = get("https://query.wikidata.org/sparql", data=urllib.parse.urlencode({"query": q, "format": "json"}).encode(),
              headers={"Accept": "application/sparql-results+json"}, pace=3)
    return [{k: v["value"] for k, v in b.items()} for b in json.loads(raw, strict=False)["results"]["bindings"]]
