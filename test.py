from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os
p=Path(__file__).parent.resolve()
d=json.loads((p/'content.json').read_text())
assert len(d['stories'])==58
assert len({(r['course'],r['code']) for r in d['syllabus']})==len(d['syllabus'])
assert len([r for r in d['syllabus'] if r['course']=='CIE'])==53
assert len([r for r in d['syllabus'] if r['course']=='IB'])==31
for s in d['stories']:
 assert len(s['cards'])==6
 for c in s['cards']:
  if c['kind']=='predict': assert 0<=c['correct']<len(c['options'])==len(c['feedback'])
 for r in s['refs']: assert any(x['course']+':'+x['code']==r and x['bite']==s['id'] for x in d['syllabus'])
with sync_playwright() as w:
 browser=w.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1200,'height':850})
 errors=[];page.on('pageerror',lambda error: errors.append(str(error)))
 page.goto((p/'index.html').as_uri());page.wait_for_selector('.tile')
 assert page.locator('.tile').count()>08
 page.screenshot(path=str(p.parent/'library-preview.png'))
 page.get_by_role('button',name='A2',exact=True).click()
 assert page.locator('.tile').count()>0
 page.get_by_role('button',name='IB SL',exact=True).click()
 assert page.locator('.tile').count()>0
 page.locator('#search').fill('impossible to find')
 assert page.locator('.tile').count()==1
 page.locator('#search').fill('')
 for s in d['stories']:
  page.goto((p/'index.html').as_uri()+'?embed=1&bite='+s['id'])
  assert page.locator('h1').inner_text()==s['title']
  for i,c in enumerate(s['cards']):
   if c['kind']=='predict':
    assert page.locator('#next').is_disabled()
    page.locator('[data-answer="'+str(c['correct'])+'"]').click()
    assert page.locator('.feedback').is_visible()
   if i==0 and s['id']=='scarcity':page.screenshot(path=str(p.parent/'reader-preview.png'))
   page.locator('#next').click()
  assert '2 of 2' in page.locator('.completion').inner_text()
  page.locator('#review').click()
  assert page.locator('h1').inner_text()==s['title']
 page.goto((p/'index.html').as_uri()+'?embed=1&unit=IB:4.6')
 assert 'British promise' in page.locator('h1').inner_text()
 page.set_viewport_size({'width':375,'height':800})
 page.screenshot(path=str(p.parent/'mobile-preview.png'))
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 page.locator('#next').click();page.locator('#next').click()
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 page.screenshot(path=str(p.parent/'mobile-question.png'))
 page.goto((p.parent/'Bounomics_Bites_Preview.html').as_uri())
 assert page.locator('.tile').count()>0
 assert not errors,errors
 browser.close()
print('All validation and browser checks passed:',len(d['syllabus']),'syllabus entries')
