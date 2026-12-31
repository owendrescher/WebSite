"""Conservative fallback for stacked meter digits in text-bearing PDFs.

Requires matching signatures at the same horizontal position on two staves.
Scanned images and ambiguous text return no guess. Existing XML meters win.
"""
from pathlib import Path
import sys
import xml.etree.ElementTree as ET


def stacked_meter(chars, width):
    rows = {}
    for char in chars:
        # Engraved PDFs use SMuFL time-signature glyphs rather than ASCII digits.
        if len(char['text']) == 1 and 0xE080 <= ord(char['text']) <= 0xE089:
            char = {**char, 'text': str(ord(char['text']) - 0xE080)}
        if char['text'] not in '0123456789' or len(char['text']) != 1 or char['x'] > width*.35:
            continue
        key = (char['font'],round(char['size'],1),round(char['y'],1))
        rows.setdefault(key,[]).append(char)
    numbers = []
    for (font,size,y), row in rows.items():
        chunks = []
        for char in sorted(row,key=lambda c:c['x']):
            if not chunks or char['x']-chunks[-1][-1]['right'] > size*.25:
                chunks.append([])
            chunks[-1].append(char)
        for chunk in chunks:
            text = ''.join(c['text'] for c in chunk)
            if len(text)>2:
                continue
            numbers.append(dict(value=int(text),font=font,size=size,y=y,x=(chunk[0]['x']+chunk[-1]['right'])/2))
    candidates = []
    for top in numbers:
        for bottom in numbers:
            if not 1<=top['value']<=32 or bottom['value'] not in (1,2,4,8,16,32):
                continue
            if top['font']!=bottom['font'] or abs(top['size']-bottom['size'])>.1:
                continue
            if abs(top['x']-bottom['x'])>top['size']*.25 or not top['size']*.35<bottom['y']-top['y']<top['size']*1.25:
                continue
            candidates.append((top['value'],bottom['value'],top['x'],top['y'],top['size']))
    supported = set()
    for a in candidates:
        for b in candidates:
            if a[:2]==b[:2] and abs(a[2]-b[2])<a[4]*.25 and abs(a[3]-b[3])>a[4]*1.5:
                supported.add(a[:2])
    if len(supported)!=1:
        return None
    beats,beat_type = supported.pop()
    return {'beats':beats,'beat_type':beat_type}


def pdf_meter_hint(source):
    if source.suffix.lower()!='.pdf':
        return None
    sys.path.insert(0,str(Path(__file__).resolve().parent / '.runtime/pdf-tools'))
    try:
        import pymupdf
        with pymupdf.open(source) as doc:
            if not len(doc):
                return None
            page=doc[0]
            chars=[]
            for block in page.get_text('rawdict')['blocks']:
                for line in block.get('lines',[]):
                    for span in line['spans']:
                        for c in span['chars']:
                            if c['origin'][1]<page.rect.height*.6:
                                chars.append(dict(text=c['c'],font=span['font'],size=span['size'],x=c['origin'][0],right=c['bbox'][2],y=c['origin'][1]))
            return stacked_meter(chars,page.rect.width)
    except (ImportError,OSError,RuntimeError,ValueError):
        return None


def recover_meter(xml,hint):
    if not hint:
        return xml
    root=ET.fromstring(xml)
    # Never overwrite a recognized meter, including later meter changes.
    if root.find('.//time') is not None:
        return xml
    for part in root.findall('part'):
        first=part.find('measure')
        if first is None:
            continue
        attributes=first.find('attributes')
        if attributes is None:
            attributes=ET.Element('attributes');first.insert(0,attributes)
        time=ET.Element('time')
        ET.SubElement(time,'beats').text=str(hint['beats'])
        ET.SubElement(time,'beat-type').text=str(hint['beat_type'])
        before=next((i for i,e in enumerate(attributes) if e.tag in ('staves','part-symbol','instruments','clef','staff-details','transpose')),len(attributes))
        attributes.insert(before,time)
    identification=root.find('identification')
    if identification is None:
        identification=ET.Element('identification');root.insert(0,identification)
    miscellaneous=identification.find('miscellaneous')
    if miscellaneous is None:
        miscellaneous=ET.SubElement(identification,'miscellaneous')
    ET.SubElement(miscellaneous,'miscellaneous-field',{'name':'recognition-warning'}).text=f"The {hint['beats']}/{hint['beat_type']} meter was recovered from matching stacked digits on two staves in the source PDF. Verify any later meter changes; recognition may still contain rhythm errors."
    return ET.tostring(root,encoding='unicode')


def _bar_fill(measures, divisions):
    """Beats actually written in one score bar: the longest voice over all parts,
    ignoring whole-bar rests (they take whatever the time signature says)."""
    from fractions import Fraction
    from rhythm_repair import _scan
    longest = Fraction(0)
    for measure, unit in zip(measures, divisions):
        for units in _scan(measure, unit).values():
            notes = [n for u in units for n in u[2]]
            if len(units) == 1 and all(n.find('rest') is not None and n.find('rest').get('measure') == 'yes' for n in notes):
                continue
            if units:
                longest = max(longest, max(u[0] + u[1] for u in units))
    return longest


def correct_meter(xml, hint=None):
    """Fix a time signature the engine misread (e.g. a printed 1/2 read as 3/4).

    Within each stretch of bars under one time signature, when at least three
    quarters of the bars with notes hold the same number of beats and that
    number differs from the signature, the signature is replaced by one that
    matches the music. A PDF meter hint of the same length gives the printed
    form (1/2 rather than 2/4). Bars that now fill the meter lose a stray
    'implicit' (pickup) mark. Returns (xml, [(first bar, old, new)])."""
    from collections import Counter
    from fractions import Fraction
    root = ET.fromstring(xml)
    parts = root.findall('part')
    if not parts:
        return xml, []
    bars = [p.findall('measure') for p in parts]
    count = min(len(b) for b in bars)
    if count < 8:
        return xml, []
    divisions, meters = [[1] * len(parts) for _ in range(count)], [None] * count
    current = [1] * len(parts)
    for i in range(count):
        for k, part in enumerate(bars):
            for attributes in part[i].findall('attributes'):
                if attributes.findtext('divisions'):
                    current[k] = int(attributes.findtext('divisions'))
                time = attributes.find('time')
                if time is not None and time.findtext('beats') and meters[i] is None:
                    try:
                        meters[i] = (int(time.findtext('beats')), int(time.findtext('beat-type')))
                    except (TypeError, ValueError):
                        pass
        divisions[i] = list(current)
    starts = [i for i in range(count) if meters[i]]
    changes = []
    for n, start in enumerate(starts):
        end = starts[n + 1] if n + 1 < len(starts) else count
        beats, beat_type = meters[start]
        capacity = Fraction(beats * 4, beat_type)
        fills = {i: _bar_fill([b[i] for b in bars], divisions[i]) for i in range(start, end)}
        written = [f for f in fills.values() if f > 0]
        if len(written) < 8:
            continue
        fill, hits = Counter(written).most_common(1)[0]
        if fill == capacity or hits < .75 * len(written):
            continue
        if hint and Fraction(hint['beats'] * 4, hint['beat_type']) == fill:
            new = (hint['beats'], hint['beat_type'])
        else:
            new = next(((int(fill * t / 4), t) for t in (beat_type, 4, 8, 2, 16) if (fill * t / 4).denominator == 1), None)
            if new is None:
                continue
        for part in bars:
            for attributes in part[start].findall('attributes'):
                time = attributes.find('time')
                if time is not None:
                    for child in list(time):
                        time.remove(child)
                    time.attrib.pop('symbol', None)
                    ET.SubElement(time, 'beats').text = str(new[0])
                    ET.SubElement(time, 'beat-type').text = str(new[1])
            for i in range(start, end):
                if part[i].get('implicit') == 'yes' and fills[i] == fill:
                    del part[i].attrib['implicit']
        changes.append((start + 1, f'{beats}/{beat_type}', f'{new[0]}/{new[1]}'))
    return (ET.tostring(root, encoding='unicode') if changes else xml), changes
