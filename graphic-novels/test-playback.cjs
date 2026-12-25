'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright'),data=JSON.parse(fs.readFileSync('content.json','utf8'));
const base=process.env.TEST_URL||'http://127.0.0.1:8767/graphic-novels/';
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 for(const viewport of [{width:1440,height:960},{width:390,height:844}]){
  for(const story of data.stories){
   const context=await browser.newContext({viewport});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
   await page.addInitScript(()=>{
    // Exercise the browser-voice fallback independently of pre-recorded narration.
    Object.defineProperty(window,'Audio',{value:undefined});
    const voices=[{name:'UK Sonia Natural',lang:'en-GB',voiceURI:'sonia'},{name:'UK Ryan Natural',lang:'en-GB',voiceURI:'ryan'},{name:'UK Libby',lang:'en-GB',voiceURI:'libby'},{name:'UK George',lang:'en-GB',voiceURI:'george'}];
    let current=null;const log=[];const utterances=[];
    Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}}});
    const api={getVoices:()=>voices,speak:u=>{current=u;utterances.push(u);log.push({text:u.text,voice:u.voice?.voiceURI,pitch:u.pitch,rate:u.rate,lang:u.lang});u.onstart?.()},cancel:()=>{current=null}};
    Object.defineProperty(window,'speechSynthesis',{value:api});
    window.mockSpeech={log,finish:()=>{const u=current;current=null;u?.onend?.()},stale:()=>utterances[0]?.onend?.(),active:()=>!!current,fail:()=>{const u=current;current=null;u?.onerror?.({error:'voice-unavailable'})}};
   });
   await page.clock.install();await page.goto(base+'?bite='+encodeURIComponent(story.id)+'&embed=1');await page.locator('#playComic').waitFor();
   assert(await page.locator('#audioToggle').isChecked());assert(await page.locator('#autoplayToggle').isChecked());
   assert.equal(await page.locator('.reading-meta').innerText(),'Comic page 1 of 5\nSlide 1 / 6');
   assert.equal(await page.evaluate(()=>mockSpeech.log.length),0,'No playback before gesture');
   const overflow=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Horizontal overflow');
   await overflow();await page.locator('#playComic').click();
   assert(await page.locator('#nowReading').isVisible());assert(await page.locator('#playComic').innerText().then(s=>s.includes('Pause')));
   assert(await page.locator('.speaking').count()>0);await page.screenshot({path:'/tmp/bounomics-active-'+story.id+'-'+viewport.width+'.png'});
   const first=await page.locator('#nowText').innerText();
   await page.locator('#playComic').click();assert(!(await page.evaluate(()=>mockSpeech.active())));await page.evaluate(()=>mockSpeech.stale());
   assert.equal(await page.locator('#nowText').innerText(),first,'Stale completion must not advance paused narration');
   await page.locator('#playComic').click();assert.equal(await page.locator('#nowText').innerText(),first);
   await page.locator('#playbackRate').selectOption('1.15');assert.equal(await page.evaluate(()=>mockSpeech.log.at(-1).rate),1.15);
   await page.locator('#replayComic').click();assert.equal(await page.locator('#nowText').innerText(),first);
   await page.locator('#autoplayToggle').uncheck();
   // Finish a whole page via events; autoplay disabled means it must not advance.
   for(let i=0;i<30&&await page.evaluate(()=>mockSpeech.active());i++)await page.evaluate(()=>mockSpeech.finish());
   await page.clock.runFor(1300);assert((await page.locator('.reading-meta').innerText()).includes('Slide 1 / 6'));
   assert((await page.locator('#playbackStatus').innerText()).includes('Slide complete'));
   const log=await page.evaluate(()=>mockSpeech.log);
   assert(new Set(log.map(v=>v.voice+':'+v.pitch)).size>=2,'Different characters need distinct voices or pitch');
   assert(log.every(x=>x.lang==='en-GB'));
   // Independent toggles: audio off, autoplay on uses timed reading.
   await page.locator('#audioToggle').uncheck();await page.locator('#autoplayToggle').check();await page.locator('#replayComic').click();
   assert(!(await page.evaluate(()=>mockSpeech.active())));
   assert((await page.locator('#playbackStatus').innerText()).includes('silently'));
   await page.clock.runFor(2000);await page.locator('#playComic').click();
   assert((await page.locator('#playbackStatus').innerText()).includes('Paused'));await page.clock.runFor(200000);
   assert((await page.locator('.reading-meta').innerText()).includes('Slide 1 / 6'));
   // Complete the silently timed slide, then verify manual mode and persistence.
   await page.locator('#replayComic').click();
   const silentMs=await page.evaluate(()=>narration.parts.reduce((n,p)=>n+ComicNarration.estimate(p.text,narration.prefs.rate),0));
   await page.clock.runFor(silentMs+1150);assert((await page.locator('.reading-meta').innerText()).includes('Slide 2 / 6'));
   await page.locator('#autoplayToggle').uncheck();assert(await page.locator('#playComic').isDisabled());
   await page.locator('#autoplayToggle').check();
   // Reload should preserve independent settings and speed, but not start automatically.
   await page.reload();await page.locator('#playComic').waitFor();
   assert(!(await page.locator('#audioToggle').isChecked()));assert(await page.locator('#autoplayToggle').isChecked());assert.equal(await page.locator('#playbackRate').inputValue(),'1.15');assert.equal(await page.evaluate(()=>mockSpeech.log.length),0);
   await page.locator('#audioToggle').check();await page.locator('#playComic').click();
   // Device speech failure falls back to timed reading; a subsequent replay retries.
   await page.evaluate(()=>mockSpeech.fail());assert((await page.locator('#playbackStatus').innerText()).includes('Speech unavailable'));await page.locator('#replayComic').click();
   // All six slides advance only after last utterance and stop on vocabulary.
   for(let slide=1;slide<=6;slide++){
    assert((await page.locator('.reading-meta').innerText()).includes('Slide '+slide+' / 6'));await overflow();
    if(slide<=5){await page.waitForFunction(()=>[...document.querySelectorAll('#comicPage img')].every(i=>i.complete&&i.naturalWidth>0));}
    else {assert.equal(await page.locator('.word').count(),6);assert(await page.locator('.word.speaking').count()>0);await page.waitForFunction(()=>[...document.querySelectorAll('.vocab-art img')].every(i=>i.complete&&i.naturalWidth>0))}
    for(let i=0;i<40&&await page.evaluate(()=>mockSpeech.active());i++){assert(await page.locator('#nowReading').isVisible());await page.evaluate(()=>mockSpeech.finish())}
    await page.clock.runFor(1200);
   }
   assert((await page.locator('#playbackStatus').innerText()).includes('Comic complete'));assert((await page.locator('.reading-meta').innerText()).includes('Slide 6 / 6'));
   await page.locator('#next').click();assert((await page.locator('.reading-meta').innerText()).includes('Slide 1 / 6'));assert(!await page.evaluate(()=>mockSpeech.active()));
   assert.deepEqual(errors,[]);
   await page.screenshot({path:'/tmp/bounomics-'+story.id+'-'+viewport.width+'.png',fullPage:false});
   console.log('PASS',story.id,viewport.width+'px',': audio events, voices, highlights, pause/replay, speed, settings, silent/failure fallback, all six slides, no overflow');
   await context.close()
  }
 }
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)});
