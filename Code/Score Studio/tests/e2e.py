"""Run against Start Studio's localhost server using the installed Edge browser."""
from pathlib import Path
import json
import sys
import zipfile
import wave

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / '.runtime' / 'test-tools'))
sys.path.insert(0, str(ROOT / '.runtime' / 'audio-tools'))
from playwright.sync_api import sync_playwright
import soundfile as sf


def run():
    checks = []
    def check(value, label):
        if not value:
            raise AssertionError(label)
        checks.append(label)

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', headless=True,
                                    args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        page = browser.new_page(viewport={'width': 1600, 'height': 1200}, accept_downloads=True)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto('http://127.0.0.1:8765/?bach=1')
        page.wait_for_function("document.querySelectorAll('#movement option').length === 7")
        check(page.locator('#title').input_value() == 'Prelude', 'Recognized Prelude title')
        check(page.locator('#tempo').input_value() == '96', 'Recognized quarter-note tempo')
        check(page.locator('.score-page').count() > 1, 'Bach lays out across pages')
        check(page.locator('.note-beam[data-level="2"]').count() > 0, 'Recognized sixteenth beams visible')
        names = page.locator('#movement option').all_text_contents()
        check(names == ['Prelude', 'Allemande', 'Courante', 'Sarabande', 'Minuetto I', 'Minuetto II', 'Gigue'], 'Seven named movements')
        page.screenshot(path=str(ROOT / '.runtime' / 'studio-pages.png'), full_page=True)
        # A real pointer drag, in SVG units, moves a note by two diatonic staff steps.
        note = page.locator('.note').first
        note.click()
        old_octave = page.locator('#octave').input_value()
        old_pitch = page.locator('#pitch').input_value()
        data = note.evaluate("n => { const e=n.querySelector('ellipse'),p=new DOMPoint(Number(e.getAttribute('cx')),Number(e.getAttribute('cy'))).matrixTransform(n.ownerSVGElement.getScreenCTM());return {x:p.x,y:p.y,scale:n.ownerSVGElement.getScreenCTM().a}; }")
        page.mouse.move(data['x'], data['y'])
        page.mouse.down()
        page.mouse.move(data['x'], data['y'] - 10 * data['scale'], steps=5)
        page.mouse.up()
        check((page.locator('#pitch').input_value(), page.locator('#octave').input_value()) != (old_pitch, old_octave), 'Pointer drag changes pitch')
        page.keyboard.press('Control+z')
        check((page.locator('#pitch').input_value(), page.locator('#octave').input_value()) == (old_pitch, old_octave), 'Ctrl+Z undoes pitch drag')
        page.keyboard.press('Control+Shift+z')
        check((page.locator('#pitch').input_value(), page.locator('#octave').input_value()) != (old_pitch, old_octave), 'Ctrl+Shift+Z redoes pitch drag')
        page.keyboard.press('Control+z')
        page.locator('#play').click()
        page.wait_for_function("document.querySelector('.playhead[visibility=visible]') !== null")
        cursor = page.locator('.playhead[visibility=visible]')
        first_x = float(cursor.get_attribute('x1'))
        page.wait_for_function("x => Number(document.querySelector('.playhead[visibility=visible]')?.getAttribute('x1')) !== x", arg=first_x, timeout=5000)
        second_x = float(page.locator('.playhead[visibility=visible]').get_attribute('x1'))
        check(second_x != first_x, 'Playback cursor travels across music')
        page.locator('#stop').click()
        check(page.locator('.playhead[visibility=visible]').count() == 0, 'Stop hides playback cursor')
        page.locator('#movement').select_option('3')
        check(page.locator('#tempo').input_value() == '44', 'Sarabande eighth=88 converts to quarter=44')
        page.locator('#movement').select_option('6')
        check(page.locator('#tempo').input_value() == '156', 'Gigue dotted-quarter=104 converts to quarter=156')
        page.locator('#movement').select_option('1')
        page.locator('#tempo').fill('74')
        page.locator('#tempo').dispatch_event('change')
        page.locator('#movement').select_option('0')
        page.locator('#movement').select_option('1')
        check(page.locator('#tempo').input_value() == '74', 'Movement edits survive switching')
        page.goto('http://127.0.0.1:8765/')
        check(page.locator('#movement option').count() == 7, 'Movement collection restored')
        check(page.locator('#tempo').input_value() == '74', 'Edited movement tempo survives reload')
        # Use short scores for format/download tests, exercising exactly the production export path.
        page.evaluate("""() => {const a=Music.demo(),b=Music.demo();a.title='Test Prelude';b.title='Test Gigue';a.parts[0].measures=a.parts[0].measures.slice(0,1);b.parts[0].measures=b.parts[0].measures.slice(0,1);loadRecognized([{name:a.title,score:a},{name:b.title,score:b}], 'Test export');}""")
        page.locator('#audio-format').select_option('wav')
        with page.expect_download(timeout=60000) as transfer:
            page.locator('#export-audio').click()
        wav_file = ROOT / '.runtime' / 'test-export.wav'
        transfer.value.save_as(wav_file)
        with wave.open(str(wav_file)) as audio:
            check(audio.getframerate() == 44100 and audio.getnchannels() == 1, 'WAV PCM format')
            check(abs(audio.getnframes() / audio.getframerate() - 2.4) < .001, 'WAV exact movement duration')
        page.locator('#audio-format').select_option('ogg')
        with page.expect_download(timeout=60000) as transfer:
            page.locator('#export-audio').click()
        ogg_file = ROOT / '.runtime' / 'test-export.ogg'
        transfer.value.save_as(ogg_file)
        info = sf.info(ogg_file)
        check(info.format == 'OGG' and info.subtype == 'VORBIS', 'Game audio is Ogg Vorbis')
        check(abs(info.duration - 2.4) < .001, 'Ogg retains movement duration')
        samples, rate = sf.read(ogg_file)
        check(float(abs(samples).max()) > .001, 'Export contains audible tones')
        with page.expect_download(timeout=60000) as transfer:
            page.locator('#export-all').click()
        archive = ROOT / '.runtime' / 'test-movements.zip'
        transfer.value.save_as(archive)
        with zipfile.ZipFile(archive) as bundle:
            check(bundle.namelist() == ['01 - Test Prelude.ogg', '02 - Test Gigue.ogg'], 'ZIP has one named audio file per movement')
            check(bundle.testzip() is None, 'ZIP CRCs valid')
        # Render the actual seven-movement score into a ready-to-use soundtrack archive.
        page.locator('#bach').click()
        page.wait_for_function("document.querySelector('#title').value === 'Prelude'")
        page.locator('#audio-format').select_option('ogg')
        with page.expect_download(timeout=180000) as transfer:
            page.locator('#export-all').click()
        output = ROOT / 'exports' / 'Bach Suite I - 8-bit movements.zip'
        output.parent.mkdir(exist_ok=True)
        transfer.value.save_as(output)
        with zipfile.ZipFile(output) as bundle:
            check(len(bundle.namelist()) == 7, 'Real Bach soundtrack contains seven movements')
            check(bundle.testzip() is None, 'Real Bach soundtrack ZIP validates')
        check(not errors, 'No JavaScript errors: ' + '; '.join(errors))
        print(json.dumps({'passed': len(checks), 'checks': checks}, indent=2))
        browser.close()


if __name__ == '__main__':
    run()
