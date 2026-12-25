'use strict';
const assert=require('node:assert/strict');
const {Controller,segments}=require('./narration.js'),{stories}=require('./content.json'),fs=require('node:fs');
let active,voices=[],played=[];
global.Audio=class { constructor(src){this.src=src;played.push(this)} play(){active=this;return Promise.resolve()} pause(){if(active===this)active=null} finish(){if(active===this)active=null;this.onended?.()} };
const api={getVoices:()=>[],cancel(){},speak(u){voices.push(u);active=u}};
const hi=[];let advances=0;
for(const s of stories){
 const c=new Controller({api,Utterance:class{constructor(text){this.text=text}},onHighlight:s=>hi.push(s),onAdvance:()=>advances++});
 const item={p:s.pages[0]},parts=segments(s,item);
 assert.equal(parts.length,Object.keys(item.p.recordings).length);
 for(const p of parts){const clip=item.p.recordings[p.target];assert.equal(clip.text,p.text);assert(fs.statSync(clip.src).size>5000);}
 c.load(s,item);c.setPreference('autoplay',false);c.toggle();
 assert.equal(active.src,item.p.recordings[parts[0].target].src);
 assert(c.message.includes('AI voice recording'));
 const first=active;c.toggle();assert.equal(active,null);first.finish();assert.equal(c.index,0);
 c.toggle();c.setPreference('rate',1.15);assert.equal(active.playbackRate,1.15);
 c.replay();assert.equal(c.index,0);
 for(let i=0;i<parts.length;i++){assert.equal(hi.at(-1).target,parts[i].target);active.finish();}
 assert.equal(c.state,'complete');assert.equal(advances,0);
 c.load(s,item);c.toggle();active.onerror();assert.equal(active.text,parts[0].text);active.onend();assert.equal(active.src,item.p.recordings[parts[1].target].src);c.stop();
 c.load(s,{p:s.pages[1]});c.toggle();assert.equal(typeof active.text,'string');c.stop();
 console.log('PASS recorded dialogue, matching captions, speed, pause/replay and fallback:',s.id);
}
