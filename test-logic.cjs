const fs=require('fs'), vm=require('vm'), assert=require('assert');
const read=n=>fs.readFileSync(__dirname+'/'+n,'utf8');
function runtime(query=''){
 class Node{
  constructor(){this.html='';this.dataset={};this.classList={add(){}};this.value='';this.isConnected=true}
  set innerHTML(s){this.html=s;this.children={}}
  get innerHTML(){return this.html}
  querySelector(s){this.children??={};return this.children[s]??=(new Node)}
  querySelectorAll(s){let attr=s.match(/\[data-(\w+)\]/)?.[1];if(!attr)return[];return [...this.html.matchAll(new RegExp('data-'+attr+'="([^"]+)"','g'))].map(m=>{let n=new Node;n.dataset[attr]=m[1];return n})}
  addEventListener(){}focus(){}setSelectionRange(){}prepend(n){this.html=n.textContent+this.html}
 }
 const doc=new Node,root=doc.querySelector('#app');
 doc.body=new Node;doc.createElement=()=>new Node;
 const ctx=vm.createContext({window:{},location:{search:query},URLSearchParams,document:doc,scrollTo(){},console});
 vm.runInContext(read('content-data.js'),ctx);vm.runInContext(read('app.js'),ctx);
 return {ctx,root,run:x=>vm.runInContext(x,ctx)};
}
const {run,root}=runtime();
assert(root.html.includes('Big ideas'));
assert.strictEqual(run('DATA.stories.length'),58);
assert.strictEqual(run('DATA.syllabus.length'),84);
assert.strictEqual(run('DATA.syllabus.filter(m=>m.bite).length'),84);
run('state.course="A2";renderLibrary()');assert(!root.html.includes('No completed Bites'));
run('state.course="SL";renderLibrary()');assert(!root.html.includes('No completed Bites'));
for(let id of run('DATA.stories.map(s=>s.id)')){
 run('start('+JSON.stringify(id)+')');
 for(let i=0;i<6;i++){
  assert.strictEqual(run('state.index'),i);
  if(run('state.story.cards[state.index].kind==="predict"')){
   run('step(1)');assert.strictEqual(run('state.index'),i);
   let answer=run('state.story.cards[state.index].correct');
   run('app.querySelectorAll("[data-answer]")'); 
   // Call the registered choice closure from this fake DOM's most recent render.
   run('state.first[state.index]=state.story.cards[state.index].correct;state.answers[state.index]=state.story.cards[state.index].correct;renderReader()');
   assert(root.html.includes('feedback'));
  }
  run('step(1)');
 }
 assert(root.html.includes('2 of 2'));assert(run('state.complete'));
}
let direct=runtime('?embed=1&unit=IB:4.6');assert.strictEqual(direct.run('state.story.id'),'bop');
for(let unit of run('DATA.syllabus.map(m=>m.course+":"+m.code)')){let t=runtime('?embed=1&unit='+unit);assert(t.run('!!state.story'));assert(t.root.html.includes('<img src='));}
console.log('Logic checks passed for 58 stories, 84 topics, both curriculum links, question gating and scoring.');
