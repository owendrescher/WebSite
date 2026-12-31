import sys
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from meter_recovery import correct_meter  # noqa: E402
from part_cleanup import fix_zero_divisions  # noqa: E402


def score(beats, beat_type, bars, per_bar=2, implicit_first=True):
    measures = []
    for i in range(bars):
        attrs = (f'<attributes><divisions>2</divisions><time><beats>{beats}</beats><beat-type>{beat_type}</beat-type></time></attributes>'
                 if i == 0 else '')
        notes = ''.join('<note><pitch><step>C</step><octave>5</octave></pitch><duration>2</duration><voice>1</voice><type>quarter</type></note>'
                        for _ in range(per_bar))
        implicit = ' implicit="yes"' if i == 0 and implicit_first else ''
        measures.append(f'<measure number="{i + 1}"{implicit}>{attrs}{notes}</measure>')
    return ('<score-partwise><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>'
            f'<part id="P1">{"".join(measures)}</part></score-partwise>')


class MeterCorrectionTest(unittest.TestCase):
    def test_misread_meter_follows_the_bars_and_printed_form(self):
        xml, changes = correct_meter(score(3, 4, 12), {'beats': 1, 'beat_type': 2})
        self.assertEqual(changes, [(1, '3/4', '1/2')])
        root = ET.fromstring(xml)
        self.assertEqual(root.findtext('.//time/beats'), '1')
        self.assertEqual(root.findtext('.//time/beat-type'), '2')
        self.assertIsNone(root.find('.//measure').get('implicit'))

    def test_without_hint_keeps_the_beat_unit(self):
        _, changes = correct_meter(score(3, 4, 12))
        self.assertEqual(changes, [(1, '3/4', '2/4')])

    def test_matching_meter_is_left_alone(self):
        xml = score(2, 4, 12)
        self.assertEqual(correct_meter(xml), (xml, []))

    def test_short_scores_are_left_alone(self):
        self.assertEqual(correct_meter(score(3, 4, 5))[1], [])

    def test_zero_divisions_take_lengths_from_note_types(self):
        xml = score(2, 4, 3).replace('<measure number="2">',
            '<measure number="2"><attributes><divisions>0</divisions></attributes>', 1)
        xml = xml.replace('<measure number="2"><attributes><divisions>0</divisions></attributes><note><pitch><step>C</step><octave>5</octave></pitch><duration>2</duration>',
                          '<measure number="2"><attributes><divisions>0</divisions></attributes><note><pitch><step>C</step><octave>5</octave></pitch><duration>0</duration>', 1)
        fixed, count = fix_zero_divisions(xml)
        self.assertEqual(count, 1)
        bar = ET.fromstring(fixed).findall('.//measure')[1]
        self.assertEqual(bar.findtext('attributes/divisions'), '2')
        self.assertEqual([n.findtext('duration') for n in bar.findall('note')], ['2', '2'])


if __name__ == '__main__':
    unittest.main()
