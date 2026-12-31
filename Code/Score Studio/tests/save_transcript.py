from pathlib import Path
import sys,json,uuid,hashlib,shutil
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright
job=hashlib.sha256(uuid.uuid4().bytes).hexdigest()
folder=ROOT/'.runtime/jobs'/job
folder.mkdir()
try:
    (folder/'state.json').write_text(json.dumps({'id':job,'digest':job,'status':'completed','name':'Temporary save test','updated':0}))
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
        page=browser.new_page()
        page.goto('http://127.0.0.1:8765/')
        xml=page.evaluate('Music.exportXML(Music.demo())')
        raw=json.dumps({'scores':[{'name':'Save test','xml':xml}]})
        (folder/'result.json').write_text(raw,encoding='utf-8')
        page.evaluate('''async job=>{const data=await(await fetch('/api/jobs/'+job+'/result')).json();loadRecognized(data.scores,'Test');score.title='Saved edits';score.parts[0].measures[0].notes[0].alter=-1;commit();}''',job)
        page.keyboard.press('Control+s')
        page.wait_for_function("document.getElementById('status').textContent.startsWith('Saved all edited')")
        assert (folder/'result.json').read_text(encoding='utf-8')==raw
        page.reload()
        assert page.evaluate('importedScores[0].sourceJob')==job
        page.evaluate('score.title="Second save";commit()')
        page.keyboard.press('Control+s')
        page.wait_for_function("document.getElementById('status').textContent.startsWith('Saved all edited')")
        assert json.loads((folder/'edits.previous.json').read_text())['0']['score']['title']=='Saved edits'
        page.evaluate('''async job=>{const data=await(await fetch('/api/jobs/'+job+'/result')).json();loadRecognized(data.scores,'Reopened');}''',job)
        assert page.evaluate('score.title')=='Second save'
        assert page.evaluate('score.parts[0].measures[0].notes[0].alter')==-1
        print('PASS: Ctrl+S disk persistence, refresh provenance, reopen edited import, original preserved and previous-save backup')
        browser.close()
finally:
    assert folder.resolve().parent==(ROOT/'.runtime/jobs').resolve() and folder.name==job
    shutil.rmtree(folder)
