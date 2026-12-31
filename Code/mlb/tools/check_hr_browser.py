"""Browser smoke and cutoff-invariant checks. Requires Python Playwright + Chromium.

Start a static server at the repository mlb directory, then run this script.
"""
import argparse
import json
from pathlib import Path
import tempfile
import sys
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')

parser = argparse.ArgumentParser()
parser.add_argument('--url', default='http://127.0.0.1:8765')
args = parser.parse_args()

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1440, 'height': 1050})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(args.url + '/hr-projections.html?date=2026-07-10')
    page.wait_for_function("document.querySelector('#projectionRows').children.length > 0 || document.querySelector('#status').classList.contains('error')", timeout=90000)
    print('STATUS:', page.locator('#status').inner_text())
    print('ROWS:', page.locator('#projectionRows > tr').count())
    if page.locator('#projectionRows > tr').count() == 0:
        raise AssertionError(page.locator('#status').inner_text())
    print('TOP:', page.locator('#topCards').inner_text()[:1000])
    page.locator('[data-detail="0"]').first.click()
    assert page.locator('#detailDialog').is_visible()
    assert '2026-07-09' in page.locator('#detailBody').inner_text()
    page.locator('#closeDialog').click()
    with page.expect_download() as download:
        page.locator('#exportButton').click()
    payload = json.loads(Path(download.value.path()).read_text(encoding='utf-8'))
    assert payload['result']['through'] == '2026-07-09'
    # No scores/winners from the schedule payload should survive the whitelist.
    context_text = json.dumps(payload['context'])
    assert 'isWinner' not in context_text and 'leagueRecord' not in context_text and 'score' not in context_text
    desktop = Path(tempfile.gettempdir()) / 'mlb-hr-lab-desktop.png'
    page.screenshot(path=str(desktop), full_page=True)
    print('SCREENSHOT:', desktop)
    page.locator('#playerFilter').fill('this player does not exist')
    assert page.locator('#projectionRows > tr').count() == 0
    assert page.locator('#emptyFilter').is_visible()
    page.locator('#playerFilter').fill('')
    page.set_viewport_size({'width': 390, 'height': 844})
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
    mobile = Path(tempfile.gettempdir()) / 'mlb-hr-lab-mobile.png'
    page.screenshot(path=str(mobile), full_page=False)
    print('SCREENSHOT:', mobile)
    # Real snapshot test: recomputing an earlier day after a later one must be identical.
    invariants = page.evaluate('''async (context) => {
      const {buildProjections, validateSnapshot, inferLineup} = await import('./hr-model.js');
      const load = async date => {
        const r = await fetch(`data/hr-projections/2026/${date}.json.gz`);
        return await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json();
      };
      const before = await load(context.date);
      const a = JSON.stringify(buildProjections(before, context));
      const later = await load('2026-08-10');
      buildProjections(later, {...context,date:later.date,rosterDate:later.through,games:[]});
      const b = JSON.stringify(buildProjections(before, context));
      if(a !== b) throw Error('Cross-date contamination');
      const bad = structuredClone(before);
      bad.recentGames.push({date:context.date});
      let rejected=false;
      try { validateSnapshot(bad, context.date); } catch { rejected=true; }
      if(!rejected) throw Error('Future lineup history accepted');
      let mismatch=false;
      try { buildProjections(later, context); } catch { mismatch=true; }
      if(!mismatch) throw Error('Wrong snapshot date accepted');
      // Two catchers split by opponent hand; roster exclusion must beat previous starts.
      const roster=[{id:'1',position:'C'},{id:'2',position:'C'},
        ...['1B','2B','3B','SS','LF','CF','RF','DH'].map((position,i)=>({id:String(i+3),position}))];
      const games=[];
      for(let i=1;i<=8;i++) games.push({date:`2026-07-0${i}`,home:'10',away:'20',
        starters:{'20':{hand:i%2?'L':'R'}},lineups:{'10':[i%2?'1':'2','3','4','5','6','7','8','9','10']}});
      const fixture={metrics:before.metrics,players:{},recentGames:games};
      const left=inferLineup(fixture,roster,'10','L','2026-07-10').players;
      const right=inferLineup(fixture,roster,'10','R','2026-07-10').players;
      if(!left.some(p=>p.id==='1') || !right.some(p=>p.id==='2')) throw Error('Platoon starter missing');
      // Compare selected catcher assignments: the DH can legitimately include the other catcher.
      if(left.find(p=>p.inferredPosition==='C')?.id!=='1' || right.find(p=>p.inferredPosition==='C')?.id!=='2') throw Error('Handedness did not change catcher selection');
      const injured=inferLineup(fixture,roster.filter(p=>p.id!=='1'),'10','L','2026-07-10').players;
      if(injured.some(p=>p.id==='1')) throw Error('Inactive batter leaked into lineup');
      return {deterministic:true,futureRejected:true,wrongDateRejected:true,handedness:true,inactiveExcluded:true};
    }''', payload['context'])
    print('MODEL INVARIANTS:', invariants)
    # Unsupported dates must clear the old board instead of displaying stale projections.
    page.locator('#projectionDate').evaluate("el => { el.removeAttribute('max'); el.value='2027-07-10'; }")
    page.locator('#runButton').click()
    page.wait_for_function("document.querySelector('#status').classList.contains('error')")
    assert not page.locator('#results').is_visible()
    assert 'no complete snapshot' in page.locator('#status').inner_text()
    assert not errors, errors
    browser.close()
    print('PASS: real-data UI, details, export, mobile layout, empty search, replay isolation, and uncovered-date failure.')
