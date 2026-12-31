import sys
from pathlib import Path
import unittest
import xml.etree.ElementTree as ET
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from meter_recovery import stacked_meter,recover_meter


class MeterTests(unittest.TestCase):
    def test_engraved_one_half(self):
        chars=[dict(text=chr(0xe080+v),x=98,right=105,y=y+dy,font='Leland',size=20) for y in (131,171.5) for v,dy in ((1,0),(2,9.76))]
        self.assertEqual(stacked_meter(chars,595),{'beats':1,'beat_type':2})

    def digits(self,y):
        return [dict(text=text,x=x,right=x+6,y=baseline,font='music',size=18) for text,x,baseline in [('1',110,y),('2',116,y),('8',113,y+9)]]

    def test_two_matching_staves_recover_twelve_eight(self):
        self.assertEqual(stacked_meter(self.digits(100)+self.digits(160),600),{'beats':12,'beat_type':8})

    def test_single_stack_is_not_enough_evidence(self):
        self.assertIsNone(stacked_meter(self.digits(100),600))

    def test_fill_all_parts_without_changing_note_durations(self):
        xml='<score-partwise><part><measure><attributes><divisions>24</divisions><clef/></attributes><note><duration>12</duration></note></measure></part><part><measure/></part></score-partwise>'
        root=ET.fromstring(recover_meter(xml,{'beats':12,'beat_type':8}))
        self.assertEqual([e.text for e in root.findall('.//time/beats')],['12','12'])
        self.assertEqual(root.findtext('.//note/duration'),'12')
        self.assertIn('recovered',root.findtext('.//miscellaneous-field'))

    def test_existing_meter_and_changes_are_not_overwritten(self):
        xml='<score-partwise><part><measure><attributes><time><beats>3</beats><beat-type>4</beat-type></time></attributes></measure></part></score-partwise>'
        self.assertEqual(recover_meter(xml,{'beats':12,'beat_type':8}),xml)
