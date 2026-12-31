"""Real multi-date UI/results checks. Run with the MLB folder served on port 8765."""
import json
import sys
import tempfile
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')
BASE = 'http://127.0.0.1:8765'


def export(page):
    with page.expect_download() as download:
        page.locator('#exportButton').click()
    return json.loads(Path(download.value.path()).read_text(encoding='utf-8'))


def ready(page, date):
    page.wait_for_function('''date => {
      const status=document.querySelector('#status');
      if(status.classList.contains('error')) throw Error(status.textContent);
      const banner=document.querySelector('#cutoffBanner').textContent;
      return banner.includes('Projecting') && banner.includes(date)
        && !document.querySelector('#runButton').disabled;
    }''', arg=date, timeout=90000)


with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1540, 'height': 1100})
    errors, result_requests = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: result_requests.append(r.url) if '/boxscore' in r.url else None)
    page.goto(BASE + '/hr-projections.html')
    ready(page, '2026-09-27')
    assert page.locator('#projectionDate').input_value() == '2026-09-27'
    assert not result_requests, 'Actual results were fetched before reveal'
    print('PASS default: 2026-09-27,', page.locator('#projectionRows > tr').count(), 'hitters')
    for date in ['2026-04-15', '2026-07-10', '2026-09-27']:
        # No submit click: reproduce the user's date-entry flow.
        page.locator('#projectionDate').fill(date)
        page.locator('#projectionDate').press('Tab')
        ready(page, date)
        before = export(page)
        assert before['result']['date'] == date
        assert before['result']['through'] < date
        assert len(before['result']['rows']) > 0
        assert not page.locator('#outcomeSummary').is_visible()
        assert page.locator('#projectionRows > tr').first.bounding_box()['height'] >= 130
        assert page.locator('.pitcher-cell').first.locator('.statgrid .st:visible').count() == 32
        assert page.locator('.hitter-cell').first.locator('.statgrid .st:visible').count() == 32
        assert page.locator('#projectionRows > tr').first.locator('[data-pick]').count() == 4
        original = json.dumps(before['result'], sort_keys=True)
        page.locator('#revealButton').click()
        page.wait_for_function("document.querySelector('#revealButton').textContent==='Hide actual results'", timeout=90000)
        after = export(page)
        assert json.dumps(after['result'], sort_keys=True) == original, 'Reveal changed the projection'
        assert after['outcomes']
        # Compare one displayed player against the source boxscore independently.
        checked = False
        for row in after['result']['rows']:
            game = after['outcomes'].get(row['gameId'], {})
            actual = game.get('players', {}).get(row['id'])
            if not game.get('final') or not actual or actual['pa'] == 0:
                continue
            with urllib.request.urlopen(f"https://statsapi.mlb.com/api/v1/game/{row['gameId']}/boxscore",timeout=30) as response:
                box = json.load(response)
            source = box['teams'][row['side']]['players']['ID'+row['id']]['stats']['batting']
            assert actual['hr'] == source['homeRuns']
            assert actual['hits'] == source['hits']
            assert actual['pa'] == source['plateAppearances']
            checked = True
            break
        assert checked, 'No final result could be verified'
        print(date, 'PASS auto-load / source-checked reveal / unchanged estimates;', len(after['result']['rows']), 'hitters;', page.locator('#loadTime').inner_text())
        page.locator('#revealButton').click()
        assert not page.locator('#outcomeSummary').is_visible()
        page.locator('#revealButton').click()
        assert page.locator('#outcomeSummary').is_visible()
    # Results reset on date change, including an off day.
    page.locator('#projectionDate').fill('2026-07-14')
    page.locator('#projectionDate').press('Tab')
    ready(page, '2026-07-14')
    assert page.locator('#projectionRows > tr').count() == 0
    assert 'No regular-season games' in page.locator('#status').inner_text()
    assert not page.locator('#outcomeSummary').is_visible()
    # Unsupported year must explain the problem rather than native validation blocking submit.
    page.locator('#projectionDate').fill('2025-07-10')
    page.locator('#runButton').click()
    page.wait_for_function("document.querySelector('#status').classList.contains('error')")
    assert 'Available dates' in page.locator('#status').inner_text()
    assert not page.locator('#results').is_visible()
    page.locator('#seasonEndButton').click()
    ready(page, '2026-09-27')
    assert not page.locator('#outcomeSummary').is_visible()
    # Missing outcomes / DNP / doubleheader games must remain distinct.
    tests = page.evaluate('''async () => {
      const {normalizeOutcome,outcomeFor,summarizeOutcomes}=await import('./hr-outcomes.js');
      const box={teams:{home:{players:{ID1:{person:{id:1,fullName:'Hitter'},battingOrder:'100',stats:{batting:{plateAppearances:4,atBats:4,hits:2,homeRuns:1,gamesPlayed:1}}}}}}};
      const first=normalizeOutcome(box,{abstractGameState:'Final',detailedState:'Final'});
      const rows=[{id:'1',gameId:'10'},{id:'1',gameId:'11'},{id:'2',gameId:'10'}];
      const outcomes={'10':first,'11':{error:'Unavailable'}};
      if(outcomeFor(rows[0],outcomes).kind!=='hr') throw Error('HR missing');
      if(outcomeFor(rows[1],outcomes).kind!=='unavailable') throw Error('Doubleheader results crossed games');
      if(outcomeFor(rows[2],outcomes).kind!=='dnp') throw Error('DNP recorded as zero HR');
      const summary=summarizeOutcomes(rows,outcomes);
      if(summary.eligible!==1 || summary.hitters!==1 || summary.didNotBat!==1 || summary.unavailable!==1) throw Error('Bad outcome denominators');
      const pre=normalizeOutcome(box,{abstractGameState:'Preview',detailedState:'Scheduled'});
      if(outcomeFor(rows[0],{'10':pre}).kind!=='pending') throw Error('Unplayed counted as result');
      return 'PASS result states, denominators, and doubleheader identity';
    }''')
    print(tests)
    page.locator('#revealButton').click()
    page.wait_for_function("document.querySelector('#revealButton').textContent==='Hide actual results'", timeout=90000)
    page.locator('.table-toolbar').scroll_into_view_if_needed()
    desktop = Path(tempfile.gettempdir()) / 'hr-replay-desktop.png'
    page.screenshot(path=str(desktop))
    page.set_viewport_size({'width':390,'height':1000})
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
    page.locator('#projectionRows > tr').first.scroll_into_view_if_needed()
    mobile=Path(tempfile.gettempdir()) / 'hr-replay-mobile.png'
    page.screenshot(path=str(mobile))
    print('Screenshots:',desktop,mobile)
    assert not errors, errors
    browser.close()
    print('PASS all historical replay checks')
