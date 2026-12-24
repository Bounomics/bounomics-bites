const fs=require('fs'),vm=require('vm'),assert=require('assert');
const root=__dirname;
for (const [collection,folder,n] of [['economics',(fs.existsSync(root+'/../content.json')?'..':'../../bounomics-bites-hook-draft'),374],['business',(fs.existsSync(root+'/../business/content.json')?'../business':'../../business-bites-draft'),149]]){
 const content=JSON.parse(fs.readFileSync(root+'/'+folder+'/content.json','utf8'));
 const manifest=collection==='economics'?JSON.parse(fs.readFileSync(root+'/'+folder+'/photo-art-manifest.json','utf8')):null;
 class Node{constructor(){this.innerHTML='';this.hidden=true;this.classList={add(){},remove(){}};this.dataset={};this.children={}}querySelector(x){return this.children[x]??=new Node()}querySelectorAll(){return []}setAttribute(){}scrollIntoView(){}insertAdjacentHTML(){}append(){}}
 const doc=new Node();doc.body=new Node();
 const ctx=vm.createContext({document:doc,window:{},location:{search:'?collection='+collection},URLSearchParams,console});
 vm.runInContext(fs.readFileSync(root+'/pilots.js','utf8'),ctx);
 vm.runInContext(fs.readFileSync(root+'/comic.js','utf8').replace(/boot\(\);\s*$/,''),ctx);
 ctx.source=content;ctx.manifest=manifest;
 vm.runInContext('data=source;if(manifest){for(const t of manifest.tiles){const sh=manifest.sheets[t.sheet];photoManifest[t.id]={file:"../"+sh.file,cols:sh.columns,rows:sh.rows,column:t.column,row:t.row}}}',ctx);
 const run=t=>vm.runInContext(t,ctx);
 assert.equal(content.stories.length,n);
 for(const s of content.stories){
  ctx.id=s.id;run('const dummy=0;'.replace('const dummy=0;','reader(resolve(null,id).story,"all")'));
  const html=doc.querySelector('#comicApp').innerHTML;
  assert(html.includes('id="summary" hidden'));
  assert(html.includes('id="practice" class="practice" hidden'));
  assert(html.includes('Copy embed link'));
  const guess=doc.querySelector('#guess'),answer=doc.querySelector('#guessAnswer');answer.hidden=true;guess.onclick();assert.equal(answer.textContent,s.summary.title);guess.onclick();assert.equal(answer.hidden,true);doc.querySelector('#summary').hidden=true;doc.querySelector('#showSummary').onclick();assert.equal(doc.querySelector('#summary').hidden,false);
  doc.querySelector('#practice').hidden=true;doc.querySelector('#startPractice').onclick();assert.equal(doc.querySelector('#practice').hidden,false);assert(doc.querySelector('#practice').innerHTML.includes('data-choice='));
  if(run('!!pilotFor(resolve(null,id).story)'))assert.equal((html.match(/class="panel"/g)||[]).length,6);
  else assert(html.includes('Photo storyboard'));
 }
 for(const r of content.syllabus){ctx.unit=r.course+':'+r.code;assert.equal(run('resolve(unit,null).story.id'),r.bite);}
 for(const [alias,id] of Object.entries(content.aliases)){ctx.a=alias;assert.equal(run('resolve(a,null).story?.id||resolve(null,a).story?.id'),id);}
 run('library()');assert(doc.querySelector('#comicApp').innerHTML.includes(n+' stories'));
 console.log(collection+': '+n+' stories, '+content.syllabus.length+' links, '+Object.keys(content.aliases).length+' legacy aliases');
}
console.log('All 523 story routes and 959 syllabus mappings passed.');
