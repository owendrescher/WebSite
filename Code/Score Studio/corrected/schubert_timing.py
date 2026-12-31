"""Two measures checked against page 1 of the supplied Schubert scan.

Measure 4 lost grace pitches and its second main chord; measure 6 counted
graces as sixteenths and split the main voice. Do not infer these repairs
from duration sums. This module is selected by the exact source hash only.
"""
import copy
import xml.etree.ElementTree as ET

DIGEST='561530ab5006875275230c23c7f3a8776c12b4f2c20ba86ac44d6b374f199761'

def repair(xml):
    root=ET.fromstring(xml)
    part=root.find('part')
    if part is None:return xml
    divisions=1
    for index,m in enumerate(part.findall('measure'),1):
        divisions=int(m.findtext('attributes/divisions',str(divisions)))
        if index not in (4,6):continue
        bass=[copy.deepcopy(n) for n in m.findall('note') if n.findtext('staff')=='2']
        # Verify the known four-eighth accompaniment before using this edition.
        if len(bass)!=6 or sum(int(n.findtext('duration','0')) for n in bass if n.find('chord') is None)!=2*divisions:
            continue
        for el in list(m):
            if el.tag in ('note','forward','backup'):m.remove(el)
        def note(step,octave,alter=0,grace=False,chord=False):
            n=ET.Element('note')
            if grace:ET.SubElement(n,'grace',{'slash':'yes' if index==6 else 'no'})
            if chord:ET.SubElement(n,'chord')
            pitch=ET.SubElement(n,'pitch')
            for tag,value in [('step',step),('alter',alter),('octave',octave)]:ET.SubElement(pitch,tag).text=str(value)
            if not grace:ET.SubElement(n,'duration').text=str(divisions)
            ET.SubElement(n,'voice').text='1';ET.SubElement(n,'type').text='16th' if grace else 'quarter'
            ET.SubElement(n,'staff').text='1'
            if not grace and not chord:ET.SubElement(ET.SubElement(ET.SubElement(n,'notations'),'articulations'),'accent')
            m.append(n)
        for _ in range(2):
            if index==4:
                note('A',4,-1,grace=True);note('B',4,-1,grace=True)
                note('A',4,-1);note('C',5,chord=True)
            else:
                note('C',5,grace=True);note('A',4,-1);note('F',5,chord=True)
        ET.SubElement(ET.SubElement(m,'backup'),'duration').text=str(2*divisions)
        m.extend(bass)
        for barline in list(m.findall('barline')):m.remove(barline);m.append(barline)
    ident=root.find('identification')
    if ident is None:ident=ET.SubElement(root,'identification')
    misc=ET.SubElement(ident,'miscellaneous')
    ET.SubElement(misc,'miscellaneous-field',name='recognition-warning').text='Measures 4 and 6: grace groups and main chords checked against this scan. Other notes remain automatic recognition.'
    return ET.tostring(root,encoding='unicode')
