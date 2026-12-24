'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const page=await browser.newPage({viewport:{width:1440,height:960}});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 const base=process.env.TEST_URL||'http://127.0.0.1:8767/graphic-novels/';
 await page.goto(base);
 await page.locator('.tile').waitFor();
 assert.equal(await page.locator('.tile').count(),1);
 await page.locator('.tile').click();
 const img=page.locator('#comicPage img');
 for(let i=1;i<=5;i++){
  await img.waitFor();await page.waitForFunction(()=>{const i=document.querySelector('#comicPage img');return i?.complete&&i.naturalWidth>0});
  assert.equal(await img.getAttribute('src'),'art/ticket-clear-0'+i+'.webp');
  assert((await page.locator('.reading-meta').textContent()).includes('Slide '+i+' / 6'));
  await page.locator('#next').click();
 }
 await page.getByRole('heading',{name:'Vocabulary in context'}).waitFor();
 assert.equal(await page.locator('.word').count(),6);assert.equal(await page.locator('.vocab-art img').count(),6);await page.waitForFunction(()=>[...document.querySelectorAll('.vocab-art img')].every(i=>i.complete&&i.naturalWidth>0));
 assert((await page.locator('.reading-meta').textContent()).includes('Slide 6 / 6'));
 assert((await page.locator('#next').textContent()).includes('Read again'));
 await page.locator('#prev').click();assert.equal(await img.getAttribute('src'),'art/ticket-clear-05.webp');
 await page.locator('#next').click();await page.locator('#next').click();assert.equal(await img.getAttribute('src'),'art/ticket-clear-01.webp');
 await page.setViewportSize({width:390,height:844});await page.goto(base+'?bite=as-1-1-3&embed=1');await img.waitFor();
 assert(await page.locator('.site-header').isHidden());assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);
 await browser.close();console.log('PASS: five uninterrupted pages, vocabulary only at the end, restart, mobile embed and no browser errors');
})().catch(e=>{console.error(e);process.exit(1)});
