from pathlib import Path
import sys
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'.runtime/test-tools'))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/')
    ids=page.evaluate('''()=>{
      const s=Music.demo(),m=s.parts[0].measures[0];
      m.notes=[Music.note('C',4,.5,1),Music.note('D',4,.75,1.5),Music.note('E',4,.25,2.25),{...Music.note('F',4,.25,1.5),grace:true},{...Music.note('G',4,.25,2.25),grace:true},Music.note('A',4,1,2.5),{...Music.note('C',3,2,0),staff:'2',voice:'2'}];
      s.parts[0].measures=[m];replaceScore(s,'Triplet test');window.beforeTriplet=JSON.stringify(score);window.untouched=JSON.stringify(measure().notes.slice(3));return measure().notes.slice(0,3).map(n=>n.id);
    }''')
    for id in ids:
        page.locator(f'[data-id="{id}"]').click(modifiers=['Control'])
    assert page.locator('.range-selected').count()==3
    page.locator('#triplet-range').click()
    # Each note keeps its written length and dots, scaled 2/3 inside one 3:2 group (eighth, dotted eighth, sixteenth).
    assert page.evaluate('measure().notes.slice(0,3).every((n,i)=>Math.abs(n.start-[1,4/3,11/6][i])<1e-8&&Math.abs(n.duration-[1/3,1/2,1/6][i])<1e-8&&n.tuplet.actual===3)')
    assert page.evaluate('JSON.stringify(measure().notes.slice(3))===untouched')
    assert page.evaluate('Music.tupletGroups(measure()).some(g=>g.length===3)')
    assert page.evaluate('Music.parseXML(Music.exportXML(score)).parts[0].measures[0].notes.filter(n=>n.tuplet?.actual===3).length===3')
    assert page.locator('#triplet-range').inner_text()=='Selection → regular notes'
    page.evaluate('window.tripletVersion=JSON.stringify(score)')
    page.locator('#triplet-range').click()
    assert page.evaluate('measure().notes.slice(0,3).every((n,i)=>n.duration===[.5,.75,.25][i]&&n.start===[1,1.5,2.25][i]&&!Music.tuplet(n))')
    assert page.evaluate('JSON.stringify(measure().notes.slice(3))===untouched')
    assert page.evaluate('Music.parseXML(Music.exportXML(score)).parts[0].measures[0].notes.every(n=>!Music.tuplet(n))')
    page.locator('#undo').click()
    assert page.evaluate('JSON.stringify(score)===tripletVersion')
    page.locator('#undo').click()
    assert page.evaluate('JSON.stringify(score)===beforeTriplet')
    # Shift-range may contain ornaments: conversion must leave them untouched.
    page.evaluate('clearRange()')
    for id in [ids[0],ids[2]]:
        page.locator(f'[data-id="{id}"]').click(modifiers=['Shift'])
    page.locator('#triplet-range').click()
    assert page.evaluate('JSON.stringify(measure().notes.slice(3))===untouched')
    assert not errors,errors
    print('PASS: mixed lengths become one triplet; Ctrl/Shift selection, grace and other notes unchanged, grouping, XML and Undo')
    browser.close()
