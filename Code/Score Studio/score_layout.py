"""Page geometry from an Audiveris .omr checkpoint.

For every page and system: the staves top to bottom with their position, line
count, opening clef, the printed label beside them (only words whose vertical
centre falls inside the staff's own band, so a label is never borrowed from a
missing neighbour), bracket/brace grouping, the score measures the system
covers, and the exported MusicXML part/staff that holds each staff's music.
"""
from dataclasses import dataclass, field
from pathlib import Path
import re
import xml.etree.ElementTree as ET
import zipfile

CLEFS = {'G': 'treble', 'F': 'bass', 'C': 'alto', 'PERCUSSION': 'percussion'}


@dataclass
class Staff:
    page: int
    system: int
    index: int            # 0-based, top to bottom within the system
    part_id: str          # MusicXML part id, e.g. P1060
    part_staff: int       # 1-based staff number inside that MusicXML part
    top: float
    bottom: float
    left: float
    lines: int
    clef: str = ''
    label: str = ''
    group: int = -1       # outermost bracket/brace group index within the system, -1 if none
    brace: bool = False
    source_first: int = -1  # engine measure index of this staff's first bar, when it differs from its system's


@dataclass
class System:
    page: int
    index: int
    first_measure: int    # 0-based score measure index
    measures: int
    staves: list = field(default_factory=list)
    top: float = 0
    bottom: float = 0
    stacks: list = field(default_factory=list)   # (left, right) x of each measure
    merged_from: list = field(default_factory=list)  # first_measure of engine systems folded into this one


@dataclass
class Layout:
    pages: dict = field(default_factory=dict)   # page number -> list[System]
    page_sizes: dict = field(default_factory=dict)
    excluded: list = field(default_factory=list)

    @property
    def systems(self):
        return [s for page in sorted(self.pages) for s in self.pages[page]]

    def page_of_measure(self, measure):
        for s in self.systems:
            if s.first_measure <= measure < s.first_measure + s.measures:
                return s.page
        return None


def _clef_shape(shape):
    head = (shape or '').split('_')[0]
    if shape and shape.startswith('C_CLEF'):
        return 'alto'
    return CLEFS.get(head, '')


def _staff_box(staff):
    lines = staff.find('lines')
    ys = []
    if lines is not None:
        for line in lines.findall('line'):
            points = [float(p.get('y')) for p in line.findall('point')]
            if points:
                ys.append(sum(points) / len(points))
    return (min(ys), max(ys), len(ys)) if ys else (0.0, 0.0, 0)


def parse_sheet(xml_bytes, page_number, first_measure):
    root = ET.fromstring(xml_bytes)
    page = root.find('page')
    if page is None:
        return [], first_measure, None
    picture = root.find('picture')
    size = (int(picture.get('width', 0)), int(picture.get('height', 0))) if picture is not None else None
    clefs = {}
    words = []
    for element in root.iter():
        if element.tag == 'clef' and element.get('shape') and element.get('staff'):
            box = element.find('bounds')
            x = float(box.get('x')) if box is not None else 0
            clefs.setdefault(element.get('staff'), []).append((x, _clef_shape(element.get('shape'))))
        elif element.tag == 'word' and element.get('value'):
            box = element.find('bounds')
            if box is not None:
                words.append((float(box.get('x')), float(box.get('y')), float(box.get('w')), float(box.get('h')), element.get('value')))
    systems = []
    measure = first_measure
    for system_index, system in enumerate(page.findall('system')):
        # A cautionary stack (courtesy key/time at the system end) is not a bar.
        stacks = [s for s in system.findall('stack') if s.get('special') != 'CAUTIONARY']
        result = System(page_number, system_index, measure, len(stacks))
        result.stacks = [(float(s.get('left', 0)), float(s.get('right', 0))) for s in stacks]
        measure += len(stacks)
        global_staves = {}
        for part in system.findall('part'):
            for number, staff in enumerate(part.findall('staff'), 1):
                top, bottom, count = _staff_box(staff)
                if count == 1:          # one-line staff: give it a nominal band
                    top, bottom = top - 20, bottom + 20
                entry = Staff(page_number, system_index, 0, 'P' + part.get('id'), number, top, bottom,
                              float(staff.get('left', 0)), count)
                global_staves[staff.get('id')] = entry
                result.staves.append(entry)
        result.staves.sort(key=lambda s: s.top)
        for i, s in enumerate(result.staves):
            s.index = i
        ids = {id(s): sid for sid, s in global_staves.items()}
        for s in result.staves:
            options = sorted(clefs.get(ids[id(s)], []))
            s.clef = options[0][1] if options else ''
        # Outermost groups give sections; braces mark a multi-staff instrument.
        for group in system.findall('part-group'):
            first, last = int(group.get('first-staff')), int(group.get('last-staff'))
            members = [s for sid, s in global_staves.items() if first <= int(sid) <= last]
            if group.get('number') == '1':
                for s in members:
                    s.group = first
            if group.get('symbol') == 'brace':
                for s in members:
                    s.brace = True
        if result.staves:
            result.top, result.bottom = result.staves[0].top, result.staves[-1].bottom
            spacing = sorted(b.top - a.bottom for a, b in zip(result.staves, result.staves[1:])) or [60]
            gap = max(20.0, spacing[len(spacing) // 2] * .45)
            left_edge = min(s.left for s in result.staves)
            for s in result.staves:
                inside = [w for w in words if w[0] + w[2] <= left_edge + 5 and s.top - gap <= w[1] + w[3] / 2 <= s.bottom + gap]
                s.label = ' '.join(w[4] for w in sorted(inside, key=lambda w: (round((w[1] + w[3] / 2) / 12), w[0])))
        systems.append(result)
    return systems, measure, size


def read_layout(omr_path):
    layout = Layout()
    with zipfile.ZipFile(omr_path) as archive:
        book = ET.fromstring(archive.read('book.xml'))
        measure = 0
        for sheet in book.findall('sheet'):
            number = int(sheet.get('number'))
            if sheet.get('invalid') == 'true':
                layout.excluded.append(number)
                continue
            name = f'sheet#{number}/sheet#{number}.xml'
            if name not in archive.namelist():
                layout.excluded.append(number)
                continue
            systems, measure, size = parse_sheet(archive.read(name), number, measure)
            if systems:
                layout.pages[number] = systems
                layout.page_sizes[number] = size
            else:
                layout.excluded.append(number)
    return layout


def merge_split_systems(layout):
    """Fold an engine system back into the one above it when both sit on the
    same page with the same bar count and the same barline positions: the
    engine split one printed system (e.g. winds | timpani and strings).
    Returns {engine measure index: printed measure index} for folded bars."""
    folded = {}
    for page, systems in layout.pages.items():
        kept = []
        for system in systems:
            above = kept[-1] if kept else None
            if (above and above.measures == system.measures and system.top > above.bottom and system.stacks
                    and all(abs(a[0] - b[0]) < 40 and abs(a[1] - b[1]) < 40 for a, b in zip(above.stacks, system.stacks))):
                for i in range(system.measures):
                    folded[system.first_measure + i] = above.first_measure + i
                above.merged_from.append(system.first_measure)
                for staff in system.staves:
                    staff.system = above.index
                    staff.source_first = system.first_measure
                    above.staves.append(staff)
                above.bottom = system.bottom
                continue
            kept.append(system)
        for system in kept:
            for i, staff in enumerate(system.staves):
                staff.index = i
        layout.pages[page] = kept
    return folded


def measure_pages(omr_path, merged=False):
    """Scan page of every bar, in score order; with merged=True split systems are rejoined first."""
    layout = read_layout(omr_path)
    if merged:
        merge_split_systems(layout)
    pages = []
    for system in sorted(layout.systems, key=lambda s: s.first_measure):
        pages += [system.page] * system.measures
    return pages


def describe(layout, pages=None):
    out = []
    for system in layout.systems:
        if pages and system.page not in pages:
            continue
        out.append(f'page {system.page} system {system.index + 1}: measures {system.first_measure + 1}-{system.first_measure + system.measures}')
        for s in system.staves:
            out.append(f'   {s.index + 1:2d} {s.part_id}/{s.part_staff} lines={s.lines} clef={s.clef or "?":10s} group={s.group:3d} label={s.label!r}')
    return '\n'.join(out)


if __name__ == '__main__':
    import sys
    lay = read_layout(sys.argv[1])
    merge_split_systems(lay)
    print(describe(lay, {int(p) for p in sys.argv[2:]} or None))
