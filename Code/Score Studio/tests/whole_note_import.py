"""Actual-scan regression: recover Le Cygne's held G without moving other notes."""
import json
from pathlib import Path
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
def read(job):
    return ET.fromstring(json.loads((root/'.runtime/jobs'/job/'result.json').read_text())['scores'][0]['xml'])
old = read('5f953900d93dcb350414998f2de759382c5969df59635a594ccc1c60f70fe562')
new = read('ea4f3d3ff7f4d0c007bad22dad446bb65c8fe4a95c6e3049cef5014372a8b0a5')
held = new.findall('part')[0].findall('measure')[25].find('note')
assert held.findtext('pitch/step') == 'G' and held.findtext('pitch/octave') == '4'
assert held.findtext('type') == 'whole' and held.find('dot') is not None
assert held.findtext('duration') == '24', 'Six beats at four divisions per quarter'
def signature(m):
    return [(n.findtext('pitch/step','Rest'),n.findtext('pitch/octave'),n.findtext('pitch/alter','0'),n.findtext('duration'),n.findtext('type'),len(n.findall('dot'))) for n in m.findall('note')]
for pi,(a,b) in enumerate(zip(old.findall('part'),new.findall('part'))):
    for mi,(ma,mb) in enumerate(zip(a.findall('measure'),b.findall('measure'))):
        if (pi,mi)==(0,25):continue
        assert signature(ma)==signature(mb), f'Unexpected pitch/duration change: part {pi+1} measure {mi+1}'
print('PASS: dotted whole G4 recovered; every other recognized pitch and duration unchanged.')
