import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import import_jobs as jobs

class ReexamineTests(unittest.TestCase):
    def test_reexamine_keeps_original_resolution_through_old_upgrade_chain(self):
        for original_dpi in (300, 600):
            with self.subTest(dpi=original_dpi), tempfile.TemporaryDirectory() as temp, patch.object(jobs,'JOBS',Path(temp)), patch.object(jobs.subprocess,'Popen'):
                for key,dpi,parent in [('a'*64,original_dpi,None),('b'*64,450,'a'*64)]:
                    folder=jobs.job_folder(key);folder.mkdir()
                    state=dict(id=key,digest='a'*64,name='Score',extension='pdf',dpi=dpi,status='completed',updated=0)
                    if parent:state['reexamine_of']=parent
                    jobs.atomic_json(folder/'state.json',state)
                    (folder/'source.pdf').write_bytes(b'source')
                revised=jobs.reexamine('b'*64)
                self.assertEqual(revised['dpi'],original_dpi)
                self.assertFalse((jobs.job_folder(revised['id'])/'output').exists())
                self.assertIn('org.audiveris.omr.Main.sheetStepTimeOut=600',jobs.recognition_args(['engine'],revised,'output','source.pdf'))

    def test_empty_measure_warning_distinguishes_written_rests(self):
        xml = '<score-partwise><part-list><score-part id="P1"><part-name>Cello</part-name></score-part></part-list><part id="P1"><measure number="1"><note><rest measure="yes"/></note></measure><measure number="26"><forward><duration>24</duration></forward></measure></part></score-partwise>'
        warning = jobs.empty_measure_warning(xml)
        self.assertIn('Cello 2.', warning)  # numbered by position, as the studio shows bars
        self.assertNotIn('Cello 1', warning)
        self.assertEqual(jobs.empty_measure_warning('<score-partwise><part><measure><note><rest/></note></measure></part></score-partwise>'), '')

    def test_measure_crashes_are_not_silent_success(self):
        state = {}
        line = 'WARN [source#2] StackRhythm 227 | StackRhythm error processing MeasureStack#3 java.lang.IllegalStateException: Attempt to setVoice() on SmallChordInter#10597'
        jobs.parse_progress(line, state)
        jobs.parse_progress(line, state)
        self.assertEqual(state['rhythm_errors'], [{'page': 2, 'stack': 3, 'small_chord': True}])
        self.assertIn('missing', state['export_warning'])
        args = jobs.recognition_args(['engine'], {'dpi': 450, 'ornament_pass': True, 'small_note_fallback': True}, 'fresh-output', 'source.pdf')
        self.assertIn('org.audiveris.omr.sheet.ProcessingSwitches.smallHeads=false', args)
        self.assertNotIn('org.audiveris.omr.sheet.ProcessingSwitches.smallHeads=true', args)
        self.assertEqual(args[-1], 'source.pdf')

    def test_implicit_triplets_for_every_score(self):
        option='org.audiveris.omr.sheet.ProcessingSwitches.implicitTuplets=true'
        for digest in ('3b44a43a81a9cadd4303cef6f4054132506dfe8b2ba60341a394c8bf73a20379','other'):
            self.assertIn(option,jobs.recognition_args(['engine'],{'dpi':450,'digest':digest},'output','source.pdf'))
    def test_fresh_pass_and_reversible_deletion(self):
        with tempfile.TemporaryDirectory() as temp, patch.object(jobs,'JOBS',Path(temp)), patch.object(jobs.subprocess,'Popen'):
            original=jobs.submit(b'original scan','pdf','Piano')
            self.assertTrue(original['ornament_pass'])
            first_args=jobs.recognition_args(['engine'],original,'output','source.pdf')
            self.assertIn('org.audiveris.omr.sheet.ProcessingSwitches.smallHeads=true',first_args)
            self.assertIn('org.audiveris.omr.sheet.ProcessingSwitches.smallBeams=true',first_args)
            self.assertIn('org.audiveris.omr.sheet.ProcessingSwitches.fingerings=true',first_args)
            folder=jobs.job_folder(original['id'])
            original['status']='completed'
            jobs.atomic_json(folder/'state.json',original)
            (folder/'result.json').write_text('{"scores": []}')
            revised=jobs.reexamine(original['id'])
            self.assertNotEqual(revised['id'],original['id'])
            self.assertEqual(revised['dpi'],300)
            self.assertEqual((jobs.job_folder(revised['id'])/'source.pdf').read_bytes(),b'original scan')
            self.assertFalse((jobs.job_folder(revised['id'])/'output').exists())
            self.assertEqual(json.loads((folder/'result.json').read_text()),{'scores':[]})
            args=jobs.recognition_args(['engine'],revised,'output','source.pdf')
            self.assertIn('org.audiveris.omr.sheet.ProcessingSwitches.smallHeads=true',args)
            self.assertIn('org.audiveris.omr.sheet.ProcessingSwitches.smallBeams=true',args)
            with self.assertRaises(ValueError):jobs.reexamine(original['id'])
            with self.assertRaises(ValueError):jobs.archive(revised['id'])
            jobs.archive(original['id'])
            self.assertNotIn(original['id'],[j['id'] for j in jobs.listing()])
            self.assertTrue((folder/'source.pdf').exists())
            jobs.archive(original['id'],False)
            self.assertIn(original['id'],[j['id'] for j in jobs.listing()])

    def test_no_path_traversal(self):
        for value in ['../score','C:/score','a'*64+'/../other']:
            with self.assertRaises(ValueError):jobs.archive(value)

if __name__=='__main__':unittest.main()
