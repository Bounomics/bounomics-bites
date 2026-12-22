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
assert(root.html.includes('Economics, one story at a time.'));
assert.strictEqual(run('DATA.stories.length'),374);
assert.strictEqual(run('DATA.syllabus.length'),701);
assert.strictEqual(run('DATA.syllabus.filter(m=>m.bite).length'),701);
run('state.course="IGCSE";renderLibrary()');assert(root.html.includes('157 available'));assert(root.html.includes('Cambridge IGCSE'));assert.strictEqual(run('DATA.syllabus.filter(m=>m.course==="IGCSE").length'),158);
let igcse=runtime('?embed=1&unit=IGCSE:3.2.1');assert.strictEqual(igcse.run('state.course'),'IGCSE');assert.strictEqual(igcse.run('state.story.id'),'igcse-3-2-1');
run('state.course="A2";renderLibrary()');assert(!root.html.includes('No completed Bites'));
run('state.course="SL";renderLibrary()');assert(!root.html.includes('No completed Bites'));
for(let id of run('DATA.stories.map(s=>s.id)')){
 run('start('+JSON.stringify(id)+')');
 assert.strictEqual(run('state.stage'),'story');
 assert(run('state.story.narrative.length>=2'));
 const story=JSON.parse(run('JSON.stringify(state.story)'));
 assert(story.summary.followOn.split(/\s+/).length>=15);
 assert(!root.html.includes('storyResolution'));
 assert(!run('narrativeParts(state.story).join(" ").includes(state.story.summary.followOn)'));

 const norm=v=>String(v).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const topic=' '+norm(story.summary.title)+' ';
 for(const passage of [story.title,story.description,story.hook,story.closingQuestion,...story.narrative]){
  assert(!(' '+norm(passage)+' ').includes(topic),'Premature concept label: '+story.id+' '+passage);
 }

 assert(!root.html.includes('conceptSummary'));assert(!root.html.includes('beginPractice'));
 const count=run('storyScenes(state.story).length');
 assert(count>=3&&count<=6);
 assert.strictEqual(run('storyScenes(state.story).flatMap(s=>s.paragraphs).join("\\n")'),story.narrative.join('\n'));
 assert(root.html.includes('Scene 1 of '+count));
 assert(!root.html.includes('guessReveal'));assert(!root.html.includes('revealConcept'));
 for(let i=1;i<count;i++){
  root.querySelector('#nextScene').onclick();
  assert.strictEqual(run('state.sceneIndex'),i);
  assert(root.html.includes('Scene '+(i+1)+' of '+count));
  assert(!root.html.includes('conceptSummary'));
 }
 assert(root.html.includes('revealConcept'));
 root.querySelector('#prevScene').onclick();assert.strictEqual(run('state.sceneIndex'),count-2);root.querySelector('#nextScene').onclick();
 assert(run('state.story.closingQuestion.endsWith("?")'));assert(root.html.includes('id="closingQuestion"'));assert(root.html.indexOf('closingQuestion')<root.html.indexOf('revealConcept'));assert(run('narrativeParts(state.story).at(-1)===state.story.closingQuestion'));
 assert(!run('narrativeParts(state.story).join(" ").includes(state.story.summary.explanation)'));
 assert(root.html.includes('<img src='));
 assert(root.html.includes('id="guessReveal" aria-expanded="false" aria-controls="guessAnswer"'));
 assert(root.html.includes('id="guessAnswer" class="guess-answer" role="status" aria-live="polite" hidden></p>'));
 const guessButton=root.querySelector('#guessReveal'),guessAnswer=root.querySelector('#guessAnswer');
 guessButton.onclick();
 assert.strictEqual(guessAnswer.hidden,false);
 assert.strictEqual(guessAnswer.textContent,run('state.story.summary.title'));
 assert.strictEqual(run('state.stage'),'story');
 assert.strictEqual(guessButton.textContent,'Hide answer');
 guessButton.onclick();
 assert.strictEqual(guessAnswer.hidden,true);
 assert.strictEqual(guessAnswer.textContent,'');
 assert.strictEqual(guessButton.textContent,'Reveal answer');
 assert(!root.html.includes('data-answer='));
 assert(run('narrativeParts(state.story).length>=2'));
 root.querySelector('#revealConcept').onclick();
 assert.strictEqual(run('state.stage'),'summary');
 assert(root.html.includes('storyResolution'));
 assert(root.html.indexOf('storyResolution')<root.html.indexOf('<h1>'));
 assert.strictEqual(run('summaryPassages(state.story)[0]'),story.summary.followOn);
 assert(run('narrativeParts(state.story).join(" ").startsWith(state.story.summary.followOn)'));
 assert(root.html.includes('conceptSummary'));assert(!root.html.includes('guessReveal'));assert(root.html.includes('Key takeaway'));assert(!root.html.includes('storyPara0'));assert(!root.html.includes('data-answer='));
 assert(run('narrativeParts(state.story).join(" ").includes(state.story.summary.takeaway)'));
 root.querySelector('#backLibrary').onclick();assert.strictEqual(run('state.stage'),'story');assert(!root.html.includes('conceptSummary'));
 root.querySelector('#revealConcept').onclick();
 root.querySelector('#beginPractice').onclick();
 assert.strictEqual(run('state.stage'),'practice');
 root.querySelector('#storyBack').onclick();assert.strictEqual(run('state.stage'),'summary');root.querySelector('#beginPractice').onclick();
 for(let i=0;i<2;i++){
  assert.strictEqual(run('state.index'),i);
  run('step(1)');assert.strictEqual(run('state.index'),i);
  run('state.first[state.index]=questions(state.story)[state.index].correct;state.answers[state.index]=questions(state.story)[state.index].correct;renderPractice()');
  assert(root.html.includes('feedback'));
  run('step(1)');
 }
 assert(root.html.includes('Think deeper'));run('step(1)');
 assert(root.html.includes('2 / 2'));assert(run('state.complete'));
}
let direct=runtime('?embed=1&unit=IB:4.6');assert.strictEqual(direct.run('state.story.id'),'a2-11-1-1');
for(let unit of run('DATA.syllabus.map(m=>m.course+":"+m.code)')){let t=runtime('?embed=1&unit='+unit);assert(t.run('!!state.story'));assert(t.root.html.includes('<img src='));}
assert.strictEqual(run('DATA.syllabus.filter(m=>m.level==="AS"&&!m.focus).length'),131);
assert.strictEqual(run('DATA.syllabus.filter(m=>m.level==="A2"&&!m.focus).length'),122);
assert.strictEqual(run('DATA.syllabus.filter(m=>m.course==="IB"&&!m.focus).length'),206);
for(let [alias,id] of Object.entries(run('DATA.aliases'))){let t=runtime('?embed=1&'+(alias.includes(':')?'unit':'bite')+'='+alias);assert.strictEqual(t.run('state.story.id'),id);}
let subsection=runtime('?embed=1&unit=CIE:6.4.5');assert.strictEqual(subsection.run('state.story.id'),'as-6-4-5');
// Simulate browser speech to verify that the click begins the story-specific
// explanation immediately, supports pause/resume, and stops on navigation.
const audioTest=runtime('?embed=1&unit=CIE:1.1.1');
audioTest.run(`window.spoken=[];window.calls=[];window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
window.speechSynthesis={getVoices:()=>[],cancel:()=>window.calls.push('cancel'),speak:u=>window.spoken.push(u),pause:()=>window.calls.push('pause'),resume:()=>window.calls.push('resume')};
state.rate=0.8;`);
audioTest.root.querySelector('#audio').onclick();
assert(audioTest.run('state.playing'));
assert(audioTest.run('window.spoken.at(-1).text.includes("billionaire")'));
// Finish the first narration: it must advance automatically to the next scene.
 audioTest.run('for(let i=0;state.sceneIndex===0&&i<30;i++)window.spoken.at(-1).onend()');
 assert.strictEqual(audioTest.run('state.sceneIndex'),1);
 audioTest.run('for(let i=0;state.playing&&i<100;i++)window.spoken.at(-1).onend()');
 assert(audioTest.run('!state.playing && state.stage==="story" && state.sceneIndex===storyScenes(state.story).length-1'));
 const prior=audioTest.run('window.spoken.length');
audioTest.root.querySelector('#revealConcept').onclick();
assert.strictEqual(audioTest.run('window.spoken.length'),prior+1);
assert(audioTest.run('state.playing && state.stage==="summary"'));
assert(audioTest.run('window.spoken.at(-1).text.startsWith("The billionaire could buy")'));
assert.strictEqual(audioTest.run('window.spoken.at(-1).rate'),0.8);
assert.strictEqual(audioTest.run('window.spoken.at(-1).lang'),'en-GB');
audioTest.root.querySelector('#audio').onclick();assert(audioTest.run('state.paused'));
audioTest.root.querySelector('#audio').onclick();assert(!audioTest.run('state.paused'));
audioTest.root.querySelector('#beginPractice').onclick();assert(!audioTest.run('state.playing'));
assert.strictEqual(audioTest.run('state.stage'),'practice');
console.log('Logic checks passed for 374 stories, 701 subsection mappings, legacy aliases, optional concept recall, spoiler-free story labels, narrated answer continuity, question gating and scoring.');
for(const row of run('DATA.syllabus.filter(m=>m.course==="IGCSE")')){
 const t=runtime('?embed=1&unit=IGCSE:'+row.code);
 assert.strictEqual(t.run('state.course'),'IGCSE');assert.strictEqual(t.run('state.story.id'),row.bite);
 const s=JSON.parse(t.run('JSON.stringify(state.story)'));
 const norm=v=>String(v).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 for(const passage of [s.title,s.description,s.hook,s.closingQuestion,...s.narrative])assert(!(' '+norm(passage)+' ').includes(' '+norm(s.summary.title)+' '),'Premature IGCSE label '+row.code);
 assert(s.closingQuestion.endsWith('?'));assert(s.cards.filter(c=>c.kind==='predict').length===2);
 assert(fs.existsSync(__dirname+'/'+s.artFile));
 while(t.run('state.sceneIndex<storyScenes(state.story).length-1'))t.root.querySelector('#nextScene').onclick();
 t.root.querySelector('#revealConcept').onclick();
 assert(t.root.html.includes('storyResolution'));assert(t.root.html.includes('conceptSummary'));
}
assert.strictEqual(run('new Set(DATA.syllabus.filter(m=>m.course==="IGCSE").map(m=>m.bite)).size'),157);
const ped=runtime('?embed=1&unit=IGCSE:2.6.2');assert.strictEqual(ped.run('state.story.summary.title'),'Calculating PED');
const old=runtime('?embed=1&unit=CIE:2.2.2');assert.notStrictEqual(old.run('state.story.summary.title'),'Calculating PED');
const content=JSON.parse(read('content.json')), manifest=JSON.parse(read('artwork-manifest.json'));
assert.strictEqual(manifest.length,374);
assert.strictEqual(new Set(manifest.map(m=>m.sha256)).size,374);
for(const a of manifest)assert.strictEqual(require('crypto').createHash('sha256').update(fs.readFileSync(__dirname+'/'+a.file)).digest('hex'),a.sha256);
console.log('IGCSE: all 158 subsection and focus links, course state, story reveal, artwork hashes and specialised PED version passed.');

// Each selected qualification follows the first applicable syllabus reference.
// Shared stories appear only once; their displayed syllabus labels belong to the active course.
for(const course of ['IGCSE','AS','A2','SL','HL','CIE','IB']){
 const t=runtime('?course='+course);
 const expected=t.run('Array.from(new Set(DATA.syllabus.filter(matchCourse).map(m=>m.bite)))');
 const actual=[...t.root.html.matchAll(/<button class="tile" data-id="([^"]+)"/g)].map(m=>m[1]);
 assert.deepStrictEqual(actual,Array.from(expected),course+' tile order');
 assert(t.run('DATA.stories.filter(s=>courseRefs(s).length).every(s=>courseRefs(s).every(matchCourse))'));
 if(course==='IGCSE'){
   assert.strictEqual(actual.length,157);
   assert(t.root.html.includes('IGCSE 1.1.1'));
   assert(!t.root.html.includes('CAIE AS 1.1.1'));
   t.run('state.search="3.2.1";renderLibrary()');
   assert(t.root.html.includes('igcse-3-2-1'));
   assert(!t.root.html.includes('CAIE AS'));
 }
}
const all=runtime('?course=all');
assert.strictEqual([...all.root.html.matchAll(/<button class="tile" data-id="([^"]+)"/g)].length,374);
console.log('Verified syllabus ordering and course-specific labels in all qualification views.');

// Each original Bite renders exactly one distinct AI-generated photograph.
// The sheet mapping is intentionally independent of course ordering.
const photoManifest=JSON.parse(read('photo-art-manifest.json'));
assert.strictEqual(photoManifest.tiles.length,374);
assert.strictEqual(photoManifest.sheets.length,24);
assert.strictEqual(new Set(photoManifest.tiles.map(t=>t.sha256)).size,374);
assert.strictEqual(new Set(photoManifest.tiles.map(t=>[t.sheet,t.row,t.column].join(':'))).size,374);
for(const sheet of photoManifest.sheets)assert.strictEqual(require('crypto').createHash('sha256').update(fs.readFileSync(__dirname+'/'+sheet.file)).digest('hex'),sheet.sha256);
for(const tile of photoManifest.tiles){
 const s=photoManifest.sheets[tile.sheet];
 const t=runtime('?embed=1&bite='+tile.id);
 assert(t.root.html.includes('class="art photo-art"'),tile.id);
 assert(t.root.html.includes('src="'+s.file+'"'));
 assert(t.root.html.includes('left:'+(-tile.column*100)+'%;top:'+(-tile.row*100)+'%'));
}
console.log('All 374 Bites reference unique photographic tiles; all 24 image assets are integrity-checked.');

// Each story uses an individually written conversational narrative.
assert.strictEqual(content.stories.filter(s=>s.narrative.some(p=>p.includes('“'))).length,374);
assert.strictEqual(new Set(content.stories.map(s=>s.narrative.join('\n'))).size,374);
for(const s of content.stories)if(s.igcseVersion?.narrative)assert(s.igcseVersion.narrative.some(p=>p.includes('“')));
const employment=runtime('?embed=1&unit=CIE:6.2.3-focus-protect-jobs');
assert.strictEqual(employment.run('state.story.id'),'focus-protect-jobs');
assert(employment.root.html.includes('Dave')&&employment.root.html.includes('Martin'));
while(employment.run('state.sceneIndex<storyScenes(state.story).length-1'))employment.root.querySelector('#nextScene').onclick();
assert(employment.root.html.includes('ten apprentices'));
assert(!employment.root.html.includes('Protecting domestic employment'));
employment.root.querySelector('#revealConcept').onclick();
assert(employment.root.html.includes('Protecting domestic employment'));
console.log('All conversational narratives and the safeguarding employment example passed.');
