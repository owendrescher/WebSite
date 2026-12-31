import io
import sys
from pathlib import Path
import unittest
import xml.etree.ElementTree as ET
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from orchestra_recovery import compact_stream


class RecoveryTests(unittest.TestCase):
    def test_nonoverlapping_fragments_keep_notes_attributes_and_voice_identity(self):
        def part(identity, active):
            rows = []
            for i in range(1,4):
                content = '<pitch><step>C</step><octave>4</octave></pitch>' if i in active else '<rest measure="yes"/>'
                attr = '<attributes><divisions>8</divisions><time><beats>3</beats><beat-type>4</beat-type></time></attributes>' if i == 1 else ''
                rows.append(f'<measure number="{i}">{attr}<note>{content}<duration>4</duration><voice>1</voice></note></measure>')
            return f'<part id="{identity}">'+''.join(rows)+'</part>'
        source = '<score-partwise><part-list/>'+part('P1',[1])+part('P2',[3])+part('P3',[1,2])+'</score-partwise>'
        xml, stats = compact_stream(io.BytesIO(source.encode()))
        root = ET.fromstring(xml)
        self.assertEqual(stats['tracks'],2)
        self.assertEqual(stats['notes'],4)
        self.assertEqual(stats['source_parts'],3)
        self.assertTrue(all('mixed instruments' in e.text for e in root.findall('./part-list/score-part/part-name')))
        recovered = []
        for part in root.findall('part'):
            divisions, beats = None, None
            for measure in part.findall('measure'):
                divisions = measure.findtext('attributes/divisions') or divisions
                beats = measure.findtext('attributes/time/beats') or beats
                for n in measure.findall('note'):
                    if n.find('pitch') is not None:
                        recovered.append((n.findtext('voice'),measure.get('number'),n.findtext('duration')))
                        self.assertEqual(divisions,'8')
                        self.assertEqual(beats,'3')
        self.assertEqual(sorted(recovered),[('P1:1','1','4'),('P2:1','3','4'),('P3:1','1','4'),('P3:1','2','4')])

    def test_unknown_measure_numbers_fail_instead_of_dropping_notes(self):
        source = '<score-partwise><part><measure><note><pitch><step>C</step></pitch></note></measure></part></score-partwise>'
        with self.assertRaisesRegex(ValueError,'missing measure'):
            compact_stream(io.BytesIO(source.encode()))


if __name__ == '__main__':
    unittest.main()
