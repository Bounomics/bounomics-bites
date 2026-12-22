"""Real-browser smoke test. Run with python test.py (requires Playwright/Chromium)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os
p=Path(__file__).parent.resolve()
d=json.loads((p/'content.json').read_text())
assert len(d['stories'])==374
assert len(d['syllabus'])==701
assert len({(r['course'],r['code']) for r in d['syllabus']})==len(d['syllabus'])
assert len([r for r in d['syllabus'] if r['course']=='IGCSE'])==158
with sync_playwright() as w:
 browser=w.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1200,'height':850})
 errors=[]; page.on('pageerror',lambda error:errors.append(str(error)))
 base=(p/'index.html').as_uri()
 page.goto(base+'?course=IGCSE')
 assert page.locator('.tile').count()==157
 assert page.get_by_role('button',name='Cambridge IGCSE').get_attribute('aria-pressed')=='true'
 page.locator('#search').fill('3.2.1')
 assert page.locator('.tile').count()>=1
 page.goto(base+'?embed=1&unit=IGCSE:3.2.1')
 assert page.locator('h1').inner_text()=='The pay rise that emptied the shops'
 assert page.locator('.art img').evaluate('(i)=>i.complete && i.naturalWidth>0')
 assert page.locator('#guessAnswer').is_hidden()
 page.locator('#guessReveal').click()
 assert page.locator('#guessAnswer').is_visible()
 page.locator('#revealConcept').click()
 assert page.locator('#storyResolution').is_visible()
 assert page.locator('h1').inner_text()=='Household spending, saving and borrowing'
 page.locator('#beginPractice').click()
 assert page.locator('[data-answer]').count()==3
 page.locator('[data-answer="0"]').click()
 assert page.locator('.feedback').is_visible()
 page.set_viewport_size({'width':375,'height':800})
 page.goto(base+'?embed=1&unit=IGCSE:2.6.2')
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 page.locator('#revealConcept').click()
 assert page.locator('h1').inner_text()=='Calculating PED'
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 page.locator('#beginPractice').click()
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 page.goto(base+'?embed=1&unit=CIE:1.1.1')
 assert "billionaire" in page.locator('h1').inner_text()
 page.goto(base+'?embed=1&unit=IB:4.6')
 assert page.locator('h1').is_visible()
 assert not errors,errors
 browser.close()
print('Desktop/mobile browser and existing embed checks passed.')
