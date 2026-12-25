'use strict';
const assert=require('node:assert/strict'),vm=require('vm'),fs=require('fs');
const d=JSON.parse(fs.readFileSync('content.json','utf8')),q=JSON.parse(fs.readFileSync('production-queue.json','utf8'));
const ids=new Set(d.stories.map(s=>s.id));
assert.equal(ids.size,d.stories.length);assert.equal(q.items.length,q.total);assert.equal(q.total,523);assert.equal(new Set(q.items.map(s=>s.id)).size,523);
assert.deepEqual(q.items.filter(s=>s.status==='illustrated').map(s=>s.id).sort(),[...ids].sort());
function asset(path){assert(fs.existsSync(path),'Missing '+path)}
for(const s of d.stories){
 assert.equal(s.pages.length,5);assert.equal(s.vocabulary.length,6);asset(s.vocabularyArt.image);assert(s.vocabulary.every((v,i)=>v.artIndex===i&&v.definition&&v.example));
 assert(s.qualifications.length);assert(s.characters.length>=2);
 for(const p of s.pages){
  assert(p.scene&&p.context&&p.transcript.includes('Panel 1')&&p.transcript.length>80);
  assert(p.image && !p.panels, 'All published story pages must use fully illustrated comic art');
  if(p.panels){assert.equal(p.panels.length,2);for(const a of p.panels){asset(a.image);assert(a.alt&&a.caption&&a.dialogue.length);assert(a.artIndex>=0&&a.artIndex<a.columns*a.rows);for(const l of a.dialogue){assert(l.speaker&&l.text);assert(Number.isFinite(l.anchor)&&l.anchor>=0&&l.anchor<=100)}}}
  else asset(p.image);
 }
}
class Node{constructor(){this.innerHTML='';this.dataset={};this.value='';this.classList={add:()=>{}}}querySelectorAll(){return []}addEventListener(){}focus(){}insertAdjacentHTML(pos,value){this.innerHTML=value+this.innerHTML}}
async function test(s){
 const nodes=new Map();const node=id=>{if(!nodes.has(id))nodes.set(id,new Node);return nodes.get(id)};
 const loc={search:'?bite='+s.id+'&embed=1',href:'https://example.com/graphic-novels/?bite='+s.id+'&embed=1'};
 const context=vm.createContext({console,URLSearchParams,URL,location:loc,document:{getElementById:node,body:node('body'),addEventListener(){},activeElement:null},window:{scrollTo(){}},Image:class{},fetch:async()=>({ok:true,json:async()=>d})});
 vm.runInContext(fs.readFileSync('reader.js','utf8'),context);await new Promise(r=>setImmediate(r));
 const html=()=>node('app').innerHTML,run=code=>vm.runInContext(code,context);
 assert.equal(run('steps(active).length'),6);
 for(let n=1;n<=5;n++){
  assert(html().includes('Slide '+n+' / 6'));assert(!html().includes('Vocabulary in context'));assert(html().includes('scene-context'));assert(html().includes('character-key'));
  const p=s.pages[n-1];if(p.panels){assert.equal((html().match(/class="story-panel"/g)||[]).length,2);assert(html().includes(p.panels[0].image));assert(html().includes('class="dialogue"'));assert.equal((html().match(/class="speech-balloon"/g)||[]).length,p.panels.reduce((n,a)=>n+a.dialogue.length,0));assert(html().includes('speech-before'));assert(html().includes('speech-after'))}else assert(html().includes(p.image));run('move(1)');
 }
 assert(html().includes('Vocabulary in context'));assert(html().includes('Slide 6 / 6'));assert.equal((html().match(/class="word"/g)||[]).length,6);assert.equal((html().match(/class="vocab-art"/g)||[]).length,6);assert(html().includes(s.vocabularyArt.image));assert(html().includes('Read again'));
 const end=html();run('move(1)');assert.equal(html(),end);run('move(-1)');assert(html().includes('Slide 5 / 6'));run('move(1)');node('next').onclick();assert(html().includes('Slide 1 / 6'));
 run('library()');for(const item of d.stories)assert(html().includes(item.title.replaceAll('&','&amp;').replaceAll("'",'&#39;')));
 run("subject='business';library()");assert(html().includes('The £2 breakfast that sold for £6'));assert(!html().includes('The £200 Free Ticket'));
 run("subject='economics';qualification='IGCSE';library()");assert(html().includes('The £200 Free Ticket'));assert(!html().includes('The £2 breakfast that sold for £6'));
}
(async()=>{for(const s of d.stories)await test(s);console.log('PASS: '+d.stories.length+' complete comics, correct five-page order, labelled panels, six illustrated terms, only vocabulary at end, restart, filtering and 523-item production queue')})().catch(e=>{console.error(e);process.exit(1)});

