from pathlib import Path
import sys
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from recognition import apply_reviewed_scores, source_metadata
from server import read_musicxml
ROOT=Path(__file__).resolve().parents[1]
DIGEST='22a2cc961d84145ebbd8ecbe275ace1440632827e24467b59f739cae1ee6e542'

class ReviewedEditionTests(unittest.TestCase):
    def test_scope_and_original_preservation(self):
        old=read_musicxml((ROOT/'recognized/bach-cello-suite-1.mvt1.mxl').read_bytes())
        result={'scores':[{'name':'Prelude','xml':old},{'name':'Allemande','xml':'<score-partwise/>'}]}
        self.assertIs(apply_reviewed_scores(result,'unrelated'),result)
        fixed=apply_reviewed_scores(result,DIGEST)
        self.assertNotEqual(fixed['scores'][0]['xml'],old)
        self.assertEqual(result['scores'][0]['xml'],old)
        self.assertIs(fixed['scores'][1],result['scores'][1])
        self.assertTrue(source_metadata(DIGEST)[0]['reviewed_file'])

if __name__=='__main__':unittest.main()
