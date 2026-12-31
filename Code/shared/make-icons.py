"""Draws the browser-tab icons and points every page at its own.

    python shared/make-icons.py

Run it after adding a tool to app.js, or moving one to another page. A tool's icon is its line drawing
from ICONS in app.js, on the colours of its landing page in styles.css, with a small "ot" above it.
Icons go to shared/icons. favicon.png and favicon.ico are the "games" icon, for browsers that can't use SVG.
"""
import hashlib
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "shared" / "icons"
SKIP = re.compile(r"backup|venv|node_modules|\.runtime|[\\/]\d\.\d[\\/]", re.I)


def read(path):
    with open(path, encoding="utf-8", newline="") as file:
        return file.read()


def colours():
    found = {}
    for page, block in re.findall(r'body(?:\[data-page="(\w+)"\])? \{([^}]*--high[^}]*)\}', read(ROOT / "styles.css")):
        found[page or "games"] = dict(re.findall(r"--(\w+): (#\w+)", block))
    found["portfolio"] = {"high": "#6f3579", "low": "#240d28", "floor": "#16061a", "accent": "#d5c8f7"}
    return found


def tile(c, inside):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2=".7" y2="1">'
            f'<stop stop-color="{c["high"]}"/><stop offset="1" stop-color="{mix(c["high"], c["low"], .4)}"/></linearGradient>'
            f'<clipPath id="r"><rect width="64" height="64" rx="15"/></clipPath></defs><g clip-path="url(#r)">{inside}</g></svg>\n')


def mix(a, b, share):
    pair = [[int(x[i:i + 2], 16) for i in (1, 3, 5)] for x in (a, b)]
    return "#" + "".join(f"{round(p + (q - p) * share):02x}" for p, q in zip(*pair))


def tool_icon(c, drawing):
    return tile(c, '<path fill="url(#g)" d="M0 0h64v64H0z"/>'
                f'<path fill="{c["floor"]}" d="M31 0h33v25H41a10 10 0 0 1-10-10z"/>'
                f'<g fill="none" stroke="{c["accent"]}" stroke-width="4.4" stroke-linecap="round"><circle cx="42.500" cy="13.500" r="4.800"/><path d="M55 5.500v10.500q0 2.300 2.500 2.300M51.500 9.800h7"/></g>'
                f'<g transform="translate(1.500 19.500) scale(1.780)" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round">{drawing}</g>')


def main_icon(c):
    """The launcher's wheel, with "ot" across it."""
    wedges = ["M32 32L10-20H54z", "M32 32L54-20L100 20z", "M32 32L100 20V70z", "M32 32L100 70L48 100z", "M32 32L48 100H4z", "M32 32L4 100L-40 60z", "M32 32L-40 60V10z", "M32 32L-40 10L10-20z"]
    fan = "".join(f'<path fill="{mix(c["high"], c["low"], i / 9)}" d="{d}"/>' for i, d in enumerate(wedges))
    return tile(c, fan + '<g fill="none" stroke="#fff" stroke-width="8.500" stroke-linecap="round"><circle cx="21" cy="36.500" r="11.200"/>'
                f'<path stroke="{c["accent"]}" d="M46 14.500v26.500q0 6.700 7.200 6.700M38.500 25.500h15.500"/></g>')


def main():
    app, paint = read(ROOT / "app.js"), colours()
    drawings = dict(re.findall(r"^  (\w+): '(.*)',$", app, re.M))
    OUT.mkdir(exist_ok=True)
    made = {}

    def save(name, svg):
        svg = re.sub(r"(\.\d*?[1-9])0+(?=\D)", r"\1", svg)
        (OUT / f"{name}.svg").write_text(svg, "utf-8", newline="\n")
        made[name] = f"shared/icons/{name}.svg?v={hashlib.md5(svg.encode()).hexdigest()[:6]}"

    pages = {}  # html file -> icon
    for page in ("games", "languages", "library", "world", "workshop"):
        save(f"ot-{page}", main_icon(paint[page]))
        pages[ROOT / ("index.html" if page == "games" else f"{page}/index.html")] = f"ot-{page}"
    pages[ROOT / "404.html"] = pages[ROOT / "split.html"] = "ot-games"
    page = None
    for line in app[app.index("const PAGES"):app.index("const ICONS")].splitlines():
        if found := re.match(r"  (\w+): \[", line):
            page = found[1]
        tool = dict(re.findall(r'(\w+): "([^"]*)"', line))
        if "href" not in tool or "icon" not in tool:
            continue
        name = tool["url"].strip("/")
        save(name, tool_icon(paint["portfolio" if line.startswith("const PORTFOLIO") else page], drawings[tool["icon"]]))
        folder = (ROOT / tool["href"]).parent
        for file in folder.rglob("*.html"):
            if not SKIP.search(str(file.relative_to(folder.parent))):
                pages[file] = name

    changed = 0
    for file, name in pages.items():
        text = read(file)
        # Pages that are only a piece of another one, or were never given the site's loader, are left alone.
        if "ot-load.js" not in text:
            continue
        up = "/" if file.name == "404.html" else os.path.relpath(ROOT, file.parent).replace("\\", "/") + "/"
        link = f'<link rel="icon" type="image/svg+xml" href="{"" if up == "./" else up}{made[name]}">'
        old = re.search(r'<link\s[^>]*?rel="(?:shortcut )?icon"[^>]*>', text, re.I)
        if old:
            new = text[:old.start()] + link + text[old.end():]
        else:
            at = re.search(r"<title", text, re.I)
            if not at:
                continue
            new = text[:at.start()] + link + "\n    " + text[at.start():]
        if new != text:
            with open(file, "w", encoding="utf-8", newline="") as out:
                out.write(new)
            changed += 1
    print(f"{len(made)} icons, {changed} pages updated")


if __name__ == "__main__":
    main()
