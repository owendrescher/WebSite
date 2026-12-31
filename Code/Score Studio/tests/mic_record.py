"""Browser integration for 🎤 Record: a generated sung melody (with background hiss
and hum) is fed in as the microphone, turned into notes, inserted as a new part,
kept as a recording, undone, saved in the project file; quarter tones draw."""
from pathlib import Path
import json
import math
import random
import struct
import sys
import tempfile
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / '.runtime/test-tools'))
from playwright.sync_api import sync_playwright

RATE = 48000


def melody_wav(path):
    """1.2 s of background, then C4 E4 G4 E4 (♩ = 100), then background again."""
    random.seed(3)
    beat = .6
    notes = [(60, 0), (64, 1), (67, 2), (64, 3)]
    total = int(RATE * (1.2 + 4 * beat + 1.5))
    frames = bytearray()
    for i in range(total):
        t = i / RATE
        v = .03 * (random.random() * 2 - 1) + .05 * math.sin(2 * math.pi * 60 * t)
        for midi, at in notes:
            start = 1.2 + at * beat
            if start <= t < start + beat * .9:
                local = t - start
                env = min(1, local / .02, (beat * .9 - local) / .03)
                f = 440 * 2 ** ((midi - 69) / 12)
                v += .25 * env * sum(a * math.sin(2 * math.pi * f * (h + 1) * t) for h, a in enumerate((1, .5, .3)))
        frames += struct.pack('<h', int(max(-1, min(1, v)) * 32767))
    with open(path, 'wb') as out:
        out.write(b'RIFF' + struct.pack('<I', 36 + len(frames)) + b'WAVEfmt ' + struct.pack('<IHHIIHH', 16, 1, 1, RATE, RATE * 2, 2, 16)
                  + b'data' + struct.pack('<I', len(frames)) + frames)


wav = Path(tempfile.gettempdir()) / 'score-studio-mic-test.wav'
melody_wav(wav)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', headless=True,
                                args=['--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream',
                                      '--use-fake-device-for-media-stream', f'--use-file-for-fake-audio-capture={wav}'])
    context = browser.new_context(permissions=['microphone'], viewport={'width': 1440, 'height': 900}, accept_downloads=True)
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/')
    page.evaluate('''()=>replaceScore({version:1,title:'Mic test',tempo:100,warnings:[],parts:[{id:'P1',name:'Piano',measures:[0,1,2,3].map(()=>({...Music.measure(),clef:'treble',notes:[Music.note('C',3,4)]}))}]},'Test')''')
    page.locator('#record').click()
    assert page.locator('#mic-dialog').is_visible()
    page.locator('input[name=mic-timing][value=free]').check()
    page.locator('#mic-go').click()
    page.wait_for_timeout(5600)  # the fake microphone plays the file once (5.1 s)
    page.locator('#mic-go').click()
    page.locator('#mic-preview').wait_for(state='visible')
    events = page.evaluate('MicRecorder.state.events.map(e=>e.midi)')
    assert len(events) >= 3 and set(events) <= {60, 64, 67}, events
    for i in range(len(events) - 2):
        if events[i:i + 3] == [60, 64, 67]:
            break
    else:
        raise AssertionError(f'C E G not found in order: {events}')
    # the sheet-music preview shows the notes as they will be written
    assert page.locator('#mic-staff svg .note').count() == len(events), page.locator('#mic-staff svg .note').count()
    page.locator('input[name=mic-view][value=roll]').check(force=True)
    assert page.locator('#mic-staff svg').count() == 0 and page.locator('#mic-roll').is_visible()
    page.locator('input[name=mic-view][value=sheet]').check(force=True)
    assert page.locator('#mic-staff svg').count() >= 1 and page.locator('#mic-roll').is_hidden()
    page.locator('input[name=mic-view][value=both]').check(force=True)
    page.locator('#mic-filter').select_option('strong')
    assert page.evaluate('MicRecorder.state.events.map(e=>e.midi)') == events
    summary = page.locator('#mic-summary').inner_text()
    assert 'notes over' in summary, summary
    # snapping and pitch options re-quantize live
    page.locator('#mic-grid').select_option('0.25')
    page.locator('#mic-precision').select_option('0.5')
    assert page.evaluate('MicRecorder.state.events.length') == len(events)
    page.locator('#mic-target').select_option('new')
    page.locator('#mic-insert').click()
    assert not page.locator('#mic-dialog').is_visible()
    sung = page.evaluate('''()=>{const p=score.parts.at(-1);return {name:p.name,parts:score.parts.length,
        pitches:p.measures.flatMap(m=>m.notes).filter(n=>n.step!=='Rest').map(n=>n.step+n.octave),
        recordings:(score.recordings||[]).length,full:p.measures.length}}''')
    assert sung['name'] == 'Voice (sung)' and sung['parts'] == 2, sung
    assert set(sung['pitches']) <= {'C4', 'E4', 'G4'} and len(sung['pitches']) >= 3, sung
    assert sung['recordings'] == 1, sung
    assert page.locator('#recordings-panel').is_visible()
    assert 'Inserted' in page.locator('#status').inner_text()
    page.locator('#undo').click()
    assert page.evaluate('score.parts.length') == 1 and page.evaluate('!(score.recordings||[]).length')
    assert page.locator('#recordings-panel').is_hidden()
    page.locator('#redo').click()
    assert page.evaluate('score.recordings.length') == 1
    # the take plays along with the score without errors
    page.locator('#play').click()
    page.wait_for_timeout(700)
    page.locator('#stop').click()
    # a saved project carries the audio
    with page.expect_download() as download:
        page.locator('#save').click()
    saved = json.loads(Path(download.value.path()).read_text(encoding='utf-8'))
    assert saved['recordings'][0]['data'].startswith('data:audio/wav;base64,'), saved['recordings'][0].keys()
    # reopening a project with embedded audio moves it into browser storage
    page.evaluate('''(saved)=>{const s=Music.validate(saved);replaceScore(s,'Reopened');}''', saved)
    page.wait_for_function('score.recordings && !score.recordings[0].data')
    assert page.evaluate("MicRecorder.state && true")
    # quarter tones draw their own accidentals and survive export/import
    page.evaluate('''()=>{const n=score.parts[0].measures[0].notes[0];n.alter=.5;n.step='D';n.octave=4;render();}''')
    assert page.locator('#score .quarter-tone').count() >= 1
    back = page.evaluate('''()=>Music.parseXML(Music.exportXML(score)).parts[0].measures[0].notes[0].alter''')
    assert back == .5, back
    # a take with the score: count-in, click, then the bar's tempo and position are known
    page.locator('#record').click()
    page.locator('input[name=mic-timing][value=score]').check()
    page.locator('#mic-bar').fill('2')
    page.locator('#mic-bar').dispatch_event('change')
    assert page.locator('#mic-bpm').inner_text() == '100'
    page.locator('#mic-go').click()
    page.wait_for_timeout(1200)
    assert 'Count-in' in page.locator('#mic-now').inner_text(), page.locator('#mic-now').inner_text()
    # the metronome is visual: a count-in number and beat lights, no click is played
    assert page.locator('#mic-beat').is_visible() and page.locator('#mic-dots i').count() == 4
    assert page.locator('#mic-barno').inner_text() in ('Count-in', 'Get ready'), page.locator('#mic-barno').inner_text()
    page.wait_for_timeout(2600)
    assert page.locator('#mic-barno').inner_text() == 'Bar 2', page.locator('#mic-barno').inner_text()
    page.wait_for_timeout(2400)
    page.locator('#mic-go').click()
    assert page.locator('#mic-beat').is_hidden()
    page.locator('#mic-preview').wait_for(state='visible')
    take = page.evaluate('({lead:MicRecorder.state.take.lead,bpm:MicRecorder.state.take.bpm,bar:MicRecorder.state.take.bar,events:MicRecorder.state.events.map(e=>e.midi)})')
    assert take['bpm'] == 100 and take['bar'] == 1 and 2.2 < take['lead'] < 3.4, take
    assert set(take['events']) <= {60, 64, 67}, take
    assert page.locator('#mic-at').input_value() == '2'
    page.locator('#mic-close').click()
    assert not errors, errors
    browser.close()
print('PASS: microphone recording, insert, undo, playback, project save and quarter tones')
