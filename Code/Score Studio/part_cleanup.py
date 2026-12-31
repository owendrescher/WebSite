"""Tidy the parts of a recognised score.

The engine sometimes gives one system parts of its own: a piano cadenza printed
on two cue-size staves comes out as two extra one-staff "Voice" parts, silent
everywhere except that system, while the piano is silent there. Such a system
is folded back into the part that owns the rest of the score. Afterwards any
part without a single pitched note is removed, so the part list only shows
instruments that play.
"""
from collections import Counter
from fractions import Fraction
from math import lcm
import xml.etree.ElementTree as ET

from rhythm_repair import _scan


def _pitched(measure, staff=None):
    return [n for n in measure.iter('note') if n.find('rest') is None and n.find('grace') is None
            and (staff is None or (n.findtext('staff') or '1') == str(staff))]


def _divisions_at(part):
    out, divisions = [], 1
    for measure in part.findall('measure'):
        for attributes in measure.findall('attributes'):
            if attributes.findtext('divisions'):
                divisions = int(attributes.findtext('divisions'))
        out.append(divisions)
    return out


def _signature(system):
    """(part id, staves of that part in the system) top to bottom."""
    seen = []
    for staff in system.staves:
        if seen and seen[-1][0] == staff.part_id:
            seen[-1] = (staff.part_id, seen[-1][1] + 1)
        else:
            seen.append((staff.part_id, 1))
    return tuple(seen)


def fold_stray_systems(xml, omr_path):
    """Returns (xml, number of bars folded)."""
    from score_layout import read_layout
    layout = read_layout(omr_path)
    systems = layout.systems
    weights = Counter()
    for system in systems:
        weights[_signature(system)] += system.measures
    if not weights:
        return xml, 0
    main = weights.most_common(1)[0][0]
    main_staves = [(pid, n) for pid, count in main for n in range(1, count + 1)]
    root = ET.fromstring(xml)
    parts = {p.get('id'): p for p in root.findall('part')}
    if any(pid not in parts for pid, _ in main):
        return xml, 0
    measures = {pid: p.findall('measure') for pid, p in parts.items()}
    total = sum(s.measures for s in systems)
    if any(len(m) != total for m in measures.values()):
        return xml, 0
    divisions = {pid: _divisions_at(p) for pid, p in parts.items()}
    folded = 0
    for system in systems:
        signature = _signature(system)
        if signature == main:
            continue
        stray = [(pid, n) for pid, count in signature for n in range(1, count + 1)]
        if len(stray) != len(main_staves) or any(pid not in parts for pid, _ in stray):
            continue
        targets = {pid for pid, _ in main}
        if targets & {pid for pid, _ in stray}:
            continue
        for index in range(system.first_measure, system.first_measure + system.measures):
            if any(_pitched(measures[pid][index]) for pid in targets):
                continue   # the main part plays here: nothing to fold
            if not any(_pitched(measures[pid][index], n) for pid, n in stray):
                continue
            for target_pid in targets:
                target = measures[target_pid][index]
                unit = lcm(divisions[target_pid][index], *[divisions[pid][index] for pid, _ in stray])
                kept, started = [], False
                for node in target:
                    started = started or node.tag in ('note', 'backup', 'forward')
                    if node.tag in ('print', 'attributes', 'direction') and not started or node.tag == 'barline':
                        kept.append(node)
                for node in list(target):
                    target.remove(node)
                for node in kept:
                    if node.tag == 'attributes':   # the engine hid these staves in the stray system
                        for hidden in [d for d in node.findall('staff-details') if d.get('print-object') == 'no']:
                            node.remove(hidden)
                    if node.tag != 'barline' or node.get('location') == 'left':
                        target.append(node)
                if unit != divisions[target_pid][index]:
                    attributes = target.find('attributes')
                    if attributes is None:
                        attributes = ET.Element('attributes')
                        target.insert(0, attributes)
                    node = attributes.find('divisions')
                    if node is None:
                        node = ET.Element('divisions')
                        attributes.insert(0, node)
                    node.text = str(unit)
                    if index + 1 < total and not any(a.findtext('divisions') for a in measures[target_pid][index + 1].findall('attributes')):
                        restore = ET.Element('attributes')
                        ET.SubElement(restore, 'divisions').text = str(divisions[target_pid][index])
                        measures[target_pid][index + 1].insert(0, restore)
                cursor = Fraction(0)
                for (source_pid, source_staff), (pid, staff) in zip(stray, main_staves):
                    if pid != target_pid:
                        continue
                    source = measures[source_pid][index]
                    voices = _scan(source, divisions[source_pid][index])
                    lanes = [units for key, units in sorted(voices.items()) if key.split('/')[0] == str(source_staff)]
                    for lane_number, units in enumerate(lanes):
                        voice = str(1 + (staff - 1) * 4 + lane_number)
                        for onset, duration, nodes in units:
                            if onset != cursor:
                                gap = ET.SubElement(target, 'backup' if onset < cursor else 'forward')
                                ET.SubElement(gap, 'duration').text = str(int(abs(onset - cursor) * unit))
                            for node in nodes:
                                copy = ET.fromstring(ET.tostring(node))
                                copy.find('duration').text = str(int(duration * unit))
                                (copy.find('voice') if copy.find('voice') is not None else ET.SubElement(copy, 'voice')).text = voice
                                staff_node = copy.find('staff')
                                if staff_node is None:
                                    staff_node = ET.SubElement(copy, 'staff')
                                staff_node.text = str(staff)
                                target.append(copy)
                            cursor = onset + duration
                    # Clear the stray part's bar so it can be dropped once it is empty.
                for node in kept:
                    if node.tag == 'barline' and node.get('location') != 'left':
                        target.append(node)
            for pid, _ in stray:
                source = measures[pid][index]
                for node in list(source):
                    if node.tag in ('note', 'backup', 'forward', 'direction'):
                        source.remove(node)
            folded += 1
    return (ET.tostring(root, encoding='unicode') if folded else xml), folded


def drop_empty_parts(xml):
    """Remove parts that hold no pitched note at all (never the only part). Returns (xml, removed names)."""
    root = ET.fromstring(xml)
    parts = root.findall('part')
    if len(parts) < 2:
        return xml, []
    empty = [p for p in parts if not any(_pitched(m) for m in p.findall('measure'))]
    if not empty or len(empty) == len(parts):
        return xml, []
    part_list = root.find('part-list')
    names = []
    for part in empty:
        root.remove(part)
        if part_list is not None:
            for score_part in part_list.findall('score-part'):
                if score_part.get('id') == part.get('id'):
                    names.append(score_part.findtext('part-name') or part.get('id'))
                    part_list.remove(score_part)
    # A part group left holding nothing would confuse other readers; drop the empty brackets.
    if part_list is not None:
        children = list(part_list)
        for i, node in enumerate(children):
            if node.tag == 'part-group' and node.get('type') == 'start':
                stop = next((j for j in range(i + 1, len(children)) if children[j].tag == 'part-group'
                             and children[j].get('number') == node.get('number') and children[j].get('type') == 'stop'), None)
                if stop is not None and not any(c.tag == 'score-part' for c in children[i + 1:stop]):
                    part_list.remove(node)
                    part_list.remove(children[stop])
    return ET.tostring(root, encoding='unicode'), names


_TYPE_BEATS = {'maxima': 32, 'long': 16, 'breve': 8, 'whole': 4, 'half': 2, 'quarter': 1, 'eighth': Fraction(1, 2),
               '16th': Fraction(1, 4), '32nd': Fraction(1, 8), '64th': Fraction(1, 16), '128th': Fraction(1, 32)}


def fix_zero_divisions(xml):
    """The engine occasionally writes <divisions>0</divisions> for a bar it could not
    time, with notes of zero length. Use the part's previous divisions and give each
    such note the length its printed type (and dots) says. Returns (xml, bars fixed)."""
    if '<divisions>0</divisions>' not in xml:
        return xml, 0
    root = ET.fromstring(xml)
    fixed = 0
    for part in root.findall('part'):
        divisions = 1
        for measure in part.findall('measure'):
            broken = False
            for node in measure.iter('divisions'):
                value = int(node.text or 0)
                if value > 0:
                    divisions = value
                else:
                    node.text, broken = str(divisions), True
            if not broken:
                continue
            fixed += 1
            cursor = 0
            for node in list(measure):
                if node.tag == 'note':
                    if node.find('grace') is not None:
                        continue
                    beats = _TYPE_BEATS.get(node.findtext('type') or '', 1)
                    beats *= 2 - Fraction(1, 2 ** len(node.findall('dot')))
                    ratio = node.find('time-modification')
                    if ratio is not None:
                        beats *= Fraction(int(ratio.findtext('normal-notes') or 1), int(ratio.findtext('actual-notes') or 1))
                    length = node.find('duration')
                    if length is None:
                        length = ET.Element('duration')
                        node.insert(len([c for c in node if c.tag in ('cue', 'chord', 'pitch', 'unpitched', 'rest')]), length)
                    length.text = str(max(1, round(beats * divisions)))
                    if node.find('chord') is None:
                        cursor += int(length.text)
                elif node.tag == 'backup':
                    # Voices restart at the bar's beginning, as the engine writes them.
                    if cursor > 0:
                        node.find('duration').text = str(cursor)
                        cursor = 0
                    else:
                        measure.remove(node)
                elif node.tag == 'forward' and int(node.findtext('duration') or 0) <= 0:
                    measure.remove(node)
    return ET.tostring(root, encoding='unicode'), fixed
