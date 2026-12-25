const assert=require('node:assert/strict'),{chromium}=require('playwright'),{stories}=require('./content.json');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 try{await Promise.all([1440,390].flatMap(width=>stories.map(async s=>{
  const ctx=await browser.newContext({viewport:{width,height:width===390?844:960}}),page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.goto((process.env.TEST_URL||'http://127.0.0.1:8767/graphic-novels/')+'?bite='+s.id+'&embed=1');await page.locator('#playComic').waitFor();
  await page.locator('#playbackRate').selectOption('1.3');await page.locator('#playComic').click();
  await page.waitForFunction(()=>narration.recording?.currentTime>.1,{},{timeout:10000});
  const first=await page.locator('#nowText').innerText();
  await page.locator('#playComic').click();assert.equal(await page.evaluate(()=>narration.state),'paused');
  await page.locator('#replayComic').click();await page.waitForFunction(()=>narration.recording?.currentTime>.1);
  assert.equal(await page.locator('#nowText').innerText(),first);
  await page.waitForFunction(()=>step===1,{},{timeout:55000});
  assert((await page.locator('.reading-meta').innerText()).includes('Slide 2 / 6'));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(errors,[]);console.log('PASS media decode, playback, pause, replay, autoplay:',s.id,width);
  await ctx.close();
 })))}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
