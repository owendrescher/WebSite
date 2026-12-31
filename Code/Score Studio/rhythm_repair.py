"""Repair bars whose voices run past the time signature after recognition.

The engine often misses printed tuplet numerals (a "3" under a beam group),
reads the notes at their plain value and ends up with a voice longer than the
bar; it also pads voices with rests it inferred. For each overfull voice this
tries, in order, and keeps a change only when the voice then fills the bar
exactly:

1. groups of three equal, undotted notes become triplets (3 in the time of 2);
2. rests the engine added to that voice are removed.

Pitches are never changed and no note is removed. Bars that still do not add
up are left as they are, flagged by the editor for review. A whole-bar rest
always lasts exactly one bar.
"""
from collections import defaultdict
from fractions import Fraction
import xml.etree.ElementTree as ET

TYPE_ORDER = ['breve', 'whole', 'half', 'quarter', 'eighth', '16th', '32nd', '64th']
AFTER_TIME_MOD = ('stem', 'notehead', 'notehead-text', 'staff', 'beam', 'notations', 'lyric', 'play', 'listen')


def _meter(state):
    beats, unit = state.get('beats', 4), state.get('unit', 4)
    return Fraction(beats * 4, unit)


def _scan(measure, divisions):
    """Voices of a measure: voice -> list of units; a unit is [onset, duration, [note nodes]]."""
    voices = defaultdict(list)
    cursor, last = Fraction(0), None
    for node in measure:
        if node.tag == 'backup':
            cursor -= Fraction(int(node.findtext('duration') or 0), divisions)
        elif node.tag == 'forward':
            cursor += Fraction(int(node.findtext('duration') or 0), divisions)
        elif node.tag == 'note':
            if node.find('grace') is not None:
                continue
            duration = Fraction(int(node.findtext('duration') or 0), divisions)
            key = (node.findtext('staff') or '1') + '/' + (node.findtext('voice') or '1')
            if node.find('chord') is not None and last is not None:
                last[2].append(node)
                continue
            last = [cursor, duration, [node]]
            voices[key].append(last)
            cursor += duration
    return voices


def _set_duration(note, value, divisions):
    ticks = value * divisions
    if ticks.denominator != 1:
        return False
    note.find('duration').text = str(int(ticks))
    return True


def _add_triplet(note, position):
    tm = ET.Element('time-modification')
    ET.SubElement(tm, 'actual-notes').text = '3'
    ET.SubElement(tm, 'normal-notes').text = '2'
    children = list(note)
    index = next((i for i, c in enumerate(children) if c.tag in AFTER_TIME_MOD), len(children))
    note.insert(index, tm)
    if position in ('start', 'stop') and note.find('chord') is None:
        notations = note.find('notations')
        if notations is None:
            notations = ET.SubElement(note, 'notations')
        ET.SubElement(notations, 'tuplet', {'type': position, 'bracket': 'no'})


def _triplets(units, excess):
    """Choose groups of three equal plain units whose shortening removes exactly `excess`."""
    plain = []
    for onset, duration, nodes in units:
        head = nodes[0]
        rest = head.find('rest')
        plain.append(duration > 0 and head.find('time-modification') is None and not head.findall('dot')
                     and head.findtext('type') in TYPE_ORDER and (rest is None or rest.get('measure') != 'yes'))
    chosen, removed, i = [], Fraction(0), 0
    while i + 2 < len(units):
        group = units[i:i + 3]
        types = {u[2][0].findtext('type') for u in group}
        durations = {u[1] for u in group}
        if all(plain[i:i + 3]) and len(types) == 1 and len(durations) == 1 and any(u[2][0].find('rest') is None for u in group):
            gain = group[0][1]
            if removed + gain <= excess:
                chosen.append(i)
                removed += gain
                i += 3
                continue
        i += 1
    return chosen if removed == excess else None


def _rebuild(measure, voices, divisions):
    """Rewrite a measure from its voices (onsets recomputed), keeping other elements in place order."""
    keep_front = [n for n in measure if n.tag == 'print']
    others, graces, cursor = [], [], Fraction(0)
    last_onset = Fraction(0)
    for node in measure:
        if node.tag == 'backup':
            cursor -= Fraction(int(node.findtext('duration') or 0), divisions)
        elif node.tag == 'forward':
            cursor += Fraction(int(node.findtext('duration') or 0), divisions)
        elif node.tag == 'note':
            if node.find('grace') is not None:
                graces.append((cursor, node))
            elif node.find('chord') is None:
                last_onset = cursor
                cursor += Fraction(int(node.findtext('duration') or 0), divisions)
        elif node not in keep_front:
            others.append((cursor, node))
    for node in list(measure):
        measure.remove(node)
    for node in keep_front:
        measure.append(node)
    timed = [(onset, 0, node) for onset, node in others]
    lanes = []
    for key in sorted(voices):
        lane = []
        for onset, duration, nodes in voices[key]:
            lane.append((onset, nodes))
        lanes.append(lane)
    pos = Fraction(0)

    def move(to):
        nonlocal pos
        if to != pos:
            tag = 'forward' if to > pos else 'backup'
            ET.SubElement(ET.SubElement(measure, tag), 'duration').text = str(int(abs(to - pos) * divisions))
            pos = to
    # Directions, barlines and other elements first at their positions, then each voice.
    for onset, _, node in sorted(timed, key=lambda t: t[0]):
        if node.tag == 'barline' and node.get('location') == 'right':
            continue
        move(max(Fraction(0), onset))
        measure.append(node)
    grace_by_next = defaultdict(list)
    for onset, node in graces:
        grace_by_next[(node.findtext('staff') or '1') + '/' + (node.findtext('voice') or '1'), onset].append(node)
    for key, lane in zip(sorted(voices), lanes):
        for onset, nodes in lane:
            move(onset)
            for g in grace_by_next.pop((key, onset), []):
                measure.append(g)
            for n in nodes:
                measure.append(n)
            pos = onset + Fraction(int(nodes[0].findtext('duration') or 0), divisions)
    for (key, onset), nodes in grace_by_next.items():
        move(onset)
        measure.extend(nodes)
    for onset, _, node in timed:
        if node.tag == 'barline' and node.get('location') == 'right':
            measure.append(node)


def repair_measure(measure, divisions, capacity):
    """Returns (triplet groups made, rests removed) or None when nothing changed."""
    voices = _scan(measure, divisions)
    changed, groups, rests = False, 0, 0
    for key, units in voices.items():
        if not units:
            continue
        start = units[0][0]
        end = max(u[0] + u[1] for u in units)
        # A lone whole-bar rest is exactly one bar.
        if len(units) == 1 and units[0][2][0].find('rest') is not None and units[0][2][0].find('rest').get('measure') == 'yes':
            if units[0][1] != capacity and _set_duration(units[0][2][0], capacity, divisions):
                units[0][1] = capacity
                changed = True
            continue
        excess = end - capacity
        if excess <= 0:
            continue
        # Only a voice written note after note (no gaps) can be safely re-timed.
        if any(b[0] != a[0] + a[1] for a, b in zip(units, units[1:])):
            continue
        # Rests trailing the voice that exactly account for the overflow are engine padding.
        trailing, total = [], Fraction(0)
        for unit in reversed(units):
            rest = unit[2][0].find('rest')
            if rest is None or rest.get('measure') == 'yes' or total >= excess:
                break
            trailing.append(unit)
            total += unit[1]
        chosen = None if total == excess and trailing else _triplets(units, excess)
        if chosen is not None and all(((u[1] * 2 / 3) * divisions).denominator == 1 for i in chosen for u in units[i:i + 3]):
            for i in chosen:
                for k, unit in enumerate(units[i:i + 3]):
                    unit[1] = unit[1] * 2 / 3
                    for n in unit[2]:
                        _set_duration(n, unit[1], divisions)
                        _add_triplet(n, 'start' if k == 0 else 'stop' if k == 2 else '')
            groups += len(chosen)
        else:
            # Engine-inferred rests padding the voice: drop just enough of them.
            fillers = [u for u in units if u[2][0].find('rest') is not None and u[2][0].find('rest').get('measure') != 'yes']
            total, drop = Fraction(0), []
            for unit in sorted(fillers, key=lambda u: -u[0]):        # trailing rests first
                if total + unit[1] <= excess:
                    drop.append(unit)
                    total += unit[1]
            if total != excess or not drop:
                continue
            for unit in drop:
                units.remove(unit)
            rests += len(drop)
        # Re-time the voice sequentially from its first onset.
        cursor = start
        for unit in units:
            unit[0] = cursor
            cursor += unit[1]
        changed = True
    if not changed:
        return None
    _rebuild(measure, voices, divisions)
    return groups, rests


def _scale_part(part, factor):
    for node in part.iter():
        if node.tag in ('duration', 'divisions') and node.text:
            node.text = str(int(node.text) * factor)
        elif node.tag == 'offset' and node.text:
            node.text = str(int(round(float(node.text) * factor)))


def repair(xml):
    """Repair every part; returns (xml, stats)."""
    root = ET.fromstring(xml)
    stats = {'triplet_groups': 0, 'rests_removed': 0, 'bars_repaired': 0, 'still_overfull': 0, 'bars': 0}
    for part in root.findall('part'):
        if any(int(d.text or 1) % 3 for d in part.iter('divisions')):
            _scale_part(part, 3)
        divisions, state = 1, {}
        for measure in part.findall('measure'):
            for attributes in measure.findall('attributes'):
                if attributes.findtext('divisions'):
                    divisions = int(attributes.findtext('divisions'))
                time = attributes.find('time')
                if time is not None and time.findtext('beats'):
                    try:
                        state['beats'] = sum(int(b) for b in time.findtext('beats').split('+'))
                        state['unit'] = int(time.findtext('beat-type'))
                    except (TypeError, ValueError):
                        pass
            capacity = _meter(state)
            if measure.get('implicit') == 'yes':
                continue
            stats['bars'] += 1
            result = repair_measure(measure, divisions, capacity)
            if result:
                stats['bars_repaired'] += 1
                stats['triplet_groups'] += result[0]
                stats['rests_removed'] += result[1]
            voices = _scan(measure, divisions)
            if any(max(u[0] + u[1] for u in units) > capacity for units in voices.values() if units):
                stats['still_overfull'] += 1
    return ET.tostring(root, encoding='unicode'), stats


if __name__ == '__main__':
    import json
    import sys
    source = sys.argv[1]
    text = json.load(open(source, encoding='utf-8'))['scores'][0]['xml'] if source.endswith('.json') else open(source, encoding='utf-8').read()
    out, stats = repair(text)
    if len(sys.argv) > 2:
        open(sys.argv[2], 'w', encoding='utf-8').write(out)
    print(json.dumps(stats))
