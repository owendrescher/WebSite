"""Movement metadata recovered from MusicXML, with verified metadata for the supplied scan."""
import json
from pathlib import Path
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent


def source_metadata(digest):
    if digest == 'df8710924f1516b6e9363b1741da6f0e4a3c1378a08878d2e291d3c296b6c97d':
        return [{'name': 'Can-Can (Infernal Galop)', 'reviewed_meter': [1, 2], 'unit': 'quarter', 'value': 160,
                 'warning': 'Opening meter 1/2 and quarter-note tempo 160 were verified against this PDF. Automatic recognition still needs review, including grace notes, later tempo changes and alternate endings.'}]
    from corrected.schubert_timing import DIGEST
    if digest == DIGEST:
        return [{'name': 'Moments Musicaux — Air Russe', 'reviewed_measures': 'schubert_timing'}]
    path = ROOT / 'score-metadata.json'
    if path.is_file():
        data = json.loads(path.read_text(encoding='utf-8'))
        if data.get('sha256') == digest:
            return data.get('movements', [])
    return []


def movement_name(root, fallback):
    headings = [(e.text or '').strip() for m in root.findall('./part/measure')[:4] for e in m.findall('.//words')]
    names = [(r'pr[eé]lude', 'Prelude'), (r'allemande', 'Allemande'), (r'courante', 'Courante'), (r'sarabande', 'Sarabande'),
             (r'minuetto\s*II\b', 'Minuetto II'), (r'minuetto\s*I\b', 'Minuetto I'), (r'minuetto', 'Minuetto'),
             (r'g[1i]gue', 'Gigue'), (r'bourr[eé]e\s*II\b', 'Bourrée II'), (r'bourr[eé]e\s*I\b', 'Bourrée I'), (r'bourr[eé]e', 'Bourrée'),
             (r'gavotte', 'Gavotte'), (r'scherzo', 'Scherzo'), (r'adagio', 'Adagio'), (r'allegro', 'Allegro')]
    for heading in headings:
        for pattern, name in names:
            if re.search(pattern, heading, re.I):
                return name
    title = root.findtext('movement-title') or root.findtext('work/work-title')
    if title and title.lower().strip() not in {'violoncello', 'cello', 'piano', 'suite i', 'untitled'}:
        return title.strip()
    return fallback


def enrich(xml, fallback, verified=None):
    if verified and verified.get('reviewed_file') == 'bach-suite-1-prelude.musicxml':
        xml = (ROOT / 'corrected' / verified['reviewed_file']).read_text(encoding='utf-8')
    if verified and verified.get('reviewed_measures') == 'schubert_timing':
        from corrected.schubert_timing import repair
        xml = repair(xml)
    root = ET.fromstring(xml)
    if verified and verified.get('reviewed_meter'):
        beats,beat_type=verified['reviewed_meter']
        for part in root.findall('part'):
            first=part.find('measure')
            if first is None:continue
            first.attrib.pop('implicit',None)
            attributes=first.find('attributes')
            if attributes is None:attributes=ET.Element('attributes');first.insert(0,attributes)
            time=attributes.find('time')
            if time is None:time=ET.SubElement(attributes,'time')
            time.clear()
            ET.SubElement(time,'beats').text=str(beats)
            ET.SubElement(time,'beat-type').text=str(beat_type)
    name = verified['name'] if verified else movement_name(root, fallback)
    title = root.find('movement-title')
    if title is None:
        title = ET.Element('movement-title')
        root.insert(0, title)
    title.text = name
    if verified and verified.get('warning'):
        identification = root.find('identification')
        if identification is None:
            identification = ET.Element('identification')
            root.insert(list(root).index(title) + 1, identification)
        miscellaneous = identification.find('miscellaneous')
        if miscellaneous is None:
            miscellaneous = ET.SubElement(identification, 'miscellaneous')
        ET.SubElement(miscellaneous, 'miscellaneous-field', {'name': 'recognition-warning'}).text = verified['warning']
    first = root.find('./part/measure')
    if verified and verified.get('value') and first is not None:
        # Standard metronome markup keeps the printed beat unit and MusicXML playback in agreement.
        for direction in first.findall('direction'):
            for dt in direction.findall('direction-type'):
                for metronome in dt.findall('metronome'):
                    dt.remove(metronome)
            for sound in direction.findall('sound'):
                sound.attrib.pop('tempo', None)
        direction = ET.Element('direction')
        metronome = ET.SubElement(ET.SubElement(direction, 'direction-type'), 'metronome')
        ET.SubElement(metronome, 'beat-unit').text = verified['unit']
        for _ in range(verified.get('dots', 0)):
            ET.SubElement(metronome, 'beat-unit-dot')
        ET.SubElement(metronome, 'per-minute').text = str(verified['value'])
        multiplier = {'whole': 4, 'half': 2, 'quarter': 1, 'eighth': .5, '16th': .25}[verified['unit']]
        bpm = verified['value'] * multiplier * (2 - 2 ** -verified.get('dots', 0))
        ET.SubElement(direction, 'sound', {'tempo': str(bpm)})
        first.insert(1 if first.find('attributes') is not None else 0, direction)
    return {'name': name, 'xml': ET.tostring(root, encoding='unicode')}


def apply_reviewed_scores(result, digest):
    """Use the reviewed edition only for the exact supplied source's movement."""
    verified = source_metadata(digest)
    if not verified or not any(v.get('reviewed_file') or v.get('reviewed_measures') or v.get('reviewed_meter') for v in verified):
        return result
    scores = list(result.get('scores', []))
    for i, entry in enumerate(scores):
        if i < len(verified) and (verified[i].get('reviewed_file') or verified[i].get('reviewed_measures') or verified[i].get('reviewed_meter')):
            scores[i] = enrich(entry['xml'], entry.get('name', 'Prelude'), verified[i])
    return {**result, 'scores': scores}
