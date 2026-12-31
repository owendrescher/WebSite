"""Recover a dot misclassified as tiny text beside a solitary whole note.

Requires matching checkpoint geometry, one whole note on that staff in the
measure, and a dotted whole that exactly fills the printed meter. No pitches
are created or changed. Ambiguous/multipart checkpoint mappings are skipped.
"""
import re
import zipfile
import xml.etree.ElementTree as ET


def recover_whole_dots(xml, checkpoint):
    root = ET.fromstring(xml)
    parts = root.findall('part')
    recovered = []
    scales = []
    eligible = False
    for part in parts:
        divisions, beats, unit = 1, 4, 4
        bars = []
        for m in part.findall('measure'):
            divisions = float(m.findtext('attributes/divisions', str(divisions)))
            beats = float(m.findtext('attributes/time/beats', str(beats)))
            unit = float(m.findtext('attributes/time/beat-type', str(unit)))
            bars.append((divisions, beats * 4 / unit))
            if abs(beats*4/unit-6) < 1e-6 and any(n.findtext('type') == 'whole' and n.find('dot') is None for n in m.findall('note')):
                eligible = True
        scales.append(bars)
    if not eligible:
        return xml, []
    with zipfile.ZipFile(checkpoint) as archive:
        sheets = sorted((n for n in archive.namelist() if re.fullmatch(r'sheet#\d+/sheet#\d+\.xml', n)), key=lambda n: int(re.search(r'\d+', n)[0]))
        systems = [system for name in sheets for system in ET.fromstring(archive.read(name)).findall('.//system')]
    total = sum(len(s.findall('stack')) for s in systems)
    if not parts or any(len(p.findall('measure')) != total for p in parts) or any([p.get('id') for p in s.findall('part')] != [str(i+1) for i in range(len(parts))] for s in systems):
        return xml, []
    offset = 0
    for system in systems:
        stacks = system.findall('stack')
        for pi, part in enumerate(system.findall('part')):
            staves = part.findall('staff')
            for si, staff in enumerate(staves):
                ys = [float(line.find('point').get('y')) for line in staff.findall('lines/line')]
                if len(ys) != 5:
                    continue
                interline = (ys[-1] - ys[0]) / 4
                for mi, stack in enumerate(stacks):
                    index = offset + mi
                    m = parts[pi].findall('measure')[index]
                    notes = [n for n in m.findall('note') if n.findtext('staff', '1') == str(si+1)]
                    if len(notes) != 1 or notes[0].findtext('type') != 'whole' or notes[0].find('dot') is not None:
                        continue
                    n = notes[0]
                    divisions, capacity = scales[pi][index]
                    if divisions <= 0 or abs(float(n.findtext('duration', '0')) / divisions - 4) > 1e-6 or abs(capacity - 6) > 1e-6:
                        continue
                    heads = [h for h in system.findall('.//head') if h.get('staff') == staff.get('id') and h.get('shape') == 'WHOLE_NOTE' and h.find('bounds') is not None and float(stack.get('left')) < float(h.find('bounds').get('x')) < float(stack.get('right'))]
                    if len(heads) != 1:
                        continue
                    b = heads[0].find('bounds')
                    right = float(b.get('x')) + float(b.get('w'))
                    center = float(b.get('y')) + float(b.get('h'))/2
                    dots = []
                    for word in system.findall('.//word'):
                        box = word.find('bounds')
                        if word.get('staff') != staff.get('id') or word.get('value') not in ('o', '0', '.', '\u00b7') or box is None:
                            continue
                        x, y, w, h = (float(box.get(k)) for k in ('x','y','w','h'))
                        if .2*interline <= w <= .5*interline and .2*interline <= h <= .5*interline and .2*interline <= x-right <= .8*interline and abs((y+h/2-center)/interline+.5) < .2:
                            dots.append(word)
                    if len(dots) != 1:
                        continue
                    n.insert(list(n).index(n.find('type'))+1, ET.Element('dot'))
                    n.find('duration').text = str(round(6*divisions))
                    recovered.append({'part': parts[pi].get('id'), 'measure': m.get('number'), 'staff': str(si+1)})
        offset += len(stacks)
    return ET.tostring(root, encoding='unicode'), recovered
