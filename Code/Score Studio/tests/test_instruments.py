"""Instrument naming from printed labels, and one-part-per-instrument assembly.

The fixture is pages 1, 3, 21, 61 and 101 of a scanned Night on Bald Mountain
full score as recognized by the engine (checkpoint geometry and export only).
"""
from pathlib import Path
import sys
import unittest
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import instruments as I
from instrument_assembly import assemble, plan, slot_name
from score_layout import read_layout, merge_split_systems, measure_pages

FIXTURE = ROOT / 'tests' / 'fixtures'
MXL, OMR = FIXTURE / 'bald-mountain-5pages.mxl', FIXTURE / 'bald-mountain-5pages.omr'


class Labels(unittest.TestCase):
    def best(self, label):
        matches = I.match_label(label)
        return matches[0][0] if matches else None

    def test_full_and_abbreviated_names_in_several_languages(self):
        cases = {'Piccolo': 'piccolo', '2 Flauti': 'flute', 'Oboi': 'oboe', 'Clarinetti': 'clarinet', '2 Fagotti': 'bassoon',
                 'Corni': 'horn', 'Trombe': 'trumpet', 'Tromboni': 'trombone', 'Tuba': 'tuba', 'Timpani': 'timpani',
                 'Violini I': 'violin', 'Viole': 'viola', 'Violoncelli': 'cello', 'Contrabassi': 'double-bass',
                 'Fl.': 'flute', 'Ob.': 'oboe', 'Klar.': 'clarinet', 'Fag.': 'bassoon', 'Hr.': 'horn', 'Pos.': 'trombone',
                 'Pk.': 'timpani', 'Vla.': 'viola', 'Vc.': 'cello', 'Kb.': 'double-bass', 'Br.': 'viola',
                 'Tr-ni': 'trombone', 'Tr-be': 'trumpet', 'P-ti': 'cymbals', 'Cassa': 'bass-drum'}
        for label, key in cases.items():
            self.assertEqual(self.best(label), key, label)

    def test_engraved_label_ocr_errors(self):
        for label, key in {'2 Flanti': 'flute', '3Tromhoni e': 'trombone', '2TromhefD)': 'trumpet', 'Viollni II': 'violin',
                           'Tambnro': 'snare-drum', 'F1.': 'flute', '0b.': 'oboe', 'C-tti': 'cornet'}.items():
            self.assertEqual(self.best(label), key, label)

    def test_section_words_and_noise_name_nothing(self):
        for label in ('Archi', 'c-m', '.', '9'):
            self.assertIsNone(self.best(label), label)

    def test_desk_numbers_and_keys(self):
        self.assertEqual(I.numbering('Violini I'), [1])
        self.assertEqual(I.numbering('Viollni II'), [2])
        self.assertEqual(I.numbering('Corni I.II (D)'), [1, 2])
        self.assertEqual(I.numbering('111.1v (B)'), [3, 4])
        self.assertEqual(I.numbering('I 2 Cornetti (B)'), [])      # stray mark before the name
        self.assertEqual(I.printed_key('Clarinetti (B)'), 10)        # German B = B-flat
        self.assertEqual(I.printed_key('2 TrombeCD)'), 2)
        self.assertEqual(I.printed_key('Clarinetti in A'), 9)

    def test_sounding_transpositions(self):
        self.assertEqual(I.transposition('clarinet', '(B)'), (-2, False))
        self.assertEqual(I.transposition('clarinet', 'in A'), (-3, False))
        self.assertEqual(I.transposition('trumpet', '(D)'), (2, False))
        self.assertEqual(I.transposition('horn', '(D)'), (-10, False))
        self.assertEqual(I.transposition('horn', '(B)'), (-14, False))   # B-flat basso
        self.assertEqual(I.transposition('horn', ''), (-7, True))        # assumed F, flagged
        self.assertEqual(I.transposition('piccolo')[0], 12)
        self.assertEqual(I.transposition('double-bass')[0], -12)
        self.assertEqual(I.transposition('violin')[0], 0)


class Layout(unittest.TestCase):
    def test_split_system_is_rejoined(self):
        layout = read_layout(OMR)
        self.assertEqual(sum(s.measures for s in layout.systems), 18)
        folded = merge_split_systems(layout)
        self.assertEqual(len(folded), 3)                     # page 2's strings were read as their own system
        page2 = layout.pages[2]
        self.assertEqual(len(page2), 1)
        self.assertEqual(len(page2[0].staves), 17)
        self.assertEqual(measure_pages(OMR, merged=True), [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 5, 5, 5, 5])


class Assembly(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.xml, cls.stats, cls.report = assemble(MXL, OMR)
        cls.root = ET.fromstring(cls.xml)

    def test_every_printed_staff_is_one_named_instrument(self):
        names = [r['name'] for r in self.report]
        self.assertEqual(names, ['Piccolo', 'Flute', 'Oboe', 'Clarinet in B♭', 'Bassoon', 'Horn I.II', 'Horn III.IV in B♭',
                                 'Cornet in B♭', 'Trumpet in D', 'Trombone', 'Tuba', 'Timpani',
                                 'Violin I', 'Violin II', 'Viola', 'Cello', 'Double Bass'])
        self.assertEqual(self.stats['review_parts'], 0)

    def test_strings_are_never_mixed(self):
        _, slots, _, _ = plan(OMR)
        strings = {slot_name(s): s for s in slots if s.key in ('violin', 'viola', 'cello', 'double-bass')}
        self.assertEqual(list(strings), ['Violin I', 'Violin II', 'Viola', 'Cello', 'Double Bass'])
        # Each string part takes its staff from the same position in the string group on every page.
        for name, slot in strings.items():
            positions = {len(system.staves) - staff.index for system, staff, _ in slot.staves}
            self.assertEqual(len(positions), 1, name)
            self.assertEqual(len(slot.staves), 5, name)

    def test_all_notes_kept_and_bars_aligned(self):
        self.assertEqual(self.stats['notes_in_placed_staves'], self.stats['source_notes'])
        bars = {len(p.findall('measure')) for p in self.root.findall('part')}
        self.assertEqual(bars, {15})

    def test_transposition_written_into_parts(self):
        parts = {sp.findtext('part-name'): sp.get('id') for sp in self.root.iter('score-part')}
        def chromatic(name):
            part = self.root.find(f"part[@id='{parts[name]}']")
            node = part.find('measure/attributes/transpose')
            return int(node.findtext('chromatic')) + 12 * int(node.findtext('octave-change') or 0) if node is not None else 0
        self.assertEqual(chromatic('Clarinet in B♭'), -2)
        self.assertEqual(chromatic('Trumpet in D'), 2)
        self.assertEqual(chromatic('Horn III.IV in B♭'), -14)
        self.assertEqual(chromatic('Double Bass'), -12)
        self.assertEqual(chromatic('Violin I'), 0)

    def test_uncertain_identifications_are_reported(self):
        timpani = next(r for r in self.report if r['name'] == 'Timpani')
        self.assertEqual(timpani['how'], 'inferred')          # no legible label on these pages
        warning = self.root.find(".//miscellaneous-field[@name='recognition-warning']").text
        self.assertIn('Timpani (identified by order and clef only', warning)


if __name__ == '__main__':
    unittest.main()
