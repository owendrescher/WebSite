"""Pitch/rhythm edition checked against pages 1–2 of the supplied Malkin scan.

Durations default to a sixteenth; /2 means eighth. No pitches are inferred from
the broken OMR. Keep this readable source alongside the generated MusicXML.
"""
from pathlib import Path
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
MEASURES = '''
G2 D3 B3 A3 B3 D3 B3 D3 G2 D3 B3 A3 B3 D3 B3 D3
G2 E3 C4 B3 C4 E3 C4 E3 G2 E3 C4 B3 C4 E3 C4 E3
G2 F#3 C4 B3 C4 F#3 C4 F#3 G2 F#3 C4 B3 C4 F#3 C4 F#3
G2 G3 B3 A3 B3 G3 B3 G3 G2 G3 B3 A3 B3 G3 B3 F#3
G2 E3 B3 A3 B3 G3 F#3 G3 E3 G3 F#3 G3 B2 D3 C#3 B2
C#3 G3 A3 G3 A3 G3 A3 G3 C#3 G3 A3 G3 A3 G3 A3 G3
F#3 A3 D4 C#4 D4 A3 G3 A3 F#3 A3 G3 A3 D3 F#3 E3 D3
E2 B2 G3 F#3 G3 B2 G3 B2 E2 B2 G3 F#3 G3 B2 G3 B2
E2 C#3 D3 E3 D3 C#3 B2 A2 G3 F#3 E3 D4 C#4 B3 A3 G3
F#3 E3 D3 D4 A3 D4 F#3 A3 D3 E3 F#3 A3 G3 F#3 E3 D3
G#3 D3 F3 E3 F3 D3 G#3 D3 B3 D3 F3 E3 F3 D3 G#3 D3
C3 E3 A3 B3 C4 A3 E3 D3 C3 E3 A3 B3 C4 A3 F#3 E3
D#3 F#3 D#3 F#3 A3 F#3 A3 F#3 D#3 F#3 D#3 F#3 A3 F#3 A3 F#3
G3 F#3 E3 G3 F#3 G3 A3 F#3 G3 F#3 E3 D3 C3 B2 A2 G2
F#2 C3 D3 C3 D3 C3 D3 C3 F#2 C3 D3 C3 D3 C3 D3 C3
G2 B2 F3 E3 F3 B2 F3 B2 G2 B2 F3 E3 F3 B2 F3 B2
G2 C3 E3 D3 E3 C3 E3 C3 G2 C3 E3 D3 E3 C3 E3 C3
G2 F#3 B3 A3 B3 F#3 B3 F#3 G2 F#3 B3 A3 B3 F#3 B3 F#3
G2 D3 B3 A3 B3 G3 F#3 E3 D3 C3 B2 A2 G2 F#2 E2 D2
C#2 A2 E3 F#3 G3 E3 F#3 G3 C#2 A2 E3 F#3 G3 E3 F#3 G3
C2 A2 D3 E3 F#3 D3 E3 F#3 C2 A2 D3 E3 F#3 D3 E3 F#3
C2 A2 D3 F#3 A3 C#4 D4/2 D4 A2 B2 C3 D3 E3 F#3 G3
A3 F#3 D3 E3 F#3 G3 A3 B3 C4 A3 F#3 G3 A3 B3 C4 D4
Eb4 D4 C#4 D4 D4 C4 B3 C4 C4 A3 F#3 E3 D3 A2 B2 C3
D2 A2 D3 F#3 A3 B3 C4 A3 B3 G3 D3 C3 B2 G2 A2 B2
D2 G2 B2 D3 G3 A3 B3 G3 C#4 Bb3 A3 Bb3 Bb3 A3 G#3 A3
A3 G3 F#3 G3 G3 E3 C#3 B2 A2 C#3 E3 G3 A3 C#4 D4 C#4
D4 A3 F#3 E3 F#3 A3 D3 F#3 A2 D3 C#3 B2 A2 G2 F#2 E2
D2/2 C4 B3 A3 G3 F#3 E3 D3 C4 B3 A3 G3 F#3 E3 D3
C3 B3 A3 G3 F#3 E3 D3 C3 B2 A3 G3 F#3 E3 D3 C3 B2
A2 G3 F#3 E3 F#3 A3 D3 A3 E3 A3 F#3 A3 G3 A3 E3 A3
F#3 A3 D3 A3 G3 A3 E3 A3 F#3 A3 D3 A3 G3 A3 E3 A3
F#3 A3 D3 A3 E3 A3 F#3 A3 G3 A3 A3 A3 B3 A3 D3 A3
A3 A3 B3 A3 C4 A3 D3 A3 B3 A3 C4 A3 D4 A3 B3 A3
C4 A3 B3 A3 C4 A3 A3 A3 B3 A3 A3 A3 B3 A3 G3 A3
A3 A3 G3 A3 A3 A3 F#3 A3 G3 A3 F#3 A3 G3 A3 E3 A3
F#3 A3 D3 E3 F3 D3 F#3 D3 G3 D3 G#3 D3 A3 D3 Bb3 D3
B3 D3 C4 D3 C#4 D3 D4 D3 Eb4 D3 E4 D3 F4 D3 F#4 D3
G4 B3 D3 B3 G4 B3 G4 B3 G4 B3 D3 B3 G4 B3 G4 B3
G4 A3 D3 A3 G4 A3 G4 A3 G4 A3 D3 A3 G4 A3 G4 A3
F#4 C4 D3 C4 F#4 C4 F#4 C4 F#4 C4 D3 C4 F#4 C4 F#4 C4
'''.strip().splitlines()

def sub(parent, tag, text=None, **attrs):
    node=ET.SubElement(parent,tag,attrs)
    if text is not None: node.text=str(text)
    return node

def build():
    root=ET.Element('score-partwise',version='4.0')
    sub(sub(root,'work'),'work-title','Cello Suite No. 1, BWV 1007 — Prelude')
    sub(root,'movement-title','Prelude')
    ident=sub(root,'identification');sub(ident,'creator','Johann Sebastian Bach',type='composer')
    sub(sub(ident,'miscellaneous'),'miscellaneous-field','Pitches and rhythms manually checked against pages 1–2 of the supplied Joseph Malkin edition. Grace-group heuristics are not used. Fermata and rallentando are displayed but not given a fixed playback duration.',name='recognition-warning')
    sub(sub(sub(root,'part-list'),'score-part',id='P1'),'part-name','Cello')
    part=sub(root,'part',id='P1')
    dynamics={1:[(0,'mf')],5:[(0,'f')],6:[(0,'p')],7:[(0,'f')],8:[(0,'p')],11:[(0,'p')],13:[(0,'p')],15:[(0,'p')],19:[(0,'f')],20:[(0,'p')],22:[(0,'f'),(8,'p')],29:[(2,'f')],31:[(4,'p')],33:[(4,'pp')],37:[(2,'p')],39:[(0,'f')],42:[(0,'ff')]}
    for number,line in enumerate(MEASURES+['G2/16 B3/16 G4/16'],1):
        m=sub(part,'measure',number=str(number))
        if number==1:
            attrs=sub(m,'attributes');sub(attrs,'divisions',4);sub(sub(attrs,'key'),'fifths',1)
            time=sub(attrs,'time',symbol='common');sub(time,'beats',4);sub(time,'beat-type',4)
            clef=sub(attrs,'clef');sub(clef,'sign','F');sub(clef,'line',4)
            d=sub(m,'direction');met=sub(sub(d,'direction-type'),'metronome');sub(met,'beat-unit','quarter');sub(met,'per-minute',96);sub(d,'sound',tempo='96')
        for offset,level in dynamics.get(number,[]):
            d=sub(m,'direction');sub(sub(sub(d,'direction-type'),'dynamics'),level);sub(d,'offset',offset)
        if number==41:sub(sub(sub(m,'direction'),'direction-type'),'words','rall.')
        pos=0
        for index,token in enumerate(line.split()):
            match=re.fullmatch(r'([A-G])([#b]?)(\d)(?:/(\d+))?',token);step,acc,octave,duration=match.groups();duration=int(duration or 1)
            n=sub(m,'note')
            if number==42 and index:sub(n,'chord')
            pitch=sub(n,'pitch');sub(pitch,'step',step);sub(pitch,'alter',{'#':1,'b':-1,'':0}[acc]);sub(pitch,'octave',octave)
            sub(n,'duration',duration)
            if number==22 and index in (6,7):sub(n,'tie',type='start' if index==6 else 'stop')
            sub(n,'voice',1);sub(n,'type',{1:'16th',2:'eighth',16:'whole'}[duration])
            if number!=42:
                # Written groups are four sixteenths per beat, except the two
                # eighth-note figures. The editor also has metrical rebeaming.
                for level in range(1,3 if duration==1 else 2):
                    value='begin' if pos%4==0 else 'end' if (pos+duration)%4==0 else 'continue'
                    if level==2 and number in (22,29) and index==(7 if number==22 else 1):value='begin'
                    sub(n,'beam',value,number=str(level))
            if number==22 and index==6:sub(sub(n,'notations'),'fermata')
            if number==42 and index==2:sub(sub(n,'notations'),'fermata')
            if number!=42 or index==0:pos+=duration
        assert pos==16,(number,pos)
        if number==42:sub(sub(m,'barline',location='right'),'bar-style','light-heavy')
    assert len(part)==42
    ET.indent(root)
    path=ROOT/'corrected'/'bach-suite-1-prelude.musicxml';path.parent.mkdir(exist_ok=True)
    ET.ElementTree(root).write(path,encoding='utf-8',xml_declaration=True)
    print(path)

if __name__=='__main__':build()
