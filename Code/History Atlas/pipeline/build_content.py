"""Pack the hand-written content. With --check, also test every source link."""
import concurrent.futures, json, sys, urllib.request, urllib.error
from common import *

sys.stdout.reconfigure(encoding="utf8")
disputes = json.loads((CONTENT / "disputes.json").read_text("utf8"))
events = sorted(json.loads((CONTENT / "events.json").read_text("utf8")), key=lambda e: (e["y"], e.get("m", 12)))
fixes = json.loads((CONTENT / "corrections.json").read_text("utf8"))
links = {}
for d in disputes:
    assert len(d["sides"]) >= 2, f"{d['id']}: needs at least two accounts"
    for s in [*d["sides"], d["record"]]:
        assert s["sources"], f"{d['id']}: every account needs a source"
        for x in s["sources"]:
            links[x["u"]] = d["id"]
for e in events:
    assert e["s"], f"{e['t']}: needs a source"
    for t, u in e["s"]:
        links[u] = e["t"]
write_js("content.js", "content", dict(disputes=disputes, events=events, fixes={k: v for k, v in fixes.items() if k != "about"}))
print(f"{len(disputes)} disputes, {len(events)} events, {len(links)} distinct source links")

if "--check" in sys.argv:
    def test(u):
        req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"})
        try:
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.status
        except urllib.error.HTTPError as e:
            return e.code
        except Exception as e:
            return type(e).__name__
    with concurrent.futures.ThreadPoolExecutor(4) as ex:
        for u, r in zip(links, ex.map(test, links)):
            if r != 200:
                print(f"  {r}  {u}   ({links[u]})")
