const fs=require('fs'), vm=require('vm'), assert=require('assert');
const read=n=>fs.readFileSync(__dirname+'/'+n,'utf8');
function runtime(query=''){
 class Node{
  constructor(){this.html='';this.dataset={};this.style={};this.classList={add(){}};this.value='';this.isConnected=true}
  set innerHTML(s){this.html=s;this.children={}}
  get innerHTML(){return this.html}
  querySelector(s){this.children??={};return this.children[s]??=(new Node)}
  querySelectorAll(s){let attr=s.match(/\[data-(\w+)\]/)?.[1];if(!attr)return[];return [...this.html.matchAll(new RegExp('data-'+attr+'="([^"]+)"','g'))].map(m=>{let n=new Node;n.dataset[attr]=m[1];return n})}
  addEventListener(){}setAttribute(){}focus(){}setSelectionRange(){}prepend(n){this.html=n.textContent+this.html}
 }
 const doc=new Node,root=doc.querySelector('#app');
 doc.body=new Node;doc.createElement=()=>new Node;
 const ctx=vm.createContext({window:{},location:{search:query},URLSearchParams,document:doc,scrollTo(){},console});
 vm.runInContext(read('content-data.js'),ctx);vm.runInContext(read('app.js'),ctx);
 return {ctx,root,run:x=>vm.runInContext(x,ctx)};
}

const {run,root}=runtime();
assert(root.html.includes('Business, one story at a time.'));
const data=JSON.parse(read('content.json'));
assert.strictEqual(data.stories.length,149);
assert.strictEqual(data.syllabus.length,258);
for(const [course,count] of [['CIE',116],['IGCSE',61],['IB',37]])assert.strictEqual(data.syllabus.filter(r=>r.course===course&&!r.focus&&!r.code.startsWith('tool-')).length,count);
assert.strictEqual(data.syllabus.filter(r=>r.code.startsWith('tool-')).length,15);
assert.strictEqual(new Set(data.stories.map(s=>[s.photo.file,s.photo.row,s.photo.column].join(':'))).size,149);
const path=require('path');
const norm=v=>' '+String(v).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ';
for(const s of data.stories){
 assert(s.closingQuestion.endsWith('?'));
 for(const t of [s.title,s.description,s.closingQuestion,...s.narrative])assert(!norm(t).includes(norm(s.topic)),s.id+' spoiler: '+t);
 const local=path.join(__dirname,s.photo.file);
 assert(fs.existsSync(local)||fs.existsSync(path.join(__dirname,'../bounomics-bites-hook-draft',s.photo.file.replace('../',''))),s.photo.file);
 run('start('+JSON.stringify(s.id)+')');
 assert.strictEqual(run('state.stage'),'story');assert.strictEqual(run('storyScenes(state.story).length'),3);
 assert(!root.html.includes('guessReveal'));
 for(let i=1;i<3;i++){root.querySelector('#nextScene').onclick();assert.strictEqual(run('state.sceneIndex'),i);assert(!root.html.includes('conceptSummary'));}
 assert(root.html.includes('guessReveal'));assert(root.html.includes('closingQuestion'));assert(root.html.includes('<img src='));
 root.querySelector('#guessReveal').onclick();assert.strictEqual(root.querySelector('#guessAnswer').textContent,s.topic);
 root.querySelector('#guessReveal').onclick();assert(root.querySelector('#guessAnswer').hidden);
 root.querySelector('#revealConcept').onclick();assert.strictEqual(run('state.stage'),'summary');
 assert(root.html.includes('storyResolution'));assert(root.html.includes('Key takeaway'));
 root.querySelector('#beginPractice').onclick();assert.strictEqual(run('state.stage'),'practice');
 run('step(1)');assert.strictEqual(run('state.index'),0);
 run('state.first[0]=questions(state.story)[0].correct;state.answers[0]=questions(state.story)[0].correct;renderPractice()');
 assert(root.html.includes('feedback'));run('step(1)');assert(root.html.includes('Think deeper'));run('step(1)');assert(root.html.includes('1 / 1'));
}
for(const row of data.syllabus){const t=runtime('?embed=1&unit='+row.course+':'+row.code);assert.strictEqual(t.run('state.story.id'),row.bite);assert(t.root.html.includes('<img src='));}
for(const course of ['IGCSE','AS','A2','SL','HL','CIE','IB']){
 const t=runtime('?course='+course);
 const expected=t.run('Array.from(new Set(DATA.syllabus.filter(matchCourse).map(m=>m.bite)))');
 const actual=[...t.root.html.matchAll(/<button class="tile" data-id="([^"]+)"/g)].map(m=>m[1]);
 assert.deepStrictEqual(actual,Array.from(expected),course+' tile order');
}
const audioTest=runtime('?embed=1&unit=CIE:5.3.1');
audioTest.run(`window.spoken=[];window.calls=[];window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
window.speechSynthesis={getVoices:()=>[],cancel:()=>window.calls.push('cancel'),speak:u=>window.spoken.push(u),pause:()=>window.calls.push('pause'),resume:()=>window.calls.push('resume')};state.rate=0.8;`);
audioTest.root.querySelector('#audio').onclick();
assert(audioTest.run('state.playing'));audioTest.run('for(let i=0;state.sceneIndex===0&&i<30;i++)window.spoken.at(-1).onend()');assert.strictEqual(audioTest.run('state.sceneIndex'),1);
audioTest.run('for(let i=0;state.playing&&i<100;i++)window.spoken.at(-1).onend()');assert(audioTest.run('!state.playing && state.stage==="story" && state.sceneIndex===2'));
const prior=audioTest.run('window.spoken.length');
audioTest.root.querySelector('#revealConcept').onclick();assert.strictEqual(audioTest.run('window.spoken.length'),prior+1);
assert(audioTest.run('state.playing && state.stage==="summary"'));assert.strictEqual(audioTest.run('window.spoken.at(-1).lang'),'en-GB');
audioTest.root.querySelector('#audio').onclick();assert(audioTest.run('state.paused'));audioTest.root.querySelector('#audio').onclick();assert(!audioTest.run('state.paused'));
audioTest.root.querySelector('#beginPractice').onclick();assert(!audioTest.run('state.playing'));
console.log('PASS: 149 multi-scene stories, 258 links, concept reveal, practice and scoring, qualification ordering, 149 unique photo tiles, simulated narration continuity.');
