"""Builds stroke-data.js: the pen path of every letter, used by the Trace animation and scoring.

The order and direction of each stroke are hand-written in tools/stroke-paths.json as a few
waypoints, measured as fractions of the letter's ink box (0,0 top left to 1,1 bottom right).
This script runs a least-cost route between the waypoints that prefers the middle of the ink,
so the saved paths follow the true centre of the font's shapes. A single waypoint means a dab
(an Arabic dot). A third number, as in [0.5, 0.4, 1], keeps a waypoint where it is written: use it on
a thin stroke beside thick ink, which would otherwise pull the point away and skip the loop. Paths stay as fractions so they still fit if a device substitutes another font.

Words are written the same way in tools/stroke-words.json, and their sources are listed there.
Arabic and Russian words are saved as outlines, so every device shows the same shapes without a
font download; Russian uses Marck Script (OFL, in tools/fonts). Korean uses the device font.

Usage (needs pillow, numpy, scipy, scikit-image, uharfbuzz, fonttools):
  python tools/generate-strokes.py grid <out-dir>     measuring grid of every letter, for authoring
  python tools/generate-strokes.py build              write stroke-data.js
  python tools/generate-strokes.py sheet <out-dir>    numbered sheets of the finished paths, for review
"""
import json
import math
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
from skimage.graph import route_through_array
from skimage.measure import approximate_polygon
import uharfbuzz as hb
from fontTools.pens.recordingPen import RecordingPen

ROOT = Path(__file__).resolve().parent.parent
FONTS = {
    "arabic": str(ROOT / "assets/fonts/Amiri-Regular.ttf"),
    "korean": "C:/Windows/Fonts/malgun.ttf",
    "cyrillic": "C:/Windows/Fonts/georgia.ttf",
}
RENDER = 400
SNAP_RADIUS = 0.035  # how far a waypoint may move to reach the middle of the ink, as a share of RENDER

EXACT_RADIUS = 5  # the same for a waypoint marked exact, in pixels


def letters_of(script):
    text = (ROOT / f"{script}-data.js").read_text(encoding="utf-8")
    return re.findall(r'\{ id: "([^"]+)", symbol: "([^"]+)"', text)


def render(script, symbol, size=RENDER):
    """Returns the letter's ink as a boolean array, cropped to its ink box and scaled to fit size."""
    font = ImageFont.truetype(FONTS[script], int(size * 1.6))
    canvas = Image.new("L", (size * 4, size * 4), 0)
    ImageDraw.Draw(canvas).text((size, size), symbol, font=font, fill=255)
    box = canvas.getbbox()
    crop = canvas.crop(box)
    scale = size / max(crop.size)
    crop = crop.resize((max(1, round(crop.width * scale)), max(1, round(crop.height * scale))), Image.LANCZOS)
    return np.array(crop) > 96


def snap(point, dist, radius):
    height, width = dist.shape
    x0, y0 = int(point[0] * (width - 1)), int(point[1] * (height - 1))
    best, best_score = (y0, x0), -1
    for y in range(max(0, y0 - radius), min(height, y0 + radius + 1)):
        for x in range(max(0, x0 - radius), min(width, x0 + radius + 1)):
            if dist[y, x] <= 0:
                continue
            score = dist[y, x] - 0.15 * math.hypot(x - x0, y - y0)
            if best_score == -1 or score > best_score:
                best, best_score = (y, x), score
    return best


def simplify(points, every):
    out = [points[0]]
    for point in points[1:-1]:
        if math.hypot(point[0] - out[-1][0], point[1] - out[-1][1]) >= every:
            out.append(point)
    out.append(points[-1])
    return out


def smooth(points, passes=2):
    pts = [list(p) for p in points]
    for _ in range(passes):
        pts = [pts[0]] + [[(pts[i - 1][k] + 2 * pts[i][k] + pts[i + 1][k]) / 4 for k in (0, 1)] for i in range(1, len(pts) - 1)] + [pts[-1]]
    return pts


def build_stroke(ink, dist, waypoints):
    height, width = ink.shape
    radius = int(RENDER * SNAP_RADIUS)
    nodes = [snap(p, dist, EXACT_RADIUS if len(p) > 2 else radius) for p in waypoints]
    if len(nodes) == 1:
        y, x = nodes[0]
        return [[x / max(1, width - 1), y / max(1, height - 1)]]
    # Off-ink is allowed at a steep price so a slip in a waypoint shows up in review, not as a crash.
    cost = np.where(ink, 1.0 / (0.15 + (dist / max(1.0, dist.max())) ** 2), 400.0)
    route = []
    for a, b in zip(nodes, nodes[1:]):
        segment, _ = route_through_array(cost, a, b, fully_connected=True, geometric=True)
        route.extend(segment if not route else segment[1:])
    points = simplify([(x, y) for y, x in route], 3)
    points = smooth(simplify(points, 7))
    points = approximate_polygon(np.array(points), 0.9).tolist()
    return [[p[0] / max(1, width - 1), p[1] / max(1, height - 1)] for p in points]


LOOSE_DIRECTION = {"ayn", "ghayn", "jeem", "haa-deep", "kha"}


def path_length(points):
    return sum(math.hypot(a[0] - b[0], a[1] - b[1]) for a, b in zip(points, points[1:]))


def build():
    authored = json.loads((ROOT / "tools/stroke-paths.json").read_text(encoding="utf-8"))
    out = {}
    report = []
    for script in FONTS:
        out[script] = {}
        for letter_id, symbol in letters_of(script):
            strokes = authored[script].get(letter_id)
            if not strokes:
                report.append(f"MISSING {script}/{letter_id}")
                continue
            ink = render(script, symbol)
            # Padded so the edge of the array counts as outside the ink.
            dist = ndimage.distance_transform_edt(np.pad(ink, 1))[1:-1, 1:-1]
            built = [build_stroke(ink, dist, stroke) for stroke in strokes]
            # A path that leaves the ink means a mistyped waypoint.
            height, width = ink.shape
            off = sum(
                not ink[round(v * (height - 1)), round(u * (width - 1))]
                for stroke in built
                for u, v in stroke
            )
            if off:
                report.append(f"CHECK {script}/{letter_id}: {off} path points off ink")
            out[script][letter_id] = [[[round(u, 3), round(v, 3)] for u, v in stroke] for stroke in built]
    words, sources, word_report = build_words()
    report += word_report
    rules = {script: {} for script in out}
    for script, letters in out.items():
        for letter_id, strokes in letters.items():
            marks = [len(s) == 1 for s in strokes]
            flags = ["mark" if m else "body" for m in marks]
            if script == "cyrillic":
                # No source gives an order for the printed capitals, so only a mark before its letter is flagged.
                before, _ = order_rules(strokes, flags, script)
                rules[script][letter_id] = {"before": [p for p in before if marks[p[1]]], "dir": []}
                continue
            before, directed = order_rules(strokes, flags, script)
            if script == "arabic" and letter_id in LOOSE_DIRECTION:
                directed = []
            if script == "korean":
                directed = [i for i in directed if path_length(strokes[i]) > 0.3]
            rules[script][letter_id] = {"before": before, "dir": directed}
    dump = lambda value: json.dumps(value, ensure_ascii=False, separators=(",", ":"))
    (ROOT / "stroke-data.js").write_text(
        "// Generated by tools/generate-strokes.py from tools/stroke-paths.json and tools/stroke-words.json. Do not edit by hand.\n"
        f"window.ScriptLearningStrokes = {dump(out)};\n"
        f"window.ScriptLearningStrokeRules = {dump(rules)};\n"
        f"window.ScriptLearningTraceWords = {dump(words)};\n",
        encoding="utf-8",
    )
    print("\n".join(report) or "all paths clean")
    print("bytes", (ROOT / "stroke-data.js").stat().st_size)


WORD_FONTS = {"arabic": FONTS["arabic"], "cyrillic": str(ROOT / "tools/fonts/MarckScript-Regular.ttf")}
WORD_RENDER = 800
WORD_BOARD = (400, 200)
WORD_FIT = (360, 150)


def flatten(ops):
    contours, current = [], []
    for op, args in ops:
        if op == "moveTo":
            current = [args[0]]
        elif op == "lineTo":
            current.append(args[0])
        elif op == "qCurveTo":
            points, start = list(args), current[-1]
            for i in range(len(points) - 1):
                control = points[i]
                end = points[i + 1] if i == len(points) - 2 else ((points[i][0] + points[i + 1][0]) / 2, (points[i][1] + points[i + 1][1]) / 2)
                for t in np.linspace(0, 1, 9)[1:]:
                    current.append(tuple((1 - t) ** 2 * start[k] + 2 * t * (1 - t) * control[k] + t * t * end[k] for k in (0, 1)))
                start = end
        elif op == "curveTo":
            start, (c1, c2, end) = current[-1], args
            for t in np.linspace(0, 1, 13)[1:]:
                current.append(tuple((1 - t) ** 3 * start[k] + 3 * t * (1 - t) ** 2 * c1[k] + 3 * t * t * (1 - t) * c2[k] + t ** 3 * end[k] for k in (0, 1)))
        elif op in ("closePath", "endPath"):
            contours.append(current)
            current = []
    return contours


def shape_word(script, item):
    """Returns the word's pen operations in font units, already positioned."""
    font = hb.Font(hb.Face(hb.Blob.from_file_path(WORD_FONTS[script])))
    buffer = hb.Buffer()
    buffer.add_str(item["word"])
    buffer.guess_segment_properties()
    # Rlig also makes Amiri's stacked calligraphic joins. It stays on only where the word needs lam-alif.
    hb.shape(font, buffer, {} if script != "arabic" or item.get("rlig") else {"rlig": False})
    x, ops = 0, []
    for info, position in zip(buffer.glyph_infos, buffer.glyph_positions):
        pen = RecordingPen()
        font.draw_glyph_with_pen(info.codepoint, pen)
        dx, dy = x + position.x_offset, position.y_offset
        for op, args in pen.value:
            ops.append((op, tuple((p[0] + dx, p[1] + dy) for p in args)))
        x += position.x_advance
    return ops, font.face.upem


def outline_mask(ops, width_limit):
    contours = [c for c in flatten(ops) if len(c) > 2]
    xs = [p[0] for c in contours for p in c]
    ys = [p[1] for c in contours for p in c]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    scale = width_limit / max(x1 - x0, (y1 - y0))
    width, height = max(1, round((x1 - x0) * scale)), max(1, round((y1 - y0) * scale))
    winding = np.zeros((height, width), int)
    for contour in contours:
        area = sum(contour[i][0] * contour[(i + 1) % len(contour)][1] - contour[(i + 1) % len(contour)][0] * contour[i][1] for i in range(len(contour)))
        layer = Image.new("L", (width, height))
        ImageDraw.Draw(layer).polygon([((p[0] - x0) * scale, (y1 - p[1]) * scale) for p in contour], fill=1)
        winding += np.array(layer, int) * (1 if area > 0 else -1)
    return winding != 0


def outline_path(ops):
    """Fits the word on the wide board and writes it as an SVG path. Returns (path, em in board units)."""
    contours = [c for c in flatten(ops) if len(c) > 2]
    xs = [p[0] for c in contours for p in c]
    ys = [p[1] for c in contours for p in c]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    scale = min(WORD_FIT[0] / (x1 - x0), WORD_FIT[1] / (y1 - y0))
    left = (WORD_BOARD[0] - (x1 - x0) * scale) / 2
    top = (WORD_BOARD[1] - (y1 - y0) * scale) / 2
    place = lambda p: f"{round(left + (p[0] - x0) * scale, 1):g} {round(top + (y1 - p[1]) * scale, 1):g}"
    parts = []
    for op, args in ops:
        if op == "moveTo":
            parts.append("M" + place(args[0]))
        elif op == "lineTo":
            parts.append("L" + place(args[0]))
        elif op == "qCurveTo":
            points = list(args)
            for i in range(len(points) - 1):
                end = points[i + 1] if i == len(points) - 2 else ((points[i][0] + points[i + 1][0]) / 2, (points[i][1] + points[i + 1][1]) / 2)
                parts.append("Q" + place(points[i]) + " " + place(end))
        elif op == "curveTo":
            parts.append("C" + " ".join(place(p) for p in args))
        elif op in ("closePath", "endPath"):
            parts.append("Z")
    return "".join(parts), [left, top, (x1 - x0) * scale, (y1 - y0) * scale], scale


def korean_mask(word, size=WORD_RENDER):
    font = ImageFont.truetype(FONTS["korean"], size)
    canvas = Image.new("L", (size * (len(word) + 2), size * 3), 0)
    ImageDraw.Draw(canvas).text((size // 2, size // 2), word, font=font, fill=255)
    crop = canvas.crop(canvas.getbbox())
    scale = size / max(crop.size)
    crop = crop.resize((max(1, round(crop.width * scale)), max(1, round(crop.height * scale))), Image.LANCZOS)
    return np.array(crop) > 96


def word_mask(script, item, size=WORD_RENDER):
    if script == "korean":
        return korean_mask(item["word"], size)
    return outline_mask(shape_word(script, item)[0], size)


def thickness(mask, scale=1.0):
    dist = ndimage.distance_transform_edt(np.pad(mask, 1))[1:-1, 1:-1]
    return 2 * float(np.percentile(dist[dist > 0], 95)) * scale


def jamo_of(syllable):
    code = ord(syllable) - 0xAC00
    leads = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"
    vowels = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"
    tails = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"
    return leads[code // 588], vowels[code % 588 // 28], tails[code % 28].strip()


def korean_word_strokes(word):
    """Fits each jamo's charted strokes onto where that jamo sits in the block, so order comes from the chart."""
    authored = json.loads((ROOT / "tools/stroke-paths.json").read_text(encoding="utf-8"))["korean"]
    ids = {symbol: letter_id for letter_id, symbol in letters_of("korean")}
    size = 320
    font = ImageFont.truetype(FONTS["korean"], size)
    canvas_size = (size * (len(word) + 2), size * 2)
    def draw(text, x):
        image = Image.new("L", canvas_size, 0)
        ImageDraw.Draw(image).text((size // 2 + x, size // 2), text, font=font, fill=255)
        return np.array(image) > 96
    whole = draw(word, 0)
    ys, xs = np.where(whole)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    strokes = []
    for index, syllable in enumerate(word):
        mask = draw(syllable, round(font.getlength(word[:index])))
        labels, count = ndimage.label(mask, structure=np.ones((3, 3)))
        boxes = ndimage.find_objects(labels)
        lead, vowel, tail = jamo_of(syllable)
        info = [(i + 1, box[1].start, box[1].stop, box[0].start, box[0].stop) for i, box in enumerate(boxes)]
        if vowel in "ㅗㅛㅜㅠㅡ":
            vowel_part = max(info, key=lambda c: c[2] - c[1])
        else:
            tall = [c for c in info if c[4] - c[3] > 0.45 * (max(i[4] for i in info) - min(i[3] for i in info))]
            vowel_part = max(tall, key=lambda c: (c[4] - c[3]) / (c[2] - c[1]))
        tail_parts = [c for c in info if c is not vowel_part and (c[3] + c[4]) / 2 > vowel_part[4]] if tail else []
        lead_parts = [c for c in info if c is not vowel_part and c not in tail_parts]
        lead_cut = None
        if not lead_parts:
            # The vowel's tick touches the consonant (the ring of 엌). The tick columns are thin, so cut there.
            part = labels == vowel_part[0]
            columns = part.sum(axis=0)
            x = int(np.argmax(columns))
            while columns[x] > 0.5 * columns.max():
                x -= 1
            thin = columns[x]
            while columns[x] <= thin * 1.5:
                x -= 1
            lead_cut = x + 1
        for jamo, parts in ((lead, lead_parts), (vowel, [vowel_part]), (tail, tail_parts)):
            if not jamo:
                continue
            if lead_cut is not None and jamo is lead:
                ink = labels == vowel_part[0]
                ink[:, lead_cut:] = False
            else:
                ink = np.isin(labels, [c[0] for c in parts])
                if lead_cut is not None and jamo is vowel:
                    ink[:, :lead_cut] = False
            py, px = np.where(ink)
            if not len(px):
                raise ValueError(f"no ink for {jamo} in {syllable} of {word}: lead {lead_parts}, vowel {vowel_part}, tail {tail_parts}")
            ax, bx, ay, by = px.min(), px.max(), py.min(), py.max()
            crop = ink[ay:by + 1, ax:bx + 1]
            dist = ndimage.distance_transform_edt(np.pad(crop, 1))[1:-1, 1:-1]
            for stroke in authored[ids[jamo]]:
                built = build_stroke(crop, dist, stroke)
                strokes.append([[(ax + u * (bx - ax) - x0) / (x1 - x0), (ay + v * (by - ay) - y0) / (y1 - y0)] for u, v in built])
    return strokes, (whole[y0:y1 + 1, x0:x1 + 1])


def stroke_points(stroke):
    return stroke["p"] if isinstance(stroke, dict) else stroke


def is_mark(stroke):
    return len(stroke_points(stroke)) == 1 or (isinstance(stroke, dict) and stroke.get("late"))


def order_rules(strokes, flags, script):
    """before: pairs that must keep their order. dir: strokes with a settled direction. Unsure strokes get neither."""
    before, directed = [], []
    bodies = [i for i, f in enumerate(flags) if f == "body"]
    before += [[a, b] for a, b in zip(bodies, bodies[1:])]
    for i, flag in enumerate(flags):
        if flag == "mark" and bodies:
            sample = strokes[i][0]
            owner = min(bodies, key=lambda b: min(math.hypot(p[0] - sample[0], (p[1] - sample[1]) * 0.25) for p in strokes[b]))
            before.append([owner, i])
    for i in bodies:
        points = strokes[i]
        if math.hypot(points[0][0] - points[-1][0], points[0][1] - points[-1][1]) > 0.02:
            directed.append(i)
    return before, directed


def build_words():
    data = json.loads((ROOT / "tools/stroke-words.json").read_text(encoding="utf-8"))
    out, report = {}, []
    for script in FONTS:
        out[script] = []
        for item in data[script]:
            entry = {"word": item["word"], "translit": item["translit"], "meaning": item["meaning"]}
            if script == "korean":
                if item.get("strokes"):
                    # Written by hand where a jamo touches its neighbour or changes shape in the block.
                    ink = korean_mask(item["word"])
                    dist = ndimage.distance_transform_edt(np.pad(ink, 1))[1:-1, 1:-1]
                    strokes = [build_stroke(ink, dist, s) for s in item["strokes"]]
                else:
                    strokes, ink = korean_word_strokes(item["word"])
                flags = ["body"] * len(strokes)
                h, w = ink.shape
                scale = min(WORD_FIT[0] / w, WORD_FIT[1] / h)
                thick = thickness(ink, scale)
            else:
                ops, _ = shape_word(script, item)
                path, box, scale_units = outline_path(ops)
                raw = sorted(item.get("strokes", []), key=is_mark) if script == "arabic" else item.get("strokes", [])
                if not raw:
                    report.append(f"MISSING {script}/{item['translit']}")
                    continue
                ink = outline_mask(ops, WORD_RENDER)
                dist = ndimage.distance_transform_edt(np.pad(ink, 1))[1:-1, 1:-1]
                strokes = [build_stroke(ink, dist, stroke_points(s)) for s in raw]
                flags = ["free" if isinstance(s, dict) and s.get("free") else ("mark" if is_mark(s) else "body") for s in raw]
                thick = thickness(ink, box[2] / ink.shape[1])
                entry["path"], entry["box"] = path, [round(v, 1) for v in box]
            height, width = ink.shape
            off = sum(not ink[round(v * (height - 1)), round(u * (width - 1))] for s in strokes for u, v in s)
            if off > 1:
                report.append(f"CHECK {script}/{item['translit']}: {off} path points off ink")
            entry["strokes"] = [[[round(u, 3), round(v, 3)] for u, v in s] for s in strokes]
            entry["before"], entry["dir"] = order_rules(strokes, flags, script)
            entry["marks"] = [i for i, flag in enumerate(flags) if flag == "mark"]
            entry["scale"] = round(min(1.0, max(0.42, thick / 20)), 2)
            out[script].append(entry)
    return out, data["sources"], report


def label_font(size):
    return ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", size)


def sheets(script, cell, per_row, per_sheet, draw_cell, out_dir, tag):
    items = letters_of(script)
    for start in range(0, len(items), per_sheet):
        chunk = items[start:start + per_sheet]
        rows = math.ceil(len(chunk) / per_row)
        sheet = Image.new("RGB", (per_row * cell, rows * cell), (250, 250, 250))
        for i, (letter_id, symbol) in enumerate(chunk):
            draw_cell(sheet, (i % per_row) * cell, (i // per_row) * cell, cell, script, letter_id, symbol)
        sheet.save(Path(out_dir) / f"{tag}-{script}-{start // per_sheet + 1}.png")


def placed(script, symbol, x0, y0, cell):
    pad = 34
    ink = render(script, symbol, cell - pad * 2)
    height, width = ink.shape
    left, top = x0 + (cell - width) // 2, y0 + (cell - height) // 2 + 6
    return ink, left, top, width, height


def grid_cell(sheet, x0, y0, cell, script, letter_id, symbol):
    ink, left, top, width, height = placed(script, symbol, x0, y0, cell)
    draw = ImageDraw.Draw(sheet)
    draw.rectangle([x0, y0, x0 + cell - 1, y0 + cell - 1], outline=(190, 190, 190))
    colour = np.zeros((height, width, 3), np.uint8) + 255
    colour[ink] = (150, 170, 210)
    sheet.paste(Image.fromarray(colour), (left, top))
    for k in range(11):
        tone = (220, 60, 60) if k % 5 == 0 else (235, 170, 170)
        x, y = left + k * (width - 1) / 10, top + k * (height - 1) / 10
        draw.line([x, top, x, top + height], fill=tone)
        draw.line([left, y, left + width, y], fill=tone)
    font = label_font(11)
    for k in (0, 5, 10):
        draw.text((left + k * (width - 1) / 10 - 6, top - 14), f".{k}", font=font, fill=(160, 0, 0))
        draw.text((left - 20, top + k * (height - 1) / 10 - 6), f".{k}", font=font, fill=(160, 0, 0))
    draw.text((x0 + 4, y0 + 2), letter_id, font=label_font(14), fill=(0, 0, 0))


PALETTE = [(214, 48, 49), (9, 132, 227), (0, 148, 90), (225, 112, 0), (142, 68, 173), (0, 150, 170), (120, 120, 40)]


def path_cell(strokes_by_script):
    def draw_cell(sheet, x0, y0, cell, script, letter_id, symbol):
        ink, left, top, width, height = placed(script, symbol, x0, y0, cell)
        draw = ImageDraw.Draw(sheet)
        draw.rectangle([x0, y0, x0 + cell - 1, y0 + cell - 1], outline=(190, 190, 190))
        colour = np.zeros((height, width, 3), np.uint8) + 255
        colour[ink] = (205, 205, 205)
        sheet.paste(Image.fromarray(colour), (left, top))
        for index, stroke in enumerate(strokes_by_script[script].get(letter_id, [])):
            tone = PALETTE[index % len(PALETTE)]
            pts = [(left + u * (width - 1), top + v * (height - 1)) for u, v in stroke]
            if len(pts) > 1:
                draw.line(pts, fill=tone, width=3)
                ax, ay = pts[-2]
                bx, by = pts[-1]
                angle = math.atan2(by - ay, bx - ax)
                for side in (2.6, -2.6):
                    draw.line([(bx, by), (bx + 13 * math.cos(angle + side), by + 13 * math.sin(angle + side))], fill=tone, width=3)
            sx, sy = pts[0]
            draw.ellipse([sx - 10, sy - 10, sx + 10, sy + 10], fill=tone)
            draw.text((sx - 4, sy - 8), str(index + 1), font=label_font(13), fill=(255, 255, 255))
        draw.text((x0 + 4, y0 + 2), letter_id, font=label_font(14), fill=(0, 0, 0))
    return draw_cell


def word_sheets(out_dir, cell_draw, tag):
    words = json.loads((ROOT / "tools/stroke-words.json").read_text(encoding="utf-8"))
    width, height, per_sheet = 680, 340, 8
    for script in FONTS:
        items = words[script]
        for start in range(0, len(items), per_sheet):
            chunk = items[start:start + per_sheet]
            rows = math.ceil(len(chunk) / 2)
            sheet = Image.new("RGB", (2 * width, rows * height), (250, 250, 250))
            for i, item in enumerate(chunk):
                cell_draw(sheet, (i % 2) * width, (i // 2) * height, width, height, script, item)
            sheet.save(Path(out_dir) / f"{tag}-{script}-{start // per_sheet + 1}.png")


def word_ink(script, item, width, height):
    full = word_mask(script, item)
    scale = min((width - 70) / full.shape[1], (height - 60) / full.shape[0])
    size = (max(1, round(full.shape[1] * scale)), max(1, round(full.shape[0] * scale)))
    return np.array(Image.fromarray(np.uint8(full) * 255).resize(size, Image.LANCZOS)) > 110


def word_grid_cell(sheet, x0, y0, width, height, script, item):
    ink = word_ink(script, item, width, height)
    h, w = ink.shape
    left, top = x0 + (width - w) // 2, y0 + (height - h) // 2 + 8
    draw = ImageDraw.Draw(sheet)
    draw.rectangle([x0, y0, x0 + width - 1, y0 + height - 1], outline=(190, 190, 190))
    colour = np.zeros((h, w, 3), np.uint8) + 255
    colour[ink] = (150, 170, 210)
    sheet.paste(Image.fromarray(colour), (left, top))
    for k in range(21):
        tone = (220, 60, 60) if k % 10 == 0 else ((225, 110, 110) if k % 5 == 0 else (240, 195, 195))
        x, y = left + k * (w - 1) / 20, top + k * (h - 1) / 20
        draw.line([x, top, x, top + h], fill=tone)
        if k % 2 == 0:
            draw.line([left, y, left + w, y], fill=tone)
    font = label_font(11)
    for k in (0, 5, 10):
        draw.text((left + k * (w - 1) / 10 - 8, top - 14), f"{k / 10:.1f}", font=font, fill=(160, 0, 0))
        draw.text((left - 26, top + k * (h - 1) / 10 - 6), f"{k / 10:.1f}", font=font, fill=(160, 0, 0))
    draw.text((x0 + 4, y0 + 2), item["translit"], font=label_font(14), fill=(0, 0, 0))


def word_path_cell(words):
    lookup = {(script, w["translit"]): w for script, items in words.items() for w in items}
    def draw_cell(sheet, x0, y0, width, height, script, item):
        ink = word_ink(script, item, width, height)
        h, w = ink.shape
        left, top = x0 + (width - w) // 2, y0 + (height - h) // 2 + 8
        draw = ImageDraw.Draw(sheet)
        draw.rectangle([x0, y0, x0 + width - 1, y0 + height - 1], outline=(190, 190, 190))
        colour = np.zeros((h, w, 3), np.uint8) + 255
        colour[ink] = (205, 205, 205)
        sheet.paste(Image.fromarray(colour), (left, top))
        entry = lookup.get((script, item["translit"]))
        for index, stroke in enumerate(entry["strokes"] if entry else []):
            tone = PALETTE[index % len(PALETTE)]
            pts = [(left + u * (w - 1), top + v * (h - 1)) for u, v in stroke]
            if len(pts) > 1:
                draw.line(pts, fill=tone, width=2)
                ax, ay = pts[-2]
                bx, by = pts[-1]
                angle = math.atan2(by - ay, bx - ax)
                for side in (2.6, -2.6):
                    draw.line([(bx, by), (bx + 10 * math.cos(angle + side), by + 10 * math.sin(angle + side))], fill=tone, width=2)
            sx, sy = pts[0]
            draw.ellipse([sx - 8, sy - 8, sx + 8, sy + 8], fill=tone)
            draw.text((sx - 4, sy - 7), str(index + 1), font=label_font(11), fill=(255, 255, 255))
        draw.text((x0 + 4, y0 + 2), f"{item['translit']} ({item['meaning']})", font=label_font(14), fill=(0, 0, 0))
    return draw_cell


def main():
    mode = sys.argv[1]
    if mode == "build":
        build()
        return
    out_dir = Path(sys.argv[2])
    out_dir.mkdir(parents=True, exist_ok=True)
    if mode == "wordsheet":
        text = (ROOT / "stroke-data.js").read_text(encoding="utf-8")
        start = text.index("window.ScriptLearningTraceWords = ") + len("window.ScriptLearningTraceWords = ")
        words = json.loads(text[start:text.index(";\n", start)])
        word_sheets(out_dir, word_path_cell(words), "word-paths")
    elif mode == "wordgrid":
        word_sheets(out_dir, word_grid_cell, "wordgrid")
    elif mode == "grid":
        for script in FONTS:
            sheets(script, 340, 4, 12, grid_cell, out_dir, "grid")
    else:
        text = (ROOT / "stroke-data.js").read_text(encoding="utf-8")
        start = text.index("{")
        data = json.loads(text[start:text.index(";\n", start)])
        for script in FONTS:
            sheets(script, 340, 4, 12, path_cell(data), out_dir, "paths")


main()
