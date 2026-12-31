"""Rebuild bars the engine exported badly, straight from the noteheads it saw.

The engine sometimes finds every notehead of a bar but loses the beams or the
stems while exporting it: a cadenza of sixty small beamed eighths comes out as
twenty notes, or as nineteen half notes that overrun a 6/4 bar threefold. The
.omr checkpoint still holds the geometry: heads (pitch on the staff, shape),
the chords and stems they belong to, beams and flags on each stem,
augmentation dots, accidentals, tuplet brackets and rests. When a recognition
ran more than once (for example the small-note pass and its standard-resolution
fallback), every pass is consulted and the one that saw the most heads in that
bar is used.

A bar is rebuilt only when the export is clearly broken there:

* far fewer notes were exported than heads were seen, or
* a voice still runs well past the time signature after rhythm repair.

The rebuilt bar is kept when it fills the time signature exactly, or when it is
a cadenza (mostly cue-size notes running past the bar line), which is marked
as a free-length bar instead of an overfull one. Otherwise the export is kept
and the bar stays flagged for review. Pitches come from the head's staff
position, the clef and key in force, and accidentals earlier in the bar.
"""
from dataclasses import dataclass, field
from fractions import Fraction
from math import lcm
import re
import xml.etree.ElementTree as ET
import zipfile

from rhythm_repair import _scan

HEAD_VALUE = {'NOTEHEAD_BLACK': 1, 'NOTEHEAD_BLACK_SMALL': 1, 'NOTEHEAD_VOID': 2, 'NOTEHEAD_VOID_SMALL': 2,
              'WHOLE_NOTE': 4, 'WHOLE_NOTE_SMALL': 4, 'BREVE': 8, 'BREVE_SMALL': 8}
REST_VALUE = {'BREVE_REST': 8, 'WHOLE_REST': 4, 'HALF_REST': 2, 'QUARTER_REST': 1, 'EIGHTH_REST': Fraction(1, 2),
              'ONE_16TH_REST': Fraction(1, 4), 'ONE_32ND_REST': Fraction(1, 8), 'ONE_64TH_REST': Fraction(1, 16),
              'ONE_128TH_REST': Fraction(1, 32)}
ALTERS = {'FLAT': -1, 'SHARP': 1, 'NATURAL': 0, 'DOUBLE_FLAT': -2, 'DOUBLE_SHARP': 2}
TUPLETS = {'TUPLET_THREE': Fraction(2, 3), 'TUPLET_SIX': Fraction(2, 3)}
BEAMS = ('beam', 'small-beam', 'beam-hook')
CHORDS = ('head-chord', 'small-chord', 'rest-chord')
STEPS = 'CDEFGAB'
TYPES = {Fraction(8): 'breve', Fraction(4): 'whole', Fraction(2): 'half', Fraction(1): 'quarter',
         Fraction(1, 2): 'eighth', Fraction(1, 4): '16th', Fraction(1, 8): '32nd', Fraction(1, 16): '64th'}
SHARP_ORDER, FLAT_ORDER = 'FCGDAEB', 'BEADGCF'


@dataclass
class Event:
    x: float
    width: float
    rest: bool
    value: Fraction
    heads: list = field(default_factory=list)   # (pitch position, explicit alter or None, x)
    small: int = 0
    tuplet: bool = False
    up: object = None        # stem up (True), down (False), or no stem (None)


@dataclass
class Bar:
    page: int
    system: int
    stack: int
    left: float
    right: float
    parts: dict = field(default_factory=dict)   # part id -> [events of staff 1, staff 2, ...]
    clefs: dict = field(default_factory=dict)   # part id -> [[(x, clef) printed inside the bar] per staff]
    signature: tuple = ()                       # (part id, staves) top to bottom

    def heads(self, part):
        return [sum(len(e.heads) for e in staff) for staff in self.parts.get(part, [])]


def _box(element):
    b = element.find('bounds')
    return (float(b.get('x')), float(b.get('w'))) if b is not None else (0.0, 0.0)


def _flag_count(shape):
    digits = re.findall(r'\d', shape or '')
    return int(digits[0]) if digits else 1


def read_sheet(xml_bytes, page, first_measure):
    """Bars of one sheet: {score measure index: Bar}, and the next measure index."""
    root = ET.fromstring(xml_bytes)
    page_node = root.find('page')
    if page_node is None:
        return {}, first_measure
    by_id = {}
    for element in root.iter():
        if element.get('id') and element.tag in ('head', 'rest', 'stem', 'flag', 'augmentation-dot', 'alter', 'tuplet') + BEAMS + CHORDS:
            by_id[element.get('id')] = element
    head_side, head_stem, stem_beams, stem_flags, contains, dotted, alter_of, grace, tupleted = {}, {}, {}, {}, {}, set(), {}, set(), set()
    for relation in root.iter('relation'):
        if not len(relation):
            continue
        kind, source, target = relation[0].tag, relation.get('source'), relation.get('target')
        src, dst = by_id.get(source), by_id.get(target)
        if kind == 'head-stem':
            head_stem[source] = target
            head_side[source] = relation[0].get('head-side')
        elif kind == 'beam-stem' and src is not None and src.tag in BEAMS:
            stem_beams.setdefault(target, set()).add(source)
        elif kind == 'flag-stem' and src is not None:
            stem_flags[target] = max(stem_flags.get(target, 0), _flag_count(src.get('shape')))
        elif kind == 'containment' and src is not None and src.tag in CHORDS:
            contains.setdefault(source, []).append(target)
        elif kind == 'augmentation':
            dotted.add(target)
        elif kind == 'alter-head' and src is not None:
            alter_of[target] = ALTERS.get(src.get('shape'))
        elif kind == 'chord-grace':
            grace.add(source)
        elif kind == 'chord-tuplet' and dst is not None and dst.get('shape') in TUPLETS:
            tupleted.add(source)
    chord_of = {member: chord for chord, members in contains.items() for member in members}
    by_staff = {}
    for element in by_id.values():
        if element.tag in ('head', 'rest') and element.get('staff'):
            by_staff.setdefault(element.get('staff'), []).append(element)
    clefs_by_staff = {}
    for clef in root.iter('clef'):
        shape = clef.get('shape') or ''
        if clef.get('staff') and shape[:1] in 'GFC' and '_CLEF' in shape:
            pitch = float(clef.get('pitch') or {'G': 2, 'F': -2, 'C': 0}[shape[0]])
            shift = 1 if '8VA' in shape else -1 if '8VB' in shape else 0
            clefs_by_staff.setdefault(clef.get('staff'), []).append((_box(clef)[0], (shape[0], int(round(3 - pitch / 2)), shift)))

    def beam_levels(stem_id):
        """Beams on a stem, counting duplicate detections of one printed beam once."""
        stem = by_id.get(stem_id)
        sx = _box(stem)[0] if stem is not None else None
        levels = []
        for beam_id in stem_beams.get(stem_id, ()):
            beam = by_id[beam_id]
            p1, p2 = beam.find('median/p1'), beam.find('median/p2')
            if p1 is None or p2 is None or sx is None:
                levels.append(None)
                continue
            x1, y1, x2, y2 = (float(p1.get('x')), float(p1.get('y')), float(p2.get('x')), float(p2.get('y')))
            y = y1 if x2 == x1 else y1 + (y2 - y1) * (sx - x1) / (x2 - x1)
            height = float(beam.get('height') or 8)
            if not any(other is not None and abs(other - y) < height * .9 for other in levels):
                levels.append(y)
        return len(levels)

    def events_for(staff_id, left, right):
        inside = [e for e in by_staff.get(staff_id, ()) if left <= _box(e)[0] + _box(e)[1] / 2 <= right]
        heads = [e for e in inside if e.tag == 'head']
        rests = [e for e in inside if e.tag == 'rest']
        groups = {}
        for head in heads:
            hid = head.get('id')
            chord = chord_of.get(hid)
            if chord in grace:
                continue
            key = chord or (('stem', head_stem[hid]) if hid in head_stem else ('head', hid))
            groups.setdefault(key, []).append(head)
        events = []
        for key, members in groups.items():
            shape = members[0].get('shape')
            stems = {head_stem.get(h.get('id')) for h in members} - {None}
            beams = max((beam_levels(s) for s in stems), default=0)
            flags = max((stem_flags.get(s, 0) for s in stems), default=0)
            value = Fraction(HEAD_VALUE.get(shape, 1)) / (2 ** (beams + flags))
            if any(h.get('id') in dotted for h in members):
                value *= Fraction(3, 2)
            tuplet = isinstance(key, str) and key in tupleted
            if tuplet:
                value *= Fraction(2, 3)
            xs = [_box(h) for h in members]
            sides = [head_side.get(h.get('id')) for h in members if head_side.get(h.get('id'))]
            up = None if not sides else sides.count('RIGHT') * 2 >= len(sides)
            events.append(Event(min(x for x, _ in xs), max(w for _, w in xs), False, value,
                                [(float(h.get('pitch', 0)), alter_of.get(h.get('id')), _box(h)[0]) for h in members],
                                sum('SMALL' in (h.get('shape') or '') for h in members), tuplet, up))
        for rest in rests:
            value = Fraction(REST_VALUE.get(rest.get('shape'), 1))
            if rest.get('id') in dotted:
                value *= Fraction(3, 2)
            x, w = _box(rest)
            events.append(Event(x, w, True, value))
        events.sort(key=lambda e: e.x)
        return events

    bars = {}
    measure = first_measure
    for system_index, system in enumerate(page_node.findall('system')):
        stacks = [s for s in system.findall('stack') if s.get('special') != 'CAUTIONARY']
        staves = [('P' + part.get('id'), [staff.get('id') for staff in part.findall('staff')]) for part in system.findall('part')]
        for stack_index, stack in enumerate(stacks):
            left, right = float(stack.get('left', 0)), float(stack.get('right', 0))
            bar = Bar(page, system_index, stack_index, left, right, signature=tuple((pid, len(ids)) for pid, ids in staves))
            for part_id, staff_ids in staves:
                bar.parts[part_id] = [events_for(sid, left, right) for sid in staff_ids]
                bar.clefs[part_id] = [sorted(c for c in clefs_by_staff.get(sid, ()) if left <= c[0] <= right) for sid in staff_ids]
            bars[measure] = bar
            measure += 1
    return bars, measure


def read_bars(omr_path):
    """Every bar of a checkpoint, keyed by score measure index (cautionary stacks excluded)."""
    bars = {}
    with zipfile.ZipFile(omr_path) as archive:
        book = ET.fromstring(archive.read('book.xml'))
        names = set(archive.namelist())
        measure = 0
        for sheet in book.findall('sheet'):
            number = int(sheet.get('number'))
            name = f'sheet#{number}/sheet#{number}.xml'
            if sheet.get('invalid') == 'true' or name not in names:
                continue
            found, measure = read_sheet(archive.read(name), number, measure)
            bars.update(found)
    # A system the engine gave parts of its own (see part_cleanup.fold_stray_systems)
    # is read as the main part's staves, in order, so its bars can be rebuilt there.
    counts = {}
    for bar in bars.values():
        counts[bar.signature] = counts.get(bar.signature, 0) + 1
    if counts:
        main = max(counts, key=counts.get)
        for bar in bars.values():
            if bar.signature == main or sum(n for _, n in bar.signature) != sum(n for _, n in main):
                continue
            if {pid for pid, _ in main} & {pid for pid, _ in bar.signature}:
                continue
            staves = [s for pid, _ in bar.signature for s in bar.parts[pid]]
            clefs = [c for pid, _ in bar.signature for c in bar.clefs[pid]]
            for pid, _ in bar.signature:
                del bar.parts[pid], bar.clefs[pid]
            at = 0
            for pid, n in main:
                bar.parts[pid], bar.clefs[pid] = staves[at:at + n], clefs[at:at + n]
                at += n
    return bars


def _merge(events):
    """One voice: heads of one value printed at one x sound together as a chord."""
    merged = []
    for event in sorted(events, key=lambda e: e.x):
        last = merged[-1] if merged else None
        if (last and not last.rest and not event.rest and last.value == event.value
                and abs(event.x - last.x) < max(last.width, event.width) * .6):
            merged[-1] = Event(last.x, max(last.width, event.width), False, min(last.value, event.value),
                               last.heads + event.heads, last.small + event.small, last.tuplet or event.tuplet, last.up)
            continue
        merged.append(event)
    return merged


def _total(voice):
    return sum((e.value for e in voice), Fraction(0))


def voices_for(events, capacity):
    """The voices of one staff: a single voice when it fills the bar, else a split by
    stem direction (stemless notes and rests tried with either side, or alone) that
    fills it; a single voice when nothing fits."""
    single = [_merge(events)] if events else []
    if not events or _total(single[0]) == capacity:
        return single
    up = [e for e in events if e.up is True]
    down = [e for e in events if e.up is False]
    free = [e for e in events if e.up is None]
    for voices in ([up + free, down], [up, down + free], [up, down, free]):
        voices = [_merge(v) for v in voices if v]
        if len(voices) > 1 and all(_total(v) == capacity for v in voices):
            return voices
    return single


def _middle_line(clef):
    """Diatonic index (octave * 7 + step) of the middle staff line."""
    sign, line, shift = clef
    anchor = {'G': 4 * 7 + 4, 'F': 3 * 7 + 3, 'C': 4 * 7 + 0}.get(sign, 4 * 7 + 4)
    return anchor + 2 * (3 - line) + 7 * shift


def _key_alters(fifths):
    alters = {}
    for step in (SHARP_ORDER[:fifths] if fifths > 0 else FLAT_ORDER[:-fifths]):
        alters[step] = 1 if fifths > 0 else -1
    return alters


def _type(value):
    for dots, factor in ((0, Fraction(1)), (1, Fraction(3, 2)), (2, Fraction(7, 4))):
        base = value / factor
        if base in TYPES:
            return TYPES[base], dots, False
        if base * Fraction(3, 2) in TYPES:
            return TYPES[base * Fraction(3, 2)], dots, True
    return None, 0, False


def _note_xml(event, pitch, divisions, voice, staff, chord):
    note = ET.Element('note')
    if chord:
        ET.SubElement(note, 'chord')
    if pitch is None:
        ET.SubElement(note, 'rest')
    else:
        step, alter, octave = pitch
        p = ET.SubElement(note, 'pitch')
        ET.SubElement(p, 'step').text = step
        if alter:
            ET.SubElement(p, 'alter').text = str(alter)
        ET.SubElement(p, 'octave').text = str(octave)
    ET.SubElement(note, 'duration').text = str(int(event.value * divisions))
    ET.SubElement(note, 'voice').text = str(voice)
    kind, dots, tuplet = _type(event.value)
    if kind:
        ET.SubElement(note, 'type').text = kind
    for _ in range(dots):
        ET.SubElement(note, 'dot')
    if tuplet:
        mod = ET.SubElement(note, 'time-modification')
        ET.SubElement(mod, 'actual-notes').text = '3'
        ET.SubElement(mod, 'normal-notes').text = '2'
    ET.SubElement(note, 'staff').text = str(staff)
    return note


def _spell(events, clef, key, changes=()):
    """{(staff position, x): (step, alter, octave)} for every head of a staff, left to
    right, carrying accidentals through the bar; clefs printed inside the bar apply
    from their position on."""
    out, accidentals = {}, {}
    heads = sorted((h for e in events if not e.rest for h in e.heads), key=lambda h: (h[2], -h[0]))
    for position, explicit, x in heads:
        current = clef
        for at, change in changes:
            if at < x:
                current = change
        index = _middle_line(current) - round(position)
        octave, step = divmod(index, 7)
        name = STEPS[step]
        if explicit is not None:
            accidentals[index] = explicit
        out[(position, x)] = (name, accidentals.get(index, key.get(name, 0)), octave)
    return out


def _state_at(part):
    """Per measure: (divisions, capacity, clef per staff, fifths) in force at its start."""
    state = {'divisions': 1, 'beats': 4, 'unit': 4, 'fifths': 0, 'clefs': {}}

    def apply(attributes):
        if attributes.findtext('divisions'):
            state['divisions'] = int(attributes.findtext('divisions'))
        time = attributes.find('time')
        if time is not None and time.findtext('beats'):
            try:
                state['beats'] = sum(int(b) for b in time.findtext('beats').split('+'))
                state['unit'] = int(time.findtext('beat-type'))
            except (TypeError, ValueError):
                pass
        if attributes.findtext('key/fifths'):
            state['fifths'] = int(attributes.findtext('key/fifths'))
        for clef in attributes.findall('clef'):
            state['clefs'][clef.get('number', '1')] = (clef.findtext('sign') or 'G', int(clef.findtext('line') or 2),
                                                       int(clef.findtext('clef-octave-change') or 0))

    states = []
    for measure in part.findall('measure'):
        later = []
        started = False
        for node in measure:
            started = started or node.tag in ('note', 'backup', 'forward')
            if node.tag == 'attributes':
                (later.append(node) if started else apply(node))
        states.append((state['divisions'], Fraction(state['beats'] * 4, state['unit']), dict(state['clefs']), state['fifths']))
        for node in later:
            apply(node)
    return states


def _exported(measure, divisions):
    """Pitched notes per staff, and the longest voice, of an exported measure."""
    counts = {}
    for note in measure.iter('note'):
        if note.find('rest') is None and note.find('grace') is None:
            staff = int(note.findtext('staff') or 1)
            counts[staff] = counts.get(staff, 0) + 1
    voices = _scan(measure, divisions)
    longest = max((max(u[0] + u[1] for u in units) for units in voices.values() if units), default=Fraction(0))
    return counts, longest


def _pick(bars_by_pass, index, part_id):
    """The pass whose bar holds the most heads for this part, aligned with the final pass."""
    base = bars_by_pass[0].get(index)
    if base is None or part_id not in base.parts:
        return None
    best = base
    for bars in bars_by_pass[1:]:
        other = next((b for b in bars.values() if (b.page, b.system, b.stack) == (base.page, base.system, base.stack)), None)
        if (other and part_id in other.parts and len(other.parts[part_id]) == len(base.parts[part_id])
                and abs(other.left - base.left) < 40 and abs(other.right - base.right) < 40
                and sum(other.heads(part_id)) > sum(best.heads(part_id))):
            best = other
    return best


def _restore_divisions(next_measure, divisions):
    if next_measure is None or any(a.findtext('divisions') for a in next_measure.findall('attributes')):
        return
    attributes = next_measure.find('attributes')
    if attributes is None:
        attributes = ET.Element('attributes')
        next_measure.insert(0, attributes)
    node = ET.Element('divisions')
    node.text = str(divisions)
    attributes.insert(0, node)


def rebuild(xml, omr_paths):
    """Rebuild broken bars. omr_paths: the checkpoint of the exported pass first, then any other passes.
    Returns (xml, stats, free bars as [(part id, measure index)])."""
    stats = {'bars_rebuilt': 0, 'cadenzas': 0, 'notes_recovered': 0}
    try:
        bars_by_pass = [read_bars(path) for path in omr_paths]
    except (OSError, KeyError, zipfile.BadZipFile, ET.ParseError):
        return xml, stats, []
    if not bars_by_pass or not bars_by_pass[0]:
        return xml, stats, []
    root = ET.fromstring(xml)
    free = []
    for part in root.findall('part'):
        measures = part.findall('measure')
        if len(measures) != len(bars_by_pass[0]):
            continue   # the export and the page geometry disagree on the bar count; do not guess
        states = _state_at(part)
        for index, measure in enumerate(measures):
            divisions, capacity, clefs, fifths = states[index]
            if measure.get('implicit') == 'yes':
                continue
            bar = _pick(bars_by_pass, index, part.get('id'))
            if bar is None:
                continue
            part_id = part.get('id')
            staves = bar.parts[part_id]
            seen = bar.heads(part.get('id'))
            counts, longest = _exported(measure, divisions)
            exported = sum(counts.values())
            missing = sum(seen) >= 6 and exported < .6 * sum(seen)
            overfull = longest > capacity * Fraction(5, 4)
            if not (missing or overfull):
                continue
            layouts = [voices_for(staff, capacity) for staff in staves]
            filled = [_total(v) for voices in layouts for v in voices]
            if not filled:
                continue
            small = sum(e.small for staff in staves for e in staff)
            fits = all(t == capacity for t in filled)
            cadenza = max(filled) > capacity and small * 2 >= sum(seen)
            if not (fits or cadenza):
                continue
            # An overfull bar whose rebuild has fewer heads than the export lost real notes
            # (e.g. a courtesy clef read as a chord pushed a chord out): leave it marked for review.
            rebuilt_heads = sum(len(e.heads) for voices in layouts for v in voices for e in v if not e.rest)
            if overfull and not missing and rebuilt_heads < exported:
                continue
            # Rewrite the bar: opening attributes and directions stay, the notes are replaced.
            unit = lcm(divisions, *[e.value.denominator for voices in layouts for v in voices for e in v])
            kept, opening, later, started = [], [], [], False
            for n in measure:
                started = started or n.tag in ('note', 'backup', 'forward')
                if n.tag in ('print', 'attributes') and not started or (n.tag == 'barline' and n.get('location') == 'left'):
                    kept.append(n)
                elif n.tag == 'direction' and not started:
                    opening.append(n)
                elif n.tag == 'attributes':
                    later.append(n)   # mid-bar changes keep their effect on the bars that follow
            ending = [n for n in measure if n.tag == 'barline' and n.get('location') != 'left']
            for n in list(measure):
                measure.remove(n)
            for n in kept:
                measure.append(n)
            if unit != divisions:
                attributes = measure.find('attributes')
                if attributes is None:
                    attributes = ET.Element('attributes')
                    measure.insert(0, attributes)
                node = attributes.find('divisions')
                if node is None:
                    node = ET.Element('divisions')
                    attributes.insert(0, node)
                node.text = str(unit)
                _restore_divisions(measures[index + 1] if index + 1 < len(measures) else None, divisions)
            for n in opening:
                measure.append(n)
            key = _key_alters(fifths)
            written = 0
            for staff_number, (events, voices) in enumerate(zip(staves, layouts), 1):
                clef = clefs.get(str(staff_number), ('G', 2, 0) if staff_number == 1 else ('F', 4, 0))
                changes = [c for c in bar.clefs.get(part_id, [[]] * len(staves))[staff_number - 1] if c[1] != clef]
                spelled = _spell(events, clef, key, changes)
                for offset, voice_events in enumerate(voices):
                    if written:
                        backup = ET.SubElement(measure, 'backup')
                        ET.SubElement(backup, 'duration').text = str(int(written * unit))
                    voice = 1 + (staff_number - 1) * 4 + offset
                    pending = list(changes) if offset == 0 else []
                    for event in voice_events:
                        while pending and pending[0][0] < event.x:
                            sign, line, shift = pending.pop(0)[1]
                            attributes = ET.SubElement(measure, 'attributes')
                            node = ET.SubElement(attributes, 'clef', {'number': str(staff_number)})
                            ET.SubElement(node, 'sign').text = sign
                            ET.SubElement(node, 'line').text = str(line)
                            if shift:
                                ET.SubElement(node, 'clef-octave-change').text = str(shift)
                        if event.rest:
                            measure.append(_note_xml(event, None, unit, voice, staff_number, False))
                            continue
                        for i, head in enumerate(sorted(event.heads, key=lambda h: -h[0])):
                            measure.append(_note_xml(event, spelled[(head[0], head[2])], unit, voice, staff_number, i > 0))
                    written = _total(voice_events)
            for n in later + ending:
                measure.append(n)
            stats['bars_rebuilt'] += 1
            stats['notes_recovered'] += max(0, sum(seen) - exported)
            if not fits:
                stats['cadenzas'] += 1
                free.append((part.get('id'), index))
    if free:
        identification = root.find('identification')
        if identification is None:
            identification = ET.Element('identification')
            heading = [i for i, node in enumerate(root) if node.tag in ('work', 'movement-number', 'movement-title')]
            root.insert(heading[-1] + 1 if heading else 0, identification)
        misc = identification.find('miscellaneous')
        if misc is None:
            misc = ET.SubElement(identification, 'miscellaneous')
        for part_id, index in free:
            ET.SubElement(misc, 'miscellaneous-field', {'name': f'score-studio-length:{part_id}:{index}'}).text = 'free'
    return ET.tostring(root, encoding='unicode'), stats, free


if __name__ == '__main__':
    import json
    import sys
    source, *omrs = sys.argv[1:]
    text = json.load(open(source, encoding='utf-8'))['scores'][0]['xml'] if source.endswith('.json') else open(source, encoding='utf-8').read()
    out, stats, free = rebuild(text, omrs)
    print(json.dumps({'stats': stats, 'free': free}))
