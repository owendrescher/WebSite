"""Reproducible source-level guards for Audiveris 5.11.0 (AGPL-3.0).

Upstream source and license: https://github.com/Audiveris/audiveris/tree/5.11.0
Original jars are retained. Compile modified classes into the local overlay.
"""
from pathlib import Path
import subprocess
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
SOURCES = ROOT / '.runtime/orchestra-src'
SOURCES.mkdir(exist_ok=True)
changes = {
    'sheet/stem/BeamLinker': [('if (stems.size() == 1)', 'if (stems != null && stems.size() == 1)')],
    'sheet/rhythm/Voices': [('final Measure measure = stack.getMeasureAt(part);',
        'final Measure measure = stack.getMeasureAt(part);\n'
        '                if (measure == null) {\n'
        '                    logger.warn("Score Studio: missing measure during voice refinement in {}", stack);\n'
        '                    prevMeasure = null;\n'
        '                    continue;\n'
        '                }')],
    'sheet/curve/EndingsBuilder': [('final StaffBarlineInter sBar = (StaffBarlineInter) ib;',
        'final StaffBarlineInter sBar = (StaffBarlineInter) ib;\n'
        '            if (sBar.getStaff() != staff) continue;'),
        ('if (leg != null)\n                found.add(leg);',
         'if (leg != null && !found.contains(leg))\n                found.add(leg);')],
}
files = []
for name, replacements in changes.items():
    original = ROOT / ('.runtime/' + name.split('/')[-1] + '.java')
    if not original.exists():
        urllib.request.urlretrieve('https://raw.githubusercontent.com/Audiveris/audiveris/5.11.0/app/src/main/java/org/audiveris/omr/' + name + '.java', original)
    source = original.read_text(encoding='utf-8-sig').replace('\r\n', '\n')
    for before, after in replacements:
        assert source.count(before) == 1, (name, before, source.count(before))
        source = source.replace(before, after)
    target = SOURCES / original.name
    target.write_text(source, encoding='utf-8')
    files.append(str(target))
javac = next((ROOT / '.runtime/jdk').glob('*/bin/javac.exe'))
subprocess.run([str(javac), '-encoding', 'UTF-8', '-proc:none', '-cp', str(ROOT / '.runtime/audiveris/Audiveris/app/*'),
                '-d', str(ROOT / '.runtime/engine-patch'), *files], check=True)
print('Built orchestral recognition guards; vendor jars unchanged.')
