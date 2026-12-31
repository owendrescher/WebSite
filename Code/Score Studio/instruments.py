"""Instrument catalogue and OCR-tolerant label matching for orchestral scores.

Names and abbreviations in Italian, German, French and English, in standard
score order, with usual clefs and the sounding transposition implied by a
printed key such as "(B)", "in A" or "(Es)".
"""
from difflib import SequenceMatcher
import re
import unicodedata

# order: standard full-score position; clefs: usual clefs, most likely first.
CATALOGUE = [
    ('piccolo', 'Piccolo', 'woodwind', 10, ['treble'], ['piccolo', 'picc', 'pic', 'ottavino', 'ott', 'kl fl', 'kleine flote', 'petite flute', 'pte fl']),
    ('flute', 'Flute', 'woodwind', 20, ['treble'], ['flauto', 'flauti', 'fl', 'flote', 'floten', 'flute', 'flutes', 'gr fl', 'grosse flote']),
    ('alto-flute', 'Alto Flute', 'woodwind', 25, ['treble'], ['flauto contralto', 'alto flute', 'altflote']),
    ('oboe', 'Oboe', 'woodwind', 30, ['treble'], ['oboe', 'oboi', 'ob', 'hob', 'hoboe', 'hoboen', 'hautbois', 'htb']),
    ('english-horn', 'English Horn', 'woodwind', 35, ['treble'], ['corno inglese', 'c ingl', 'cor ingl', 'cor anglais', 'englisch horn', 'engl hn', 'eh']),
    ('clarinet', 'Clarinet', 'woodwind', 40, ['treble'], ['clarinetto', 'clarinetti', 'cl', 'clar', 'clarinet', 'clarinets', 'klarinette', 'klarinetten', 'klar', 'kl', 'clarinette', 'clarinettes']),
    ('bass-clarinet', 'Bass Clarinet', 'woodwind', 45, ['treble', 'bass'], ['clarinetto basso', 'cl b', 'cl basso', 'bass clarinet', 'bassklarinette', 'bkl', 'clarinette basse']),
    ('bassoon', 'Bassoon', 'woodwind', 50, ['bass', 'tenor'], ['fagotto', 'fagotti', 'fag', 'fg', 'fagott', 'fagotte', 'basson', 'bassons', 'bsn', 'bassoon', 'bassoons']),
    ('contrabassoon', 'Contrabassoon', 'woodwind', 55, ['bass'], ['contrafagotto', 'cfag', 'c fag', 'kontrafagott', 'kfg', 'contrebasson', 'contrabassoon']),
    ('horn', 'Horn', 'brass', 60, ['treble', 'bass'], ['corno', 'corni', 'cor', 'cr', 'cors', 'horn', 'horner', 'hn', 'hr', 'hrn', 'cor a pistons']),
    ('cornet', 'Cornet', 'brass', 65, ['treble'], ['cornetto', 'cornetti', 'c tti', 'cornet', 'cornets', 'cnt', 'pistons', 'cornet a pistons', 'kornett']),
    ('trumpet', 'Trumpet', 'brass', 70, ['treble'], ['tromba', 'trombe', 'tr be', 'tr', 'trp', 'tpt', 'trompete', 'trompeten', 'trompette', 'trompettes', 'trumpet', 'trumpets']),
    ('trombone', 'Trombone', 'brass', 80, ['alto', 'tenor', 'bass'], ['trombone', 'tromboni', 'tr ni', 'trb', 'tbn', 'pos', 'posaune', 'posaunen', 'trombones']),
    ('tuba', 'Tuba', 'brass', 90, ['bass'], ['tuba', 'tube', 'basstuba', 'btb']),
    ('timpani', 'Timpani', 'percussion', 100, ['bass'], ['timpani', 'timp', 'tp', 'pauken', 'pk', 'timbales', 'timb']),
    ('triangle', 'Triangle', 'percussion', 110, ['percussion'], ['triangolo', 't lo', 'trgl', 'triangel', 'triangle', 'tri']),
    ('tambourine', 'Tambourine', 'percussion', 112, ['percussion'], ['tamburino', 't no', 'tamb basco', 'tamburin', 'tambour de basque', 'tambourine']),
    ('snare-drum', 'Snare Drum', 'percussion', 114, ['percussion'], ['tamburo', 'tamburo militare', 't ro', 'tamb', 'kleine trommel', 'kl tr', 'caisse claire', 'tambour', 'snare drum', 'side drum']),
    ('cymbals', 'Cymbals', 'percussion', 116, ['percussion'], ['piatti', 'p ti', 'becken', 'cymbales', 'cymbals', 'ptti']),
    ('bass-drum', 'Bass Drum', 'percussion', 118, ['percussion'], ['cassa', 'gran cassa', 'gr c', 'gr cassa', 'grosse trommel', 'gr tr', 'grosse caisse', 'bass drum', 'b dr']),
    ('tam-tam', 'Tam-tam', 'percussion', 120, ['percussion'], ['tam tam', 'tamtam', 'gong']),
    ('glockenspiel', 'Glockenspiel', 'percussion', 125, ['treble'], ['glockenspiel', 'glock', 'campanelli', 'jeu de timbres']),
    ('xylophone', 'Xylophone', 'percussion', 127, ['treble'], ['xilofono', 'xylophon', 'xylophone', 'xyl']),
    ('celesta', 'Celesta', 'keyboard', 130, ['treble', 'bass'], ['celesta', 'cel', 'celesta']),
    ('harp', 'Harp', 'keyboard', 135, ['treble', 'bass'], ['arpa', 'arpe', 'harfe', 'harfen', 'harpe', 'harpes', 'harp', 'hp', 'hfe']),
    ('piano', 'Piano', 'keyboard', 140, ['treble', 'bass'], ['pianoforte', 'piano', 'pf', 'pfte', 'klavier', 'kl']),
    ('soprano', 'Soprano', 'voice', 150, ['treble'], ['soprano', 'soprani', 'sopran', 's']),
    ('alto-voice', 'Alto', 'voice', 152, ['treble'], ['contralto', 'alto voice', 'alt']),
    ('tenor', 'Tenor', 'voice', 154, ['treble', 'bass'], ['tenore', 'tenori', 'tenor', 'tenors', 't']),
    ('bass-voice', 'Bass', 'voice', 156, ['bass'], ['basso voice', 'bassi voice', 'bariton', 'baritono']),
    ('violin', 'Violin', 'strings', 200, ['treble'], ['violino', 'violini', 'vl', 'vn', 'vni', 'v', 'violine', 'violinen', 'violon', 'violons', 'violin', 'violins', 'vl i', 'vl ii']),
    ('viola', 'Viola', 'strings', 210, ['alto', 'treble'], ['viola', 'viole', 'vla', 'vle', 'va', 'br', 'bratsche', 'bratschen', 'alto', 'altos', 'violas']),
    ('cello', 'Cello', 'strings', 220, ['bass', 'tenor', 'alto', 'treble'], ['violoncello', 'violoncelli', 'vc', 'vlc', 'vcl', 'vcelli', 'cello', 'celli', 'violoncelle', 'violoncelles', 'cellos']),
    ('double-bass', 'Double Bass', 'strings', 230, ['bass'], ['contrabbasso', 'contrabassi', 'cb', 'c b', 'kb', 'kontrabass', 'kontrabasse', 'contrebasse', 'contrebasses', 'basso', 'bassi', 'double bass', 'basses', 'cbassi']),
]
BY_KEY = {c[0]: {'key': c[0], 'name': c[1], 'family': c[2], 'order': c[3], 'clefs': c[4], 'aliases': c[5]} for c in CATALOGUE}
# Labels on a whole section rather than an instrument.
SECTION_WORDS = {'archi': 'strings', 'arch': 'strings', 'streicher': 'strings', 'cordes': 'strings', 'strings': 'strings',
                 'legni': 'woodwind', 'ottoni': 'brass', 'percussione': 'percussion', 'batteria': 'percussion'}

# Typical OCR confusions in engraved labels.
_OCR = str.maketrans({'0': 'o', '1': 'l', '|': 'l', '!': 'l', '€': 'e', '$': 's', '5': 's', '8': 'b', 'ﬁ': 'f', 'ﬂ': 'f'})


def normalise(text):
    text = unicodedata.normalize('NFKD', text or '')
    text = ''.join(c for c in text if not unicodedata.combining(c)).lower()
    text = re.sub(r'[‐-―—–]', '-', text)
    return text


def tokens(text):
    """Label words; an abbreviation written with a dash ("Tr-ni", "P-ti") stays one token."""
    text = normalise(text)
    return re.findall(r'[a-z0-9|!$]+(?:\s?-\s?[a-z0-9|!$]+)?', text)


def _clean_word(word):
    return word.translate(_OCR)


# Letters an engraved-label OCR commonly confuses are folded together before comparing.
def _fold(text):
    text = text.replace('rn', 'm').replace('cl', 'd')
    return text.translate(str.maketrans({'h': 'b', 'u': 'n', 'l': 'i', '1': 'i', '|': 'i', '!': 'i', '0': 'o', 'e': 'c'}))


def numbering(label):
    """Player/desk numerals printed after the name: 'Violini I', 'Corni I.II', '111.1v' (OCR of III.IV)."""
    text = normalise(label)
    named = re.search(r'[a-z]{3,}', text)
    if named and not re.fullmatch(r'[il1|.\sv]+', text[named.start():named.end()]):
        text = text[named.end():]
    if re.search(r'(1{3}|iii|lll)\.?\s*[1il]?v\b', text):
        return [3, 4]
    if re.search(r'\b(i|1|l)\.\s*(ii|11|ll)\b', text):
        return [1, 2]
    found = []
    for r in re.findall(r'\b(iv|v|i{1,3}|1{1,3}|l{2,3})\b', text):
        value = {'i': 1, 'ii': 2, 'iii': 3, 'iv': 4, 'v': 5, '1': 1, '11': 2, '111': 3, 'll': 2, 'lll': 3}.get(r)
        if value:
            found.append(value)
    return found[:2]


def printed_key(label):
    """Key in a label: '(B)', '(D)', 'in A', '(Es)', 'in F'. German/Russian B = B-flat."""
    tail = re.search(r'([A-H])(es|is)?\)\s*$', label or '')
    if tail and not re.search(r'\(\s*[A-Ha-h](es|is)?\)\s*$', label):
        letter, suffix = tail.group(1).lower(), tail.group(2) or ''
        pitch = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'h': 11, 'b': 10}[letter]
        return (pitch - (suffix == 'es' and letter != 'b') + (suffix == 'is')) % 12
    text = normalise(label)
    match = re.search(r'\(\s*([a-h])(es|is|s)?\s*\)|\bin\s+([a-h])(es|is|s|b|♭)?\b|f\s*\(\s*([a-h])\s*\)|[a-z]\s*\(\s*([a-h])\s*\)?$', text)
    if not match:
        match = re.search(r'\(([a-h])', text)
        if not match:
            return None
        letter, suffix = match.group(1), ''
    else:
        letter = next(g for g in (match.group(1), match.group(3), match.group(5), match.group(6)) if g)
        suffix = match.group(2) or match.group(4) or ''
    pitch = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'h': 11, 'b': 10}[letter]
    if suffix in ('es', 's', 'b', '♭') and letter != 'b':
        pitch -= 1
    if suffix == 'is':
        pitch += 1
    return pitch % 12


def transposition(key, label=''):
    """Semitones from written to sounding pitch, and whether it was assumed."""
    pitch = printed_key(label)
    fixed = {'piccolo': 12, 'double-bass': -12, 'contrabassoon': -12, 'celesta': 12, 'glockenspiel': 24, 'xylophone': 12,
             'english-horn': -7, 'alto-flute': -5}
    if key in fixed:
        return fixed[key], False
    if key in ('clarinet', 'cornet', 'trumpet'):
        if pitch is None:
            return (-2, True) if key != 'trumpet' else (0, True)
        offset = pitch if pitch <= 6 else pitch - 12          # B-flat -> -2, A -> -3, D -> +2, E-flat -> +3, F -> +5
        if key == 'trumpet' and pitch in (5, 4):              # F/E trumpets sound above written pitch
            offset = pitch
        return offset, False
    if key == 'bass-clarinet':
        return (-14 if pitch in (None, 10) else (pitch - 12) - 12), pitch is None
    if key == 'horn':
        if pitch is None:
            return -7, True
        return pitch - 12 if pitch <= 7 else pitch - 24, False   # F -7, E-flat -9, D -10, C -12, B-flat basso -14, A -15
    return 0, False


def _word_score(word, dashed, alias):
    """How well one label word matches one alias (both lowercase, no spaces)."""
    if word == alias:
        return 1.0
    fw, fa = _fold(word), _fold(alias)
    if dashed:
        head, tail = [re.sub(r'[^a-z]', '', p) for p in re.split(r'-', dashed, 1)]
        light = str.maketrans({'h': 'b', '1': 'i', 'l': 'i', '|': 'i'})
        la, lh, lt = alias.translate(light), head.translate(light), tail.translate(light)
        if head and tail and la.startswith(lh) and la.endswith(lt):
            return .95 if len(head) + len(tail) >= 3 else .8
    if fw == fa:
        return .97
    if len(alias) <= 3 or len(word) < 2:
        return 0.0
    score = 0.0
    if len(word) >= 3 and fa.startswith(fw) and len(word) < len(alias):
        score = .78 + .03 * min(len(word), 5)              # abbreviation: "Fag." "Viol." "Contrab."
    elif len(word) == 2 and fa.startswith(fw):
        score = .7
    if len(word) >= 4:
        score = max(score, SequenceMatcher(None, fw, fa).ratio() * (1 if abs(len(fw) - len(fa)) <= 3 else .92))
    return score


def match_label(label):
    """Best catalogue matches for a printed label: list of (key, score 0..1)."""
    raw = [_clean_word(w) for w in tokens(label)]
    words = []
    for w in raw:
        dashed = w if '-' in w else ''
        plain = re.sub(r'[^a-z]', '', w)
        if not plain or re.fullmatch(r'i{1,3}v?|iv|v|l{1,3}|[a-h]', plain) and not dashed:
            continue
        words.append((plain, dashed))
    if not words:
        return []
    if any(w in SECTION_WORDS for w, _ in words) and len(words) <= 2:
        return []
    phrase = ''.join(w for w, _ in words)
    scores = {}
    for key, entry in BY_KEY.items():
        best = 0.0
        for alias in entry['aliases']:
            plain = alias.replace(' ', '')
            if len(plain) <= 3:
                if any(w == plain for w, d in words if not d):
                    best = max(best, .9)
                continue
            best = max(best, _word_score(phrase, '', plain) if len(words) > 1 and ' ' in alias else 0)
            for w, d in words:
                best = max(best, _word_score(w, d, plain))
        if best >= .62:
            scores[key] = round(best, 3)
    return sorted(scores.items(), key=lambda kv: (-kv[1], BY_KEY[kv[0]]['order']))[:4]


def section_of(label):
    for w in tokens(label):
        w = _clean_word(w)
        for word, section in SECTION_WORDS.items():
            if SequenceMatcher(None, w, word).ratio() >= .75:
                return section
    return None
