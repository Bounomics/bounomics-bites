'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
const data=JSON.parse(fs.readFileSync('content.json','utf8'));
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const page=await browser.newPage({viewport:{width:1440,height:960}});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 const base=process.env.TEST_URL||'http://127.0.0.1:8767/graphic-novels/';
 await page.goto(base);await page.locator('.tile').first().waitFor();
 assert.equal(await page.locator('.tile').count(),data.stories.length);
 for(const viewport of [{width:1440,height:960},{width:390,height:844}]){
  await page.setViewportSize(viewport);
  for(const s of data.stories){
   await page.goto(base+'?bite='+encodeURIComponent(s.id)+'&embed=1');
   for(let i=1;i<=5;i++){
    await page.locator('#comicPage img').first().waitFor();
    await page.waitForFunction(()=>[...document.querySelectorAll('#comicPage img')].every(i=>i.complete&&i.naturalWidth>0));
    assert((await page.locator('.reading-meta').textContent()).includes('Slide '+i+' / 6'));
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.locator('#next').click();
   }
   await page.getByRole('heading',{name:'Vocabulary in context'}).waitFor();
   assert.equal(await page.locator('.word').count(),6);assert.equal(await page.locator('.vocab-art img').count(),6);
   await page.waitForFunction(()=>[...document.querySelectorAll('.vocab-art img')].every(i=>i.complete&&i.naturalWidth>0));
   assert((await page.locator('.reading-meta').textContent()).includes('Slide 6 / 6'));assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert(await page.locator('.site-header').isHidden());
   await page.locator('#prev').click();assert((await page.locator('.reading-meta').textContent()).includes('Slide 5 / 6'));
   await page.locator('#next').click();await page.locator('#next').click();assert((await page.locator('.reading-meta').textContent()).includes('Slide 1 / 6'));
  }
 }
 assert.deepEqual(errors,[]);await browser.close();console.log('PASS: all '+data.stories.length+' comics on desktop/mobile, images, order, navigation, no overflow or browser errors');
})().catch(e=>{console.error(e);process.exit(1)});
