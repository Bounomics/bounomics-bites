'use strict';
const assert=require('node:assert/strict'),vm=require('vm'),fs=require('fs');
const d=JSON.parse(fs.readFileSync('content.json','utf8'));
for(const s of d.stories){
 assert(s.pages.length>=5);assert(s.vocabulary.length>=5);assert(s.questions.length>=3);
 for(const p of s.pages){assert(fs.existsSync(p.image),'Missing '+p.image);assert(p.transcript.length>80);}
 for(const q of s.questions){assert(q.correct>=0&&q.correct<q.options.length);assert.equal(q.feedback.length,q.options.length);}
 assert(s.qualifications.length);
}
const nodes=new Map();
class Node {
 constructor(){this.innerHTML='';this.dataset={};this.value='';this.classList={add:()=>{}};}
 querySelectorAll(sel){return sel==='[data-choice]'?[0,1,2].map(i=>{let n=new Node;n.dataset.choice=String(i);return n}):[]}
 addEventListener(){} focus(){} insertAdjacentHTML(pos,value){this.innerHTML=value+this.innerHTML}
}
const node=id=>{if(!nodes.has(id))nodes.set(id,new Node);return nodes.get(id)};
const loc={search:'?bite=as-1-1-3&embed=1',href:'https://example.com/graphic-novels/?bite=as-1-1-3&embed=1'};
const context=vm.createContext({console,URLSearchParams,URL,location:loc,document:{getElementById:node,body:node('body'),addEventListener(){},activeElement:null},window:{scrollTo(){}},Image:class{},fetch:async()=>({ok:true,json:async()=>d})});
vm.runInContext(fs.readFileSync('reader.js','utf8'),context);
(async()=>{
 await new Promise(r=>setImmediate(r));
 const html=()=>node('app').innerHTML,run=code=>vm.runInContext(code,context);
 assert(html().includes('art/ticket-01.webp'));
 for(let n=1;n<=4;n++){assert(html().includes('art/ticket-0'+n+'.webp'));assert(!html().includes('Vocabulary in context'));run('move(1)');}
 assert(html().includes('Guess the concept'));run('move(1)');assert(html().includes('ticket-05.webp'));run('move(1)');assert(html().includes('Vocabulary in context'));assert.equal((html().match(/class="word"/g)||[]).length,6);
 run('move(1)');assert(html().includes('Opportunity cost'));run('move(1)');assert(html().includes('What was Alex'));const before=html();run('move(1)');assert.equal(html(),before);run('results[0]=0;render()');assert(html().includes('choice wrong'));run('results[0]=1;render();move(1);results[1]=0;move(1);results[2]=1;move(1)');assert(html().includes('3 of 3 practice questions correct'));
 run('library()');assert(html().includes('The £200 Free Ticket'));run("subject='business';library()");assert(html().includes('No fully illustrated comics'));run("subject='economics';qualification='IGCSE';library()");assert(html().includes('The £200 Free Ticket'));console.log('PASS: asset existence, central data, five-page sequence, guess/reveal, vocabulary, summary, question progression and scoring, subject and qualification filters');
})().catch(e=>{console.error(e);process.exit(1)});
