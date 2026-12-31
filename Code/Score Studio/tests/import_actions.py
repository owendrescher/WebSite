from pathlib import Path
import sys
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page()
    original={'id':'a'*64,'name':'Piano.pdf','status':'completed','total':5,'completed':5}
    revised={'id':'b'*64,'name':'Piano.pdf · reexamined','status':'starting','total':None,'completed':0}
    jobs=[original.copy()]
    calls=[]
    def route(r):
        action=r.request.url.rsplit('/',1)[-1]
        if action=='jobs':return r.fulfill(json={'jobs':jobs})
        calls.append(action)
        if action=='reexamine':jobs.insert(0,revised.copy());return r.fulfill(json=revised)
        if action=='delete':jobs.clear();return r.fulfill(json={**original,'deleted':True})
        if action=='restore':jobs.append(original.copy());return r.fulfill(json=original)
        r.fulfill(status=404,json={'error':'Unexpected request'})
    page.route('**/api/jobs**',route)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/')
    title=page.locator('#title').input_value()
    page.locator('#import-delete').click()
    page.locator('#import-restore').wait_for()
    page.reload()
    page.locator('#import-restore').click()
    page.locator('#import-reexamine').click()
    page.wait_for_function("document.querySelector('#import-job').value==='b'.repeat(64)")
    assert page.locator('#import-reexamine').is_disabled()
    assert page.locator('#import-delete').is_disabled()
    assert page.locator('#title').input_value()==title
    assert calls==['delete','restore','reexamine'],calls
    page.locator('#delete-score').click()
    assert page.locator('#title').input_value()=='Untitled score'
    page.locator('#undo').click()
    assert page.locator('#title').input_value()==title
    assert not errors,errors
    print('PASS: saved import delete/restore across refresh, fresh reexamine action, active-job controls, editor preserved, working-score deletion and Undo.')
    browser.close()
