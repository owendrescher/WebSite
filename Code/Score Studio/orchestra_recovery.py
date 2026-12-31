"""Pack Audiveris part fragments into explicitly labelled review tracks.

This does not guess instrument identity. Nonoverlapping fragments share a track;
measure numbers, notes, backups, and effective attributes remain intact. The raw
engine export is always retained separately.
"""
import copy
from pathlib import Path
import xml.etree.ElementTree as ET
import zipfile


def trim_repeated_attributes(root):
    """Keep inherited MusicXML attributes implicit after fragment boundaries."""
    for part in root.findall('part'):
        previous = {}
        for measure in part.findall('measure'):
            attributes = measure.find('attributes')
            if attributes is None:
                continue
            for node in list(attributes):
                value = ET.tostring(node,encoding='unicode').strip()
                if previous.get(node.tag) == value:
                    attributes.remove(node)
                else:
                    previous[node.tag] = value
            if not len(attributes):
                measure.remove(attributes)


def compact(path):
    with zipfile.ZipFile(path) as archive:
        container = ET.fromstring(archive.read('META-INF/container.xml'))
        member = next(e.get('full-path') for e in container.iter() if e.tag.split('}')[-1] == 'rootfile')
        with archive.open(member) as stream:
            return compact_stream(stream)


def compact_stream(stream):
    definitions, fragments, skeletons = {}, [], []
    root = None
    title = 'Recovered orchestral score'
    source_parts = 0
    source_notes = 0
    for event, element in ET.iterparse(stream, events=('start', 'end')):
        if root is None:
            root = element
        if event != 'end':
            continue
        if element.tag == 'movement-title' and element.text:
            title = element.text
        if element.tag == 'score-part':
            definitions[element.get('id')] = element.findtext('part-name') or element.get('id')
        if element.tag != 'part':
            continue
        source_parts += 1
        part_id = element.get('id')
        measures = element.findall('measure')
        keys = [m.get('number') for m in measures]
        if None in keys:
            raise ValueError('Cannot safely align this fragmented export: missing measure numbers.')
        occurrences = {}
        for measure in measures:
            key = measure.get('number')
            occurrences[key] = occurrences.get(key,0) + 1
            measure.set('_recovery_key', key + ':' + str(occurrences[key]))
        attributes = {e.tag: e for e in ET.fromstring('<attributes><divisions>1</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef><transpose><chromatic>0</chromatic></transpose></attributes>')}
        prepared, skeleton, active = [], [], []
        velocity = 80 / 1.27
        for index, measure in enumerate(measures):
            attr = measure.find('attributes')
            if attr is not None:
                for node in attr:
                    if node.tag in attributes:
                        attributes[node.tag] = copy.deepcopy(node)
                measure.remove(attr)
            full = ET.Element('attributes')
            for node in attributes.values():
                full.append(copy.deepcopy(node))
            measure.insert(0, full)
            # Restore expression across fragment boundaries rather than inheriting
            # whichever unrelated fragment precedes it in a review track.
            direction = ET.Element('direction')
            ET.SubElement(direction, 'sound', {'dynamics': str(velocity)})
            measure.insert(1, direction)
            for d in measure.findall('direction')[1:]:
                dyn = d.find('direction-type/dynamics')
                if dyn is not None and len(dyn):
                    velocity = {'ppp':24,'pp':36,'p':48,'mp':64,'mf':80,'f':96,'ff':112,'fff':124}.get(dyn[0].tag,80)/1.27
                sound = d.find('sound')
                if sound is not None and sound.get('dynamics'):
                    velocity = float(sound.get('dynamics'))
            notes = measure.findall('note')
            sounding = [n for n in notes if n.find('pitch') is not None or n.find('unpitched') is not None]
            source_notes += len(sounding)
            if sounding:
                active.append(index)
            for note in notes:
                voice = note.find('voice')
                if voice is None:
                    voice = ET.SubElement(note, 'voice')
                voice.text = part_id + ':' + (voice.text or '1')
            empty = ET.Element('measure', dict(measure.attrib))
            empty.append(copy.deepcopy(full))
            skeleton.append(empty)
            prepared.append(measure)
        if len(skeleton) > len(skeletons):
            skeletons = skeleton
        if active:
            fragments.append({'id': part_id, 'name': definitions.get(part_id,part_id),
                              'measures': prepared[active[0]:active[-1]+1]})
        root.remove(element)
        element.clear()
    order = {m.get('_recovery_key'): i for i,m in enumerate(skeletons)}
    for fragment in fragments:
        try:
            indices = [order[m.get('_recovery_key')] for m in fragment['measures']]
        except KeyError as exc:
            raise ValueError('Cannot safely align fragmented measure numbers.') from exc
        if indices != sorted(indices):
            raise ValueError('Fragmented measures are out of order.')
        fragment.update(start=indices[0], end=indices[-1], indices=indices)
    tracks = []
    for fragment in sorted(fragments,key=lambda f:(f['start'],f['end'],f['id'])):
        track = next((t for t in tracks if t['end'] < fragment['start']), None)
        if track is None:
            track = {'end': -1, 'fragments': []}
            tracks.append(track)
        track['fragments'].append(fragment)
        track['end'] = fragment['end']
    result = ET.Element('score-partwise', {'version':'4.0'})
    ET.SubElement(result,'movement-title').text = title
    misc = ET.SubElement(ET.SubElement(result,'identification'),'miscellaneous')
    warning = (f'The engine split the orchestra into {source_parts} fragments. Recovered into {len(tracks)} review tracks using nonoverlapping measure ranges. '
               'Tracks can contain different instruments; instrument assignments have not been reconstructed. '
               'Original fragment names appear in the notation data. Review missing measures, rhythms and pitches against the PDF. The raw engine export is retained.')
    ET.SubElement(misc,'miscellaneous-field',{'name':'recognition-warning'}).text = warning
    part_list = ET.SubElement(result,'part-list')
    for number, track in enumerate(tracks,1):
        part_id = 'R'+str(number)
        definition = ET.SubElement(part_list,'score-part',{'id':part_id})
        ET.SubElement(definition,'part-name').text = 'Review track '+str(number)+' (mixed instruments)'
        part = ET.SubElement(result,'part',{'id':part_id})
        rows = [copy.deepcopy(m) for m in skeletons]
        for fragment in track['fragments']:
            for i, measure in zip(fragment['indices'],fragment['measures']):
                rows[i] = measure
            heading = ET.Element('direction')
            ET.SubElement(ET.SubElement(heading,'direction-type'),'words').text = 'Source part '+fragment['id']+': '+fragment['name']
            rows[fragment['start']].insert(1,heading)
        part.extend(rows)
    recovered_notes = sum(1 for n in result.iter('note') if n.find('pitch') is not None or n.find('unpitched') is not None)
    for measure in result.iter('measure'):
        measure.attrib.pop('_recovery_key', None)
    if recovered_notes != source_notes:
        raise ValueError('Recovery did not preserve all recognized notes.')
    trim_repeated_attributes(result)
    return ET.tostring(result,encoding='unicode'), {'source_parts':source_parts,'tracks':len(tracks),'notes':source_notes,'measures':len(skeletons)}


if __name__ == '__main__':
    import json
    import sys
    xml, stats = compact(Path(sys.argv[1]))
    Path(sys.argv[2]).write_text(xml,encoding='utf-8')
    print(json.dumps(stats))
