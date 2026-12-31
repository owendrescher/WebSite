"""Overfull bars after recognition: unmarked triplets, padding rests, whole-bar rests."""
from pathlib import Path
import sys
import unittest
import xml.etree.ElementTree as ET

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from rhythm_repair import repair


def score(body, divisions=2, beats=4, unit=4):
    return (f'<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>V</part-name></score-part></part-list>'
            f'<part id="P1"><measure number="1"><attributes><divisions>{divisions}</divisions><time><beats>{beats}</beats>'
            f'<beat-type>{unit}</beat-type></time></attributes>{body}</measure></part></score-partwise>')


def note(step, duration, kind, voice='1', rest=False, measure_rest=False):
    pitch = '<rest measure="yes"/>' if measure_rest else '<rest/>' if rest else f'<pitch><step>{step}</step><octave>5</octave></pitch>'
    return f'<note>{pitch}<duration>{duration}</duration><voice>{voice}</voice><type>{kind}</type></note>'


def voice_lengths(xml):
    root = ET.fromstring(xml)
    divisions = int(root.find('.//divisions').text)
    measure = root.find('.//measure')
    cursor, ends = 0, {}
    for node in measure:
        if node.tag == 'backup':
            cursor -= int(node.findtext('duration'))
        elif node.tag == 'forward':
            cursor += int(node.findtext('duration'))
        elif node.tag == 'note' and node.find('chord') is None:
            cursor += int(node.findtext('duration'))
            ends[node.findtext('voice')] = cursor / divisions
    return ends, measure


class RhythmRepair(unittest.TestCase):
    def test_unmarked_triplets_fill_the_bar(self):
        steps = 'AGABAGAGABAG'
        xml, stats = repair(score(''.join(note(s, 1, 'eighth') for s in steps)))
        ends, measure = voice_lengths(xml)
        self.assertEqual(ends['1'], 4)
        self.assertEqual(stats['triplet_groups'], 4)
        self.assertEqual(len(measure.findall('note/time-modification')), 12)
        self.assertEqual(''.join(n.findtext('pitch/step') for n in measure.findall('note')), steps)   # pitches untouched
        self.assertEqual(stats['still_overfull'], 0)

    def test_only_as_many_triplets_as_the_overflow_needs(self):
        body = note('C', 2, 'quarter') + note('D', 2, 'quarter') + ''.join(note('E', 1, 'eighth') for _ in range(6))
        xml, stats = repair(score(body))
        ends, measure = voice_lengths(xml)
        self.assertEqual(ends['1'], 4)
        self.assertEqual(stats['triplet_groups'], 2)
        self.assertEqual(len(measure.findall('note/time-modification')), 6)

    def test_padding_rest_removed(self):
        body = ''.join(note('C', 2, 'quarter') for _ in range(4)) + note('', 2, 'quarter', rest=True)
        xml, stats = repair(score(body))
        ends, measure = voice_lengths(xml)
        self.assertEqual(ends['1'], 4)
        self.assertEqual(stats['rests_removed'], 1)
        self.assertEqual(len(measure.findall('note/pitch')), 4)

    def test_whole_bar_rest_lasts_one_bar(self):
        xml, _ = repair(score(note('', 21, 'whole', measure_rest=True), divisions=4))
        ends, _ = voice_lengths(xml)
        self.assertEqual(ends['1'], 4)

    def test_second_voice_keeps_its_place(self):
        body = (''.join(note('A', 1, 'eighth') for _ in range(12)) + '<backup><duration>12</duration></backup>'
                + note('C', 4, 'half', voice='2') + note('D', 4, 'half', voice='2'))
        xml, _ = repair(score(body))
        ends, _ = voice_lengths(xml)
        self.assertEqual(ends, {'1': 4, '2': 4})

    def test_unfixable_bar_is_left_alone(self):
        body = ''.join(note('C', 2, 'quarter.') for _ in range(5))      # five dotted quarters: no exact repair
        original = score(body)
        xml, stats = repair(original)
        self.assertEqual(stats['bars_repaired'], 0)
        self.assertEqual(stats['still_overfull'], 1)

    def test_correct_bar_unchanged(self):
        body = ''.join(note('C', 2, 'quarter') for _ in range(4))
        _, stats = repair(score(body))
        self.assertEqual(stats['bars_repaired'], 0)
        self.assertEqual(stats['still_overfull'], 0)


if __name__ == '__main__':
    unittest.main()
