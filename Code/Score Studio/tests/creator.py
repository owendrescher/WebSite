"""Score creator: setup dialog, keyboard/piano note input, ties, triplets, undo, MusicXML round trip."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / '.runtime' / 'test-tools'))
from playwright.sync_api import sync_playwright

MODEL = """()=>score.parts[0].measures.map(m=>[...m.notes].sort((a,b)=>a.staff-b.staff||a.start-b.start||Music.midi(a)-Music.midi(b))
  .map(n=>`${n.staff}|${+n.start.toFixed(3)}|${n.step==='Rest'?'R':n.step+(n.alter>0?'#':n.alter<0?'b':'')+n.octave}|${+n.duration.toFixed(3)}${n.tie?'~':''}${n.tuplet?'(3)':''}`))"""


def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', headless=True)
        page = browser.new_page(viewport={'width': 1400, 'height': 1100})
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto('http://127.0.0.1:8765/')
        page.locator('#compose').click()
        page.fill('#create-title', 'Creator Test')
        page.select_option('#create-preset', 'piano')
        page.select_option('#create-key', '1')
        page.select_option('#create-meter', '3/4')
        page.fill('#create-measures', '4')
        page.select_option('#create-pickup', '1')
        page.fill('#create-tempo', '120')
        page.get_by_text('Create and start writing').click()
        assert page.locator('#title').input_value() == 'Creator Test'
        assert page.locator('#tempo').input_value() == '120'
        assert page.locator('#entry-bar.active').count() == 1, 'note input starts on'
        assert page.locator('.entry-cursor').count() == 1, 'input cursor drawn'
        model = page.evaluate(MODEL)
        assert len(model) == 5 and model[0] == ['1|0|R|1', '2|0|R|1'] and model[1] == ['1|0|R|3', '2|0|R|3'], model
        k = page.keyboard
        k.press('d')                                    # pickup quarter, nearest octave to treble reference
        for key in 'gab': k.press(key)
        k.press('6'); k.press('.'); k.press('c'); k.press('Shift+E')   # dotted half chord C+E
        k.press('4'); k.press('Control+3')
        for key in 'def': k.press(key)                  # triplet eighths; F is sharp in G major
        k.press('Control+3'); k.press('5'); k.press('g')
        k.press('6'); k.press('a')                      # half note crossing a barline -> tied quarters
        k.press('0')                                    # rest (half)
        model = page.evaluate(MODEL)
        assert model[0][0] == '1|0|D5|1', model[0]
        assert model[1][:3] == ['1|0|G5|1', '1|1|A5|1', '1|2|B5|1'], model[1]
        assert model[2][:2] == ['1|0|C6|3', '1|0|E6|3'], model[2]
        assert model[3][:5] == ['1|0|D6|0.333(3)', '1|0.333|E6|0.333(3)', '1|0.667|F#6|0.333(3)', '1|1|G6|1', '1|2|A6|1~'], model[3]
        assert model[4][:2] == ['1|0|A6|1', '1|1|R|2'], model[4]
        assert len(model) == 5, 'no empty bar is added until something is typed there'
        k.press('ArrowLeft'); k.press('ArrowLeft'); k.press('ArrowUp')     # back onto the tied A, raise it
        assert page.evaluate(MODEL)[4][0] == '1|0|A#6|1', page.evaluate(MODEL)[4]
        k.press('Control+z')
        k.press('s')                                    # lower staff
        page.evaluate("()=>{ScoreCreator.entry.mi=1;ScoreCreator.entry.start=0;render();}")
        k.press('5'); k.press('g'); k.press('d'); k.press('Backspace'); k.press('b')
        assert page.evaluate(MODEL)[1][3:] == ['2|0|G3|1', '2|1|B2|1', '2|2|R|1'], page.evaluate(MODEL)[1]
        page.locator('#entry-keyboard .key').nth(12).dispatch_event('pointerdown')   # C4 from the on-screen piano
        assert page.evaluate(MODEL)[1][3:] == ['2|0|G3|1', '2|1|B2|1', '2|2|C4|1'], page.evaluate(MODEL)[1]
        before = page.evaluate(MODEL)
        page.evaluate('()=>{score=Music.parseXML(Music.exportXML(score));render();}')
        after = page.evaluate(MODEL)
        assert after == before, ('MusicXML round trip changed notes', before, after)
        k.press('Escape')
        assert page.locator('#entry-bar.active').count() == 0 and page.locator('.entry-cursor').count() == 0
        assert not errors, errors
        browser.close()
    print('PASS: score creator dialog, letter/number/chord/triplet/tie/rest entry, cursor movement, staff switching, piano input, undo, MusicXML round trip.')


if __name__ == '__main__':
    run()
