"""Garbled bars rebuilt from noteheads, stray systems folded, empty parts dropped."""
import sys
import tempfile
import unittest
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import bar_rebuild  # noqa: E402
import part_cleanup  # noqa: E402

STAFF_TOP = {1: 100, 2: 300, 3: 600, 4: 800}


def staff_xml(sid, left=100, right=1000):
    top = STAFF_TOP[sid]
    lines = ''.join(f'<line><point x="{left}" y="{top + 10 * k}"/><point x="{right}" y="{top + 10 * k}"/></line>' for k in range(5))
    return f'<staff id="{sid}" left="{left}" right="{right}"><lines>{lines}</lines></staff>'


class Sheet:
    """A tiny Audiveris sheet: systems of parts/staves, and heads with stems and beams."""

    def __init__(self):
        self.inters, self.relations, self.next = [], [], 1000

    def id(self):
        self.next += 1
        return str(self.next)

    def clef(self, staff, sign='G'):
        pitch = {'G': 2, 'F': -2}[sign]
        self.inters.append(f'<clef shape="{sign}_CLEF" pitch="{pitch}" staff="{staff}" id="{self.id()}"><bounds x="110" y="0" w="30" h="40"/></clef>')

    def head(self, staff, x, pitch, shape='NOTEHEAD_BLACK', stem=None, side='RIGHT', alter=None):
        hid = self.id()
        self.inters.append(f'<head pitch="{pitch}" shape="{shape}" staff="{staff}" id="{hid}"><bounds x="{x}" y="0" w="20" h="16"/></head>')
        if stem:
            self.relations.append(f'<relation source="{hid}" target="{stem}"><head-stem head-side="{side}"/></relation>')
        if alter:
            aid = self.id()
            self.inters.append(f'<alter shape="{alter}" staff="{staff}" id="{aid}"><bounds x="{x - 15}" y="0" w="10" h="30"/></alter>')
            self.relations.append(f'<relation source="{aid}" target="{hid}"><alter-head/></relation>')
        return hid

    def stem(self, staff, x):
        sid = self.id()
        self.inters.append(f'<stem staff="{staff}" id="{sid}"><bounds x="{x + 19}" y="0" w="2" h="60"/></stem>')
        return sid

    def beam(self, stems, y=50, small=False):
        bid = self.id()
        tag = 'small-beam' if small else 'beam'
        self.inters.append(f'<{tag} height="8" id="{bid}"><bounds x="0" y="{y}" w="900" h="8"/><median><p1 x="100" y="{y}"/><p2 x="1000" y="{y}"/></median></{tag}>')
        for s in stems:
            self.relations.append(f'<relation source="{bid}" target="{s}"><beam-stem/></relation>')

    def rest(self, staff, x, shape='QUARTER_REST'):
        self.inters.append(f'<rest shape="{shape}" staff="{staff}" id="{self.id()}"><bounds x="{x}" y="0" w="20" h="40"/></rest>')

    def xml(self, systems):
        body = ''
        for parts in systems:
            body += '<system><stack id="1" left="100" right="1000"/>'
            for pid, staves in parts:
                body += f'<part id="{pid}">' + ''.join(staff_xml(s) for s in staves) + '</part>'
            body += '</system>'
        return (f'<sheet><picture width="1200" height="1000"/><page>{body}</page>'
                f'<sig><inters>{"".join(self.inters)}</inters><relations>{"".join(self.relations)}</relations></sig></sheet>')


def write_omr(folder, sheet_xml):
    path = Path(folder) / 'source.omr'
    with zipfile.ZipFile(path, 'w') as archive:
        archive.writestr('book.xml', '<book><sheet number="1"/></book>')
        archive.writestr('sheet#1/sheet#1.xml', sheet_xml)
    return path


def note(step, octave, duration, staff=1, voice=1, chord=False):
    return (f'<note>{"<chord/>" if chord else ""}<pitch><step>{step}</step><octave>{octave}</octave></pitch>'
            f'<duration>{duration}</duration><voice>{voice}</voice><staff>{staff}</staff></note>')


def score(parts, beats=2):
    names = ''.join(f'<score-part id="{pid}"><part-name>{pid}</part-name></score-part>' for pid in parts)
    body = ''
    for pid, measures in parts.items():
        body += f'<part id="{pid}">'
        for i, content in enumerate(measures):
            attrs = (f'<attributes><divisions>2</divisions><key><fifths>0</fifths></key><time><beats>{beats}</beats><beat-type>4</beat-type></time>'
                     '<staves>2</staves><clef number="1"><sign>G</sign><line>2</line></clef><clef number="2"><sign>G</sign><line>2</line></clef></attributes>') if i == 0 else ''
            body += f'<measure number="{i + 1}">{attrs}{content}</measure>'
        body += '</part>'
    return f'<score-partwise><movement-title>T</movement-title><part-list>{names}</part-list>{body}</score-partwise>'


def pitched(measure, staff=None):
    return [(n.findtext('pitch/step'), n.findtext('pitch/alter'), n.findtext('pitch/octave'), int(n.findtext('duration')), n.findtext('voice'))
            for n in measure.iter('note') if n.find('pitch') is not None and (staff is None or n.findtext('staff') == str(staff))]


class RebuildTests(unittest.TestCase):
    def test_cadenza_of_small_beamed_notes_becomes_a_free_length_bar(self):
        sheet = Sheet()
        for staff in (1, 2):
            sheet.clef(staff)
            stems = []
            for k in range(8):
                x = 200 + k * 90
                stem = sheet.stem(staff, x)
                stems.append(stem)
                sheet.head(staff, x, -k % 4, 'NOTEHEAD_BLACK_SMALL', stem, alter='FLAT' if (staff, k) == (1, 0) else None)
            sheet.beam(stems, small=True)
            sheet.beam(stems, small=True)   # the engine often detects one printed beam twice
        with tempfile.TemporaryDirectory() as folder:
            omr = write_omr(folder, sheet.xml([[('1', [1, 2])]]))
            garbled = score({'P1': [note('B', 4, 4) + note('C', 5, 4) + note('D', 5, 4)]})
            xml, stats, free = bar_rebuild.rebuild(garbled, [omr])
        self.assertEqual(free, [('P1', 0)])
        self.assertEqual(stats['cadenzas'], 1)
        root = ET.fromstring(xml)
        measure = root.find('part/measure')
        right, left = pitched(measure, 1), pitched(measure, 2)
        self.assertEqual(len(right), 8)
        self.assertEqual(len(left), 8)
        self.assertTrue(all(n[3] == 1 for n in right + left))   # eighths at 2 divisions, beam counted once
        self.assertEqual(right[0][:3], ('B', '-1', '4'))
        self.assertEqual(right[4][:3], ('B', '-1', '4'))         # the flat carries through the bar
        self.assertEqual(left[0][:3], ('B', None, '4'))
        fields = {f.get('name'): f.text for f in root.iter('miscellaneous-field')}
        self.assertEqual(fields['score-studio-length:P1:0'], 'free')

    def test_bar_that_fits_is_rebuilt_without_free_length(self):
        sheet = Sheet()
        sheet.clef(1)
        stems = [sheet.stem(1, 200 + k * 150) for k in range(4)]
        for k, stem in enumerate(stems):
            sheet.head(1, 200 + k * 150, 0, 'NOTEHEAD_BLACK', stem)
        sheet.beam(stems)
        sheet.clef(2)
        sheet.rest(2, 400, 'HALF_REST')
        with tempfile.TemporaryDirectory() as folder:
            omr = write_omr(folder, sheet.xml([[('1', [1, 2])]]))
            overfull = score({'P1': [''.join(note('B', 4, 4) for _ in range(4))]})
            xml, stats, free = bar_rebuild.rebuild(overfull, [omr])
        self.assertEqual(free, [])
        self.assertEqual(stats['bars_rebuilt'], 1)
        measure = ET.fromstring(xml).find('part/measure')
        self.assertEqual([n[3] for n in pitched(measure)], [1, 1, 1, 1])

    def test_two_voices_are_split_by_stem_direction(self):
        sheet = Sheet()
        sheet.clef(1)
        sheet.head(1, 200, 2, 'WHOLE_NOTE')                       # held note, no stem
        for k in range(4):
            x = 200 + k * 180
            sheet.head(1, x, -3, 'NOTEHEAD_BLACK', sheet.stem(1, x), side='RIGHT')
        sheet.clef(2)
        sheet.rest(2, 400, 'WHOLE_REST')
        with tempfile.TemporaryDirectory() as folder:
            omr = write_omr(folder, sheet.xml([[('1', [1, 2])]]))
            garbled = score({'P1': [''.join(note('G', 4, 8) for _ in range(5))]}, beats=4)
            xml, stats, free = bar_rebuild.rebuild(garbled, [omr])
        self.assertEqual(free, [])
        measure = ET.fromstring(xml).find('part/measure')
        voices = {}
        for step, alter, octave, duration, voice in pitched(measure, 1):
            voices.setdefault(voice, []).append(duration)
        self.assertEqual(sorted(voices.values()), [[2, 2, 2, 2], [8]])

    def test_sound_bars_are_left_alone(self):
        sheet = Sheet()
        sheet.clef(1)
        sheet.head(1, 200, 0, 'NOTEHEAD_VOID', sheet.stem(1, 200))
        sheet.clef(2)
        with tempfile.TemporaryDirectory() as folder:
            omr = write_omr(folder, sheet.xml([[('1', [1, 2])]]))
            fine = score({'P1': [note('B', 4, 4)]})
            xml, stats, free = bar_rebuild.rebuild(fine, [omr])
        self.assertEqual(stats['bars_rebuilt'], 0)
        self.assertEqual(xml, fine)


class PartCleanupTests(unittest.TestCase):
    def test_stray_system_folds_into_the_main_part_and_empty_parts_drop(self):
        sheet = Sheet()
        sheet.clef(1)
        sheet.clef(2)
        sheet.clef(3)
        sheet.clef(4)
        systems = [[('1', [1, 2])], [('1', [1, 2])], [('2', [3]), ('3', [4])]]
        rest = '<note><rest/><duration>4</duration><voice>1</voice><staff>1</staff></note>'
        xml = score({
            'P1': [note('C', 5, 4), note('D', 5, 4), rest],
            'P2': [rest, rest, note('E', 5, 2) + note('F', 5, 2)],
            'P3': [rest, rest, note('G', 4, 4)],
        })
        with tempfile.TemporaryDirectory() as folder:
            omr = write_omr(folder, sheet.xml(systems))
            folded_xml, folded = part_cleanup.fold_stray_systems(xml, omr)
        self.assertEqual(folded, 1)
        cleaned, removed = part_cleanup.drop_empty_parts(folded_xml)
        self.assertEqual(removed, ['P2', 'P3'])
        root = ET.fromstring(cleaned)
        self.assertEqual([p.get('id') for p in root.findall('part')], ['P1'])
        third = root.findall('part/measure')[2]
        self.assertEqual([n[:3] for n in pitched(third, 1)], [('E', None, '5'), ('F', None, '5')])
        self.assertEqual([n[:3] for n in pitched(third, 2)], [('G', None, '4')])
        self.assertNotEqual(pitched(third, 2)[0][4], pitched(third, 1)[0][4])

    def test_a_lone_part_is_never_dropped(self):
        xml = score({'P1': ['<note><rest/><duration>4</duration><voice>1</voice></note>']})
        self.assertEqual(part_cleanup.drop_empty_parts(xml), (xml, []))


if __name__ == '__main__':
    unittest.main()
