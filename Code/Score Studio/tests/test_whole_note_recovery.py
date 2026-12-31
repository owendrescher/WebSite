import sys
from pathlib import Path
import tempfile
import unittest
import zipfile
import xml.etree.ElementTree as ET
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from whole_note_recovery import recover_whole_dots


class WholeNoteTests(unittest.TestCase):
    def recover(self, word='o', x=49, duration=16, beats=6, extra=''):
        xml=f'<score-partwise><part id="P1"><measure number="1"><attributes><divisions>4</divisions><time><beats>{beats}</beats><beat-type>4</beat-type></time></attributes><note><pitch><step>G</step><octave>4</octave></pitch><duration>{duration}</duration><type>whole</type></note>{extra}</measure></part></score-partwise>'
        sheet=f'<sheet><page><system><stack left="0" right="200"/><part id="1"><staff id="1"><lines>'+''.join(f'<line><point y="{y}"/></line>' for y in [0,16,32,48,64])+f'</lines></staff></part><head staff="1" shape="WHOLE_NOTE"><bounds x="13" y="-8" w="29" h="16"/></head><word staff="1" value="{word}"><bounds x="{x}" y="-11" w="6" h="6"/></word></system></page></sheet>'
        with tempfile.TemporaryDirectory() as temp:
            path=Path(temp)/'test.omr'
            with zipfile.ZipFile(path,'w') as z:z.writestr('sheet#1/sheet#1.xml',sheet)
            result,changes=recover_whole_dots(xml,path)
        return ET.fromstring(result),changes

    def test_visible_dot_restores_dotted_whole_without_changing_pitch(self):
        root,changes=self.recover()
        self.assertEqual(len(changes),1)
        self.assertEqual(root.findtext('.//duration'),'24')
        self.assertIsNotNone(root.find('.//note/dot'))
        self.assertEqual(root.findtext('.//pitch/step'),'G')

    def test_rejects_text_wrong_position_meter_and_other_notes(self):
        for kwargs in [dict(word='a'),dict(x=100),dict(beats=4),dict(duration=12),dict(extra='<note><rest/><duration>8</duration></note>')]:
            with self.subTest(kwargs=kwargs):self.assertEqual(self.recover(**kwargs)[1],[])

if __name__=='__main__':unittest.main()
