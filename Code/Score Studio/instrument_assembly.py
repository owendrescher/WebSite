"""Rebuild an engine export into one part per printed instrument.

Audiveris names parts after whatever text it read beside each system and
often starts new parts page by page, so a long orchestral score arrives as
hundreds of fragments. Here every staff on every page is placed using the
page itself (score_layout): printed labels, clefs, bracket groups and staff
order are aligned against the fullest system, each slot is named from the
labels voted across all pages, and the music of each staff is copied into
its instrument's part at its own bars. Bars where an instrument is not
printed become full-bar rests. Nothing is guessed silently: every
instrument carries how it was identified, and staves that could not be
placed are kept in review parts.
"""
import copy
from collections import Counter, defaultdict
from dataclasses import dataclass, field
import xml.etree.ElementTree as ET
import zipfile

import instruments as I
from score_layout import read_layout, merge_split_systems
from orchestra_recovery import trim_repeated_attributes

# Instruments an unlabeled staff is most likely to be, before rarer ones in the same range.
CORE = {'flute', 'oboe', 'clarinet', 'bassoon', 'horn', 'trumpet', 'trombone', 'tuba', 'timpani',
        'violin', 'viola', 'cello', 'double-bass'}
ROMAN = {1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V', 6: 'VI'}
PITCH_NAMES = {0: 'C', 1: 'D♭', 2: 'D', 3: 'E♭', 4: 'E', 5: 'F', 6: 'F♯', 7: 'G', 8: 'A♭', 9: 'A', 10: 'B♭', 11: 'B'}
CLEF_XML = {'treble': ('G', '2'), 'bass': ('F', '4'), 'alto': ('C', '3'), 'tenor': ('C', '4'), 'percussion': ('percussion', '')}


@dataclass
class Reading:
    """What one printed label says."""
    text: str
    matches: list
    numbers: list
    key: object

    @property
    def name(self):
        return self.matches[0][0] if self.matches and self.matches[0][1] >= .75 else None

    @property
    def continuation(self):
        """'111.1v (B)': numbers or a key but no instrument name."""
        return not self.matches and bool(self.numbers or self.key is not None)


def read_label(text):
    return Reading(text, I.match_label(text) if text else [], I.numbering(text) if text else [], I.printed_key(text) if text else None)


@dataclass
class Slot:
    index: int
    clef: str
    group: int
    part_id: str
    key: str = None
    numbers: list = field(default_factory=list)
    pitch: object = None
    how: str = 'unknown'          # label | pages | inferred | unknown
    readings: list = field(default_factory=list)
    staves: list = field(default_factory=list)  # placed engine staves

    @property
    def family(self):
        return I.BY_KEY[self.key]['family'] if self.key else ''


def _pair_score(staff, reading, slot):
    score = 0.0
    if reading.name:
        if slot.key == reading.name:
            score += 3
            if reading.numbers and slot.numbers:
                score += 1 if reading.numbers == slot.numbers else -2.5
        elif slot.key and slot.how != 'inferred':
            # Similar labels ("Viole"/"Violini") only count when the slot is a better match.
            alt = dict(reading.matches).get(slot.key, 0)
            score += -3 + 3 * alt
        else:
            score -= .5
    elif reading.continuation and slot.numbers:
        score += 1 if reading.numbers == slot.numbers else -1
    if staff.clef and slot.clef:
        score += 1 if staff.clef == slot.clef else -.8
        if slot.key and staff.clef not in I.BY_KEY[slot.key]['clefs']:
            score -= 1.2
    if staff.part_id == slot.part_id:
        score += .5
    return score


def align(staves, readings, slots):
    """Order-preserving match of a system's staves to master slots (DP).
    Returns [(staff_index, slot_index, score)]."""
    n, m = len(staves), len(slots)
    best = [[0.0] * (m + 1) for _ in range(n + 1)]
    move = [[None] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1):
        for j in range(m + 1):
            if i == 0 and j == 0:
                continue
            options = []
            if i and j:
                s = _pair_score(staves[i - 1], readings[i - 1], slots[j - 1])
                if s > -2:
                    options.append((best[i - 1][j - 1] + 2 + s, 'pair', s))
            if i:
                options.append((best[i - 1][j], 'skip-staff', 0))
            if j:
                options.append((best[i][j - 1], 'skip-slot', 0))
            best[i][j], move[i][j], _ = max(options, key=lambda o: o[0])
            if move[i][j] == 'pair':
                move[i][j] = ('pair', options[[o[1] for o in options].index('pair')][2])
    pairs, i, j = [], n, m
    while i or j:
        step = move[i][j]
        if isinstance(step, tuple):
            pairs.append((i - 1, j - 1, step[1]))
            i, j = i - 1, j - 1
        elif step == 'skip-staff':
            i -= 1
        else:
            j -= 1
    return pairs[::-1]


def _resolve(slots):
    """Name each slot from every label placed on it; fill gaps by score order and clef."""
    for slot in slots:
        votes = Counter()
        for r in slot.readings:
            for key, score in r.matches[:2]:
                votes[key] += score if score >= .75 else 0
        numbers = Counter(tuple(r.numbers) for r in slot.readings if r.numbers and (r.name or r.continuation))
        pitches = Counter(r.key for r in slot.readings if r.key is not None)
        if votes:
            key, total = votes.most_common(1)[0]
            if total >= .75:
                slot.key = key
                first = slot.readings[0] if slot.readings else None
                slot.how = 'label' if first is not None and first.name == key else 'pages'
        named = sum(1 for r in slot.readings if r.name or r.continuation) or 1
        # Desk numbers must be what most labels on this staff say; a stray "1." on one page is noise.
        common = numbers.most_common(1)[0] if numbers else None
        slot.numbers = list(common[0]) if common and common[1] * 2 >= named else []
        slot.pitch = pitches.most_common(1)[0][0] if pitches else None
    _keep_score_order(slots)
    # A label of only numbers/key continues the instrument above it ("Corni I.II" / "III.IV (B)").
    for prev, slot in zip(slots, slots[1:]):
        if not slot.key and any(r.continuation for r in slot.readings) and slot.group == prev.group:
            slot.continues = prev
    # Gaps: the first catalogue instrument between the named neighbours whose clef fits.
    for i, slot in enumerate(slots):
        if slot.key or getattr(slot, 'continues', None):
            continue
        before = next((s.key for s in reversed(slots[:i]) if s.key), None)
        after = next((s.key for s in slots[i + 1:] if s.key), None)
        low = I.BY_KEY[before]['order'] if before else 0
        high = I.BY_KEY[after]['order'] if after else 999
        fits = [e for e in sorted(I.BY_KEY.values(), key=lambda e: (e['key'] not in CORE, e['order']))
                if low < e['order'] < high and (not slot.clef or slot.clef in e['clefs'])]
        if not fits and before and (not slot.clef or slot.clef in I.BY_KEY[before]['clefs']):
            fits = [I.BY_KEY[before]]      # a second staff of the instrument above (Violin II)
        # Inside a bracket, stay in the family the bracket's named staves belong to.
        family = {s.family for s in slots if s.key and s.group == slot.group and s.group >= 0}
        if len(family) == 1:
            fits = [e for e in fits if e['family'] in family] or fits
        if fits:
            slot.key, slot.how = fits[0]['key'], 'inferred'
    for slot in slots:
        if getattr(slot, 'continues', None):
            source = slot.continues
            while not source.key and getattr(source, 'continues', None):
                source = source.continues
            if source.key:
                slot.key, slot.how = source.key, 'inferred' if source.how == 'inferred' else 'label'
    _number_strings(slots)


def _keep_score_order(slots):
    """Instruments are printed in a fixed order. A name that breaks that order
    ("Clarinet" read below the timpani) is dropped and the staff is placed by
    order and clef instead: keep the heaviest-voted non-decreasing sequence."""
    named = [s for s in slots if s.key]
    if not named:
        return
    weight = []
    for s in named:
        w = sum(dict(r.matches).get(s.key, 0) for r in s.readings) or .5
        weight.append(w)
    best = list(weight)
    back = [-1] * len(named)
    for i in range(len(named)):
        for j in range(i):
            if I.BY_KEY[named[j].key]['order'] <= I.BY_KEY[named[i].key]['order'] and best[j] + weight[i] > best[i]:
                best[i], back[i] = best[j] + weight[i], j
    i = max(range(len(named)), key=lambda k: best[k])
    keep = set()
    while i >= 0:
        keep.add(id(named[i]))
        i = back[i]
    for s in named:
        if id(s) not in keep:
            s.key, s.how = None, 'unknown'


def _number_strings(slots):
    """Two violin staves are Violin I and II; no other string staff is renamed."""
    by_key = defaultdict(list)
    for slot in slots:
        if slot.key:
            by_key[slot.key].append(slot)
    for key, group in by_key.items():
        if len(group) == 2 and not group[0].numbers and group[1].numbers == [3, 4]:
            group[0].numbers = [1, 2]
        if len(group) > 1 and all(not s.numbers for s in group):
            for n, s in enumerate(group, 1):
                s.numbers = [n]


def slot_name(slot):
    if not slot.key:
        return f'Unidentified staff {slot.index + 1}'
    name = I.BY_KEY[slot.key]['name']
    if slot.numbers:
        name += ' ' + '.'.join(ROMAN.get(n, str(n)) for n in slot.numbers)
    if slot.key in ('clarinet', 'horn', 'trumpet', 'cornet', 'bass-clarinet') and slot.pitch is not None:
        name += ' in ' + PITCH_NAMES[slot.pitch]
    return name


def plan(omr_path):
    """Place every staff of every page; returns (layout, slots, unplaced, folded)."""
    layout = read_layout(omr_path)
    folded = merge_split_systems(layout)
    systems = layout.systems
    if not systems:
        raise ValueError('No systems in the recognized pages.')
    master = max(systems, key=lambda s: (len(s.staves), -s.page))
    slots = [Slot(i, s.clef, s.group, s.part_id) for i, s in enumerate(master.staves)]
    readings = {id(st): read_label(st.label) for system in systems for st in system.staves}
    for slot, staff in zip(slots, master.staves):
        slot.readings.append(readings[id(staff)])
    _resolve(slots)
    # Two passes: align with what the fullest system says, re-vote with every page, align again.
    for final in (False, True):
        for slot in slots:
            slot.staves = []
            if final:
                continue
        votes = defaultdict(list)
        unplaced = []
        for system in systems:
            staves = system.staves
            rs = [readings[id(s)] for s in staves]
            pairs = align(staves, rs, slots)
            placed = set()
            for i, j, score in pairs:
                slots[j].staves.append((system, staves[i], score))
                votes[j].append(rs[i])
                placed.add(i)
            unplaced += [(system, s) for k, s in enumerate(staves) if k not in placed]
        if not final:
            for j, slot in enumerate(slots):
                clefs = Counter(st.clef for _, st, _ in slot.staves if st.clef)
                if clefs:
                    slot.clef = clefs.most_common(1)[0][0]
                slot.readings = [r for r in votes[j] if r.text] or slot.readings
                slot.readings.sort(key=lambda r: r is not readings.get(id(master.staves[j])))
            for slot in slots:
                slot.key, slot.how = None, 'unknown'
            _resolve(slots)
    return layout, slots, unplaced, folded


# --------------------------------------------------------------------------- music

def _attr_state(state, attributes):
    for node in attributes:
        if node.tag == 'clef':
            state['clef', node.get('number', '1')] = node
        elif node.tag in ('divisions', 'key', 'time', 'staves', 'transpose'):
            state[node.tag] = node


def read_engine_parts(stream, wanted):
    """Single pass: keep each wanted part's measures that hold notes, with the
    attributes in force at each, plus every part's measure keys."""
    keys, kept, names, changes = {}, {}, {}, {}
    for event, element in ET.iterparse(stream, events=('end',)):
        if element.tag == 'score-part':
            names[element.get('id')] = element.findtext('part-name') or ''
        if element.tag != 'part':
            continue
        pid = element.get('id')
        state, occurrence, order, store, marks = {}, Counter(), [], {}, []
        for position, measure in enumerate(element.findall('measure')):
            number = measure.get('number', '')
            occurrence[number] += 1
            key = f'{number}:{occurrence[number]}'
            order.append(key)
            for attributes in measure.findall('attributes'):
                _attr_state(state, attributes)
            if measure.find('attributes') is not None or not marks:
                marks.append((position, dict(state)))
            snapshot = marks[-1][1]
            if pid in wanted and (measure.find('note') is not None or measure.find('direction') is not None):
                store[key] = (measure, snapshot)
        keys[pid] = order
        changes[pid] = marks
        if store:
            kept[pid] = store
        element.clear()
    return keys, kept, names, changes


def _measure_length(state):
    divisions = int(state['divisions'].text) if 'divisions' in state else 1
    time = state.get('time')
    beats, unit = 4, 4
    if time is not None and time.findtext('beats'):
        try:
            beats = sum(int(b) for b in time.findtext('beats').split('+'))
            unit = int(time.findtext('beat-type'))
        except ValueError:
            pass
    return divisions, max(1, round(divisions * beats * 4 / unit))


def _rest_measure(number, state, staves):
    measure = ET.Element('measure', {'number': number})
    divisions, length = _measure_length(state)
    for staff in range(1, staves + 1):
        if staff > 1:
            ET.SubElement(ET.SubElement(measure, 'backup'), 'duration').text = str(length)
        note = ET.SubElement(measure, 'note')
        ET.SubElement(note, 'rest', {'measure': 'yes'})
        ET.SubElement(note, 'duration').text = str(length)
        ET.SubElement(note, 'voice').text = str(1 + 4 * (staff - 1))
        if staves > 1:
            ET.SubElement(note, 'staff').text = str(staff)
    return measure


def _extract_staff(measure, source_staff, target_staff, single_source):
    """Copy of a measure holding only one source staff, renumbered."""
    if single_source:
        out = copy.deepcopy(measure)
        for p in out.findall('print'):
            out.remove(p)
        for node in out.iter():
            if node.tag == 'staff':
                node.text = str(target_staff)
        return out
    out = ET.Element('measure', dict(measure.attrib))
    cursor, last_start, items = 0, 0, []
    for node in measure:
        tag = node.tag
        if tag == 'backup':
            cursor -= int(node.findtext('duration') or 0)
        elif tag == 'forward':
            cursor += int(node.findtext('duration') or 0)
        elif tag == 'note':
            duration = int(node.findtext('duration') or 0)
            chord = node.find('chord') is not None
            start = last_start if chord else cursor
            if not chord:
                last_start = start
                if node.find('grace') is None:
                    cursor += duration
            if (node.findtext('staff') or '1') == str(source_staff):
                items.append((node.findtext('voice') or '1', start, node))
        elif tag == 'direction':
            if (node.findtext('staff') or '1') == str(source_staff):
                items.append(('', cursor, node))
        elif tag == 'attributes':
            attr = ET.SubElement(out, 'attributes')
            for child in node:
                if child.tag == 'clef':
                    if child.get('number', '1') == str(source_staff):
                        c = copy.deepcopy(child)
                        c.attrib.pop('number', None)
                        attr.append(c)
                elif child.tag != 'staves':
                    attr.append(copy.deepcopy(child))
        elif tag == 'barline':
            out.append(copy.deepcopy(node))
    voices = sorted({v for v, _, _ in items if v})
    lanes = [[(s, n) for v, s, n in items if v == voice or (not v and voice == voices[0])] for voice in voices] or [[(s, n) for _, s, n in items]]
    for index, lane in enumerate(lanes):
        pos = 0
        for start, node in lane:
            if start > pos:
                ET.SubElement(ET.SubElement(out, 'forward'), 'duration').text = str(start - pos)
                pos = start
            elif start < pos and node.tag == 'direction':
                c = copy.deepcopy(node)
                ET.SubElement(c, 'offset').text = str(start - pos)
                out.append(c)
                continue
            c = copy.deepcopy(node)
            for s in c.findall('staff'):
                s.text = str(target_staff)
            out.append(c)
            if c.tag == 'note' and c.find('chord') is None and c.find('grace') is None:
                pos += int(c.findtext('duration') or 0)
        if index < len(lanes) - 1 and pos:
            ET.SubElement(ET.SubElement(out, 'backup'), 'duration').text = str(pos)
    return out


def _fix_measure_rests(bar, state):
    """A whole-bar rest lasts exactly one bar, whatever duration the engine wrote."""
    if not state:
        return
    length = _measure_length(state)[1]
    voices = Counter(n.findtext('voice') or '1' for n in bar.findall('note') if n.find('chord') is None and n.find('grace') is None)
    for note in bar.findall('note'):
        rest = note.find('rest')
        if rest is not None and rest.get('measure') == 'yes' and voices[note.findtext('voice') or '1'] == 1:
            duration = note.find('duration')
            if duration is not None:
                duration.text = str(length)


def _heading_attributes(state, staves, clef, transpose):
    attributes = ET.Element('attributes')
    for tag in ('divisions', 'key', 'time'):
        if tag in state:
            attributes.append(copy.deepcopy(state[tag]))
    if staves > 1:
        ET.SubElement(attributes, 'staves').text = str(staves)
    for n, c in enumerate(clef, 1):
        node = copy.deepcopy(c) if c is not None else None
        if node is None:
            node = ET.Element('clef')
        if staves > 1:
            node.set('number', str(n))
        else:
            node.attrib.pop('number', None)
        attributes.append(node)
    if transpose:
        t = ET.SubElement(attributes, 'transpose')
        octaves, rest = divmod(abs(transpose), 12)
        diatonic = round(rest * 7 / 12)
        sign = -1 if transpose < 0 else 1
        ET.SubElement(t, 'diatonic').text = str(sign * (diatonic + 7 * octaves))
        ET.SubElement(t, 'chromatic').text = str(sign * rest)
        if octaves:
            ET.SubElement(t, 'octave-change').text = str(sign * octaves)
    return attributes


def assemble(mxl_path, omr_path):
    layout, slots, unplaced, folded = plan(omr_path)
    # Instruments: a run of slots sharing one engine part and a brace is one keyboard/harp.
    instruments = []
    for slot in slots:
        prev = instruments[-1] if instruments else None
        if prev and prev['slots'][-1].part_id == slot.part_id and slot.key == prev['slots'][0].key and slot.key in ('piano', 'harp', 'celesta'):
            prev['slots'].append(slot)
        else:
            instruments.append({'slots': [slot]})
    wanted = {st.part_id for slot in slots for _, st, _ in slot.staves} | {st.part_id for _, st in unplaced}
    with zipfile.ZipFile(mxl_path) as archive:
        container = ET.fromstring(archive.read('META-INF/container.xml'))
        member = next(e.get('full-path') for e in container.iter() if e.tag.split('}')[-1] == 'rootfile')
        with archive.open(member) as stream:
            keys, kept, names, changes = read_engine_parts(stream, wanted)
        with archive.open(member) as stream:
            head = stream.read(4096).decode('utf-8', 'replace')
    skeleton = max(keys.values(), key=len)
    total = sum(s.measures for s in layout.systems) + len(folded)
    if len(skeleton) != total:
        raise ValueError(f'Export has {len(skeleton)} bars but the pages hold {total}; cannot place staves safely.')
    index = {pid: {k: i for i, k in enumerate(order)} for pid, order in keys.items()}
    # Printed bars, in order; folded engine bars point at the bar they belong to.
    printed = [i for i in range(total) if i not in folded]
    position = {engine: n for n, engine in enumerate(printed)}
    numbers = [str(n + 1) for n in range(len(printed))]
    source_notes = 0
    for pid, store in kept.items():
        for measure, _ in store.values():
            source_notes += sum(1 for n in measure.findall('note') if n.find('rest') is None)

    def fetch(staff, engine_bar):
        """(measure, attribute state) of one staff at an engine bar index, or (None, state)."""
        order = keys.get(staff.part_id, [])
        key = None
        store = kept.get(staff.part_id, {})
        # engine bar index -> this part's key: same position in its own list when lengths agree
        if len(order) == total:
            key = order[engine_bar]
        else:
            target = skeleton[engine_bar]
            key = target if target in index.get(staff.part_id, {}) else None
        if key and key in store:
            return store[key]
        # An empty bar still has this part's divisions/meter in force (from its last attributes).
        position = index.get(staff.part_id, {}).get(key, engine_bar) if key else engine_bar
        marks = changes.get(staff.part_id, [])
        lo, hi = 0, len(marks)
        while lo < hi:
            mid = (lo + hi) // 2
            if marks[mid][0] <= position:
                lo = mid + 1
            else:
                hi = mid
        return None, (marks[lo - 1][1] if lo else None)

    title = 'Recognized score'
    for line in head.split('<movement-title>')[1:2]:
        title = line.split('<')[0].strip() or title
    result = ET.Element('score-partwise', {'version': '4.0'})
    ET.SubElement(result, 'movement-title').text = title
    misc = ET.SubElement(ET.SubElement(result, 'identification'), 'miscellaneous')
    part_list = ET.SubElement(result, 'part-list')
    report = []
    placed_notes = 0
    flagged = []

    def build(part_id, name, members, transpose, clefs):
        nonlocal placed_notes
        staves_n = len(members)
        definition = ET.SubElement(part_list, 'score-part', {'id': part_id})
        ET.SubElement(definition, 'part-name').text = name
        part = ET.SubElement(result, 'part', {'id': part_id})
        bars = [None] * len(printed)
        heading_state = {}
        # members: list of {engine bar -> (staff, system)} per target staff
        state = {}
        last_source = None
        for n, engine in enumerate(printed):
            pieces = []
            for t, placement in enumerate(members, 1):
                where = placement.get(engine)
                if where is None:
                    pieces.append(None)
                    continue
                staff, source_bar = where
                measure, snapshot = fetch(staff, source_bar)
                pieces.append((staff, measure, snapshot, t))
            found = [p for p in pieces if p and p[1] is not None]
            source = tuple((p[0].part_id, p[0].page, p[0].system) for p in pieces if p)
            snapshot = next((p[2] for p in found), None) or next((p[2] for p in pieces if p and p[2] is not None), None)
            if snapshot is not None:
                state = snapshot
            if not found:
                bar = _rest_measure(numbers[n], state, staves_n)
            elif staves_n == 1 and len(found) == 1:
                staff, measure, snap, t = found[0]
                single = snap.get('staves') is None or snap['staves'].text == '1'
                bar = _extract_staff(measure, staff.part_staff, 1, single)
                bar.set('number', numbers[n])
            else:
                bar = ET.Element('measure', {'number': numbers[n]})
                length = 0
                for piece in pieces:
                    if not piece or piece[1] is None:
                        continue
                    staff, measure, snap, t = piece
                    if length:
                        ET.SubElement(ET.SubElement(bar, 'backup'), 'duration').text = str(length)
                    part_bar = _extract_staff(measure, staff.part_staff, t, False)
                    for node in part_bar:
                        if node.tag == 'note' and node.find('staff') is None:
                            ET.SubElement(node, 'staff').text = str(t)
                        if node.tag == 'note' and node.find('voice') is not None:
                            node.find('voice').text = str(int(node.findtext('voice') or 1) + 4 * (t - 1))
                        bar.append(node)
                    length = _measure_length(snap)[1]
            _fix_measure_rests(bar, state)
            placed_notes += sum(1 for x in bar.findall('note') if x.find('rest') is None)
            if source != last_source or n == 0:
                clef_nodes = []
                for t, piece in enumerate(pieces, 1):
                    snap = piece[2] if piece and piece[2] is not None else state
                    c = snap.get(('clef', str(piece[0].part_staff) if piece else '1')) if snap else None
                    if c is None:
                        sign, line = CLEF_XML.get(clefs[t - 1] or 'treble', ('G', '2'))
                        c = ET.Element('clef')
                        ET.SubElement(c, 'sign').text = sign
                        if line:
                            ET.SubElement(c, 'line').text = line
                    clef_nodes.append(c)
                existing = bar.find('attributes')
                heading = _heading_attributes(state, staves_n, clef_nodes, transpose)
                if existing is not None:
                    for child in list(existing):
                        if child.tag not in ('clef', 'divisions', 'key', 'time', 'staves', 'transpose'):
                            heading.append(child)
                    bar.remove(existing)
                bar.insert(0, heading)
                last_source = source
            elif staves_n == 1:
                for attr in bar.findall('attributes'):
                    for child in attr.findall('staves'):
                        attr.remove(child)
            bars[n] = bar
        part.extend(bars)

    def placement_of(slot):
        where = {}
        for system, staff, score in slot.staves:
            first = staff.source_first if staff.source_first >= 0 else system.first_measure
            for k in range(system.measures):
                where[system.first_measure + k] = (staff, first + k)
        return where

    for number, inst in enumerate(instruments, 1):
        lead = inst['slots'][0]
        name = slot_name(lead) if lead.key not in ('piano', 'harp', 'celesta') else I.BY_KEY[lead.key]['name']
        semitones, assumed = I.transposition(lead.key, ' '.join(r.text for r in lead.readings)) if lead.key else (0, False)
        if lead.key in ('clarinet', 'horn', 'trumpet', 'cornet', 'bass-clarinet') and lead.pitch is not None:
            semitones, assumed = I.transposition(lead.key, f'({ {10: "b", 9: "a", 2: "d", 3: "es", 4: "e", 5: "f", 7: "g", 0: "c", 8: "as", 11: "h", 1: "des", 6: "fis"}[lead.pitch]})')
        members = [placement_of(s) for s in inst['slots']]
        build(f'P{number}', name, members, semitones, [s.clef for s in inst['slots']])
        pages = sorted({system.page for s in inst['slots'] for system, _, _ in s.staves})
        weak = sum(1 for s in inst['slots'] for _, _, score in s.staves if score < 1)
        row = {'part': f'P{number}', 'name': name, 'how': lead.how, 'transpose': semitones, 'transpose_assumed': assumed,
               'labels': sorted({r.text for s in inst['slots'] for r in s.readings if r.text})[:6],
               'systems': sum(len(s.staves) for s in inst['slots']), 'weak': weak, 'pages': [pages[0], pages[-1]] if pages else []}
        report.append(row)
        if lead.how in ('inferred', 'unknown') or weak or assumed:
            flagged.append(row)
    # Staves nothing matched stay visible as review parts, packed without overlap.
    tracks = []
    for system, staff in sorted(unplaced, key=lambda u: u[0].first_measure):
        track = next((t for t in tracks if t['end'] < system.first_measure), None)
        if track is None:
            track = {'end': -1, 'where': {}, 'labels': set()}
            tracks.append(track)
        first = staff.source_first if staff.source_first >= 0 else system.first_measure
        for k in range(system.measures):
            track['where'][system.first_measure + k] = (staff, first + k)
        track['end'] = system.first_measure + system.measures - 1
        if staff.label:
            track['labels'].add(staff.label)
    for n, track in enumerate(tracks, 1):
        build(f'U{n}', f'Unplaced staves {n} (review)', [track['where']], 0, [''])
        report.append({'part': f'U{n}', 'name': f'Unplaced staves {n}', 'how': 'unplaced', 'labels': sorted(track['labels'])[:6]})
    trim_repeated_attributes(result)
    summary = (f'Instruments were assigned from the printed pages: {len(instruments)} instruments across '
               f'{len(layout.systems)} systems on {len(layout.pages)} pages.')
    if flagged:
        summary += ' Check against the PDF: ' + '; '.join(
            f"{r['name']} ({', '.join(x for x in ('identified by order and clef only' if r['how'] in ('inferred', 'unknown') else '', str(r['weak']) + ' systems placed by position only' if r['weak'] else '', 'transposition not printed legibly, assumed' if r['transpose_assumed'] else '') if x)})"
            for r in flagged[:12]) + ('…' if len(flagged) > 12 else '') + '.'
    if tracks:
        summary += f' {sum(1 for _ in unplaced)} staves could not be matched to an instrument and are kept in {len(tracks)} review parts.'
    if folded:
        summary += f' {len(folded)} bars the engine read as a separate system were rejoined with the system above them.'
    if layout.excluded:
        summary += f' Pages not recognized: {", ".join(map(str, layout.excluded[:20]))}.'
    ET.SubElement(misc, 'miscellaneous-field', {'name': 'recognition-warning'}).text = summary
    ET.SubElement(misc, 'miscellaneous-field', {'name': 'instrument-report'}).text = __import__('json').dumps(report)
    stats = {'instruments': len(instruments), 'review_parts': len(tracks), 'notes_in_placed_staves': placed_notes,
             'source_notes': source_notes, 'measures': len(printed), 'folded_bars': len(folded), 'flagged': len(flagged)}
    return ET.tostring(result, encoding='unicode'), stats, report


if __name__ == '__main__':
    import json
    import sys
    xml, stats, report = assemble(sys.argv[1], sys.argv[2])
    if len(sys.argv) > 3:
        open(sys.argv[3], 'w', encoding='utf-8').write(xml)
    print(json.dumps(stats))
    for row in report:
        print(json.dumps(row))
