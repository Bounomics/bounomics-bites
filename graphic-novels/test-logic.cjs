'use strict';
const assert=require('node:assert/strict'),vm=require('vm'),fs=require('fs');
const d=JSON.parse(fs.readFileSync('content.json','utf8'));
for(const s of d.stories){
 assert(s.pages.length>=5);assert(s.vocabulary.length>=1);assert(fs.existsSync(s.vocabularyArt.image));assert(s.vocabulary.every((v,i)=>v.artIndex===i));
 for(const p of s.pages){assert(fs.existsSync(p.image),'Missing '+p.image);assert(p.transcript.length>80);}
 assert(s.qualifications.length);assert(s.characters.length===2);for(const p of s.pages){assert(p.scene&&p.context&&p.transcript.includes('Panel 1')&&p.transcript.includes('Panel 3'));}
}
const nodes=new Map();
class Node {
 constructor(){this.innerHTML='';this.dataset={};this.value='';this.classList={add:()=>{}};}
 querySelectorAll(){return []}
 addEventListener(){} focus(){} insertAdjacentHTML(pos,value){this.innerHTML=value+this.innerHTML}
}
const node=id=>{if(!nodes.has(id))nodes.set(id,new Node);return nodes.get(id)};
const loc={search:'?bite=as-1-1-3&embed=1',href:'https://example.com/graphic-novels/?bite=as-1-1-3&embed=1'};
const context=vm.createContext({console,URLSearchParams,URL,location:loc,document:{getElementById:node,body:node('body'),addEventListener(){},activeElement:null},window:{scrollTo(){}},Image:class{},fetch:async()=>({ok:true,json:async()=>d})});
vm.runInContext(fs.readFileSync('reader.js','utf8'),context);
(async()=>{
 await new Promise(r=>setImmediate(r));
 const html=()=>node('app').innerHTML,run=code=>vm.runInContext(code,context);
 assert.equal(run('steps(active).length'),6);
 for(let n=1;n<=5;n++){assert(html().includes('art/ticket-clear-0'+n+'.webp'));assert(html().includes('Slide '+n+' / 6'));assert(!html().includes('Vocabulary in context'));assert(html().includes('scene-context'));assert(html().includes('character-key'));run('move(1)');}
 assert(html().includes('Vocabulary in context'));assert(html().includes('Slide 6 / 6'));assert.equal((html().match(/class="word"/g)||[]).length,6);assert.equal((html().match(/class="vocab-art"/g)||[]).length,6);assert(html().includes('comic-vocab'));assert(html().includes('ticket-vocab.webp'));assert(html().includes('Read again'));
 const end=html();run('move(1)');assert.equal(html(),end);
 run('move(-1)');assert(html().includes('ticket-clear-05.webp'));run('move(1)');node('next').onclick();assert(html().includes('ticket-clear-01.webp'));
 run('library()');assert(html().includes('The £200 Free Ticket'));run("subject='business';library()");assert(html().includes('No fully illustrated comics'));run("subject='economics';qualification='IGCSE';library()");assert(html().includes('The £200 Free Ticket'));
 console.log('PASS: five consecutive comic pages, vocabulary as the sole final slide, six slides total, no extra activities, back/restart, library filters');
})().catch(e=>{console.error(e);process.exit(1)});
