'use strict';
const query=new URLSearchParams(location.search);
const collection=query.get('collection')==='business'?'business':'economics';
const base=collection==='business'?'../business/':'../';
const app=document.querySelector('#comicApp');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const courses=[['all','All qualifications'],['IGCSE','IGCSE'],['AS','Cambridge AS'],['A2','Cambridge A2'],['SL','IB SL'],['HL','IB HL']];
let course=query.get('course')||'all',search='',onlyIllustrated=false,data,photoManifest={};
if(query.get('embed')==='1')document.body.classList.add('embed');
document.querySelector(collection==='business'?'#businessLink':'#econLink').setAttribute('aria-current','page');
const pilotFor=s=>window.COMIC_PILOTS[collection+':'+s.id];
const matches=(row,c)=>c==='all'||row.course===c||row.course==='CIE'&&row.level===c||row.course==='IB'&&(c==='HL'||c==='SL'&&row.level==='SL/HL');
function resolve(unit,bite){
 const row=data.syllabus.find(r=>r.course+':'+r.code===unit);
 const id=bite?(data.aliases[bite]||bite):row?.bite||data.aliases[unit];
 const found=data.stories.find(s=>s.id===id);
 const mapped=row||data.syllabus.find(r=>r.bite===id&&r.course===unit?.split(':')[0]);
 const c=course==='all'&&mapped?(mapped.course==='CIE'?mapped.level:mapped.course==='IB'?(mapped.level==='HL'?'HL':'IB'):mapped.course):course;
 return {story:found&&c==='IGCSE'&&found.igcseVersion?{...found,...found.igcseVersion}:found,course:c};
}
function comicUrl(s,c='all',embedded=false){
 const p=new URLSearchParams({collection,bite:s.id});
 if(c!=='all')p.set('course',c);if(embedded)p.set('embed','1');
 return '?'+p.toString();
}
function originalUrl(s,c){
 const p=new URLSearchParams();
 if(query.get('unit'))p.set('unit',query.get('unit'));else p.set('bite',s.id);
 if(query.get('embed')==='1')p.set('embed','1');if(c!=='all')p.set('course',c);
 return base+'?'+p.toString();
}
function image(s,i=0,pilot=null){
 let art;
 if(pilot)art={file:'art/'+pilot.art+'.webp',cols:2,rows:3,column:i%2,row:Math.floor(i/2)};
 else if(s.photo)art={...s.photo,file:base+s.photo.file};
 else if(photoManifest[s.id])art=photoManifest[s.id];
 const alt=pilot?'Graphic novel illustration, panel '+(i+1):'Original illustrative photograph for '+s.title;
 if(art)return '<div class="panel-art"><img class="sprite" src="'+esc(art.file)+'" alt="'+esc(alt)+'" loading="lazy" style="width:'+art.cols*100+'%;height:'+art.rows*100+'%;left:'+(-art.column*100)+'%;top:'+(-art.row*100)+'%"></div>';
 return s.artFile?'<div class="panel-art"><img src="'+esc(base+s.artFile)+'" alt="'+esc(alt)+'" loading="lazy"></div>':'';
}
function library(){
 const rows=data.syllabus.filter(r=>matches(r,course));
 const order=new Map();rows.forEach((r,i)=>{if(!order.has(r.bite))order.set(r.bite,i)});
 const list=data.stories.filter(s=>order.has(s.id)&&(!onlyIllustrated||pilotFor(s))&&[s.title,s.topic,...rows.filter(r=>r.bite===s.id).map(r=>r.code)].join(' ').toLowerCase().includes(search.toLowerCase()));
 list.sort((a,b)=>course==='all'?Number(!!pilotFor(b))-Number(!!pilotFor(a)):order.get(a.id)-order.get(b.id));
 app.innerHTML='<p class="edition">'+esc(collection)+'</p><h1>Stories in pictures.</h1><p class="intro">Read the graphic novels, or explore the photo storyboards while new artwork is being produced.</p><div class="tools"><input id="search" type="search" placeholder="Search story, concept or syllabus code" aria-label="Search stories" value="'+esc(search)+'"><select id="course" aria-label="Qualification">'+courses.map(([v,l])=>'<option value="'+v+'" '+(v===course?'selected':'')+'>'+l+'</option>').join('')+'</select><label><input type="checkbox" id="illustrated" '+(onlyIllustrated?'checked':'')+'> Graphic novels only</label></div><p class="quiet-note">'+list.length+' stories · '+list.filter(pilotFor).length+' illustrated editions</p><div class="library-grid">'+list.map(s=>'<a class="tile" href="'+esc(comicUrl(s,course))+'">'+image(s,0,pilotFor(s))+'<div class="tile-desc"><small>'+(pilotFor(s)?'Graphic novel':'Photo storyboard')+'</small><h2>'+esc(s.title)+'</h2><p>'+esc(s.description)+'</p></div></a>').join('')+'</div>';
 document.querySelector('#course').onchange=e=>{course=e.target.value;library()};
 document.querySelector('#illustrated').onchange=e=>{onlyIllustrated=e.target.checked;library()};
 document.querySelector('#search').oninput=e=>{search=e.target.value;const cursor=e.target.selectionStart;library(); const input=document.querySelector('#search');input.focus();try{input.setSelectionRange(cursor,cursor)}catch{}};
}
function fallbackPanels(s){
 // Preserve original wording and sequence. Quoted dialogue stays in its original context.
 return (s.narrative||[]).map(p=>({full:p}));
}
function reader(s,c){
 // A course-specific variant retains its original story instead of displaying an incompatible comic.
 const original=data.stories.find(a=>a.id===s.id);
 const pilot=s.narrative===original.narrative?pilotFor(s):null;
 const panels=pilot?pilot.panels:fallbackPanels(s);
 const title=s.title;
 app.innerHTML='<div class="reader-head"><a href="?collection='+collection+'">← All comics</a><a href="'+esc(originalUrl(s,c))+'">Original narrated Bite →</a></div><p class="edition">'+(pilot?'Graphic novel · Original artwork':'Photo storyboard · Illustrated edition pending')+'</p><h1>'+esc(title)+'</h1><div class="comic-grid">'+panels.map((p,i)=>'<figure class="panel">'+(pilot?image(s,i,pilot):i===0?image(s):'')+'<figcaption class="caption">'+esc(pilot?p[0]:p.full)+'</figcaption>'+(pilot&&p[1]?'<p class="bubble">'+esc(p[1])+'</p>':'')+'<span class="panel-no" aria-hidden="true">'+(i+1)+'</span></figure>').join('')+'</div><section class="question"><p class="edition">Think before you turn the page</p><h2>'+esc(s.closingQuestion)+'</h2><p>Can you guess the concept?</p><div class="actions"><button class="secondary" id="guess" aria-expanded="false">Reveal concept name</button><button id="showSummary" class="primary" aria-expanded="false">Discover the answer →</button></div><p id="guessAnswer" hidden></p></section><section class="summary" id="summary" hidden><p class="edition">The answer</p><p>'+esc(s.summary.followOn||'')+'</p><h2>'+esc(s.summary.title)+'</h2><p>'+esc(s.summary.explanation)+'</p><div class="takeaway"><strong>Remember</strong><p>'+esc(s.summary.takeaway)+'</p></div><div class="actions"><button id="startPractice" class="primary">Practise your understanding →</button></div></section><section id="practice" class="practice" hidden></section><div class="actions"><button id="printComic" class="secondary">Print / save as PDF</button><button id="copyLink" class="secondary">Copy embed link</button><span id="copyStatus" role="status"></span></div>';
 const guess=document.querySelector('#guess'),answer=document.querySelector('#guessAnswer');
 guess.onclick=()=>{answer.hidden=!answer.hidden;answer.textContent=answer.hidden?'':s.summary.title;guess.textContent=answer.hidden?'Reveal concept name':'Hide concept name';guess.setAttribute('aria-expanded',String(!answer.hidden))};
 document.querySelector('#showSummary').onclick=()=>{const el=document.querySelector('#summary');el.hidden=false;document.querySelector('#showSummary').setAttribute('aria-expanded','true');el.scrollIntoView({block:'start',behavior:'smooth'})};
 document.querySelector('#startPractice').onclick=()=>{const el=document.querySelector('#practice');el.hidden=false;practice(s,c);el.scrollIntoView({block:'start',behavior:'smooth'})};
 document.querySelector('#printComic').onclick=()=>window.print();
 document.querySelector('#copyLink').onclick=async()=>{const u=new URL(location.href);u.searchParams.set('embed','1');try{await navigator.clipboard.writeText(u.href);document.querySelector('#copyStatus').textContent='Copied'}catch{window.prompt('Copy this embed URL',u.href)}};
}
function practice(s,c){
 const questions=s.cards.filter(x=>x.kind==='predict'),discussion=s.cards.find(x=>x.kind==='discuss');
 const el=document.querySelector('#practice');let i=0,score=0;
 function show(){
  const q=questions[i];
  if(!q){el.innerHTML='<h2>Discuss</h2><p>'+esc(discussion?.body||'Explain the concept using a new example.')+'</p><p>'+esc(c==='IGCSE'?s.prompts?.IGCSE:c==='IB'||c==='SL'||c==='HL'?s.prompts?.IB:s.prompts?.CIE)+'</p><p><strong>'+score+' / '+questions.length+'</strong> correct on first attempt</p><button class="secondary" id="retry">Try again</button>';el.querySelector('#retry').onclick=()=>{i=0;score=0;show()};return}
  el.innerHTML='<p class="edition">Practice '+(i+1)+' of '+questions.length+'</p><h2>'+esc(q.title)+'</h2><p>'+esc(q.body)+'</p><div class="choices">'+q.options.map((o,j)=>'<button class="choice" data-choice="'+j+'">'+esc(o)+'</button>').join('')+'</div><p class="feedback" id="feedback" hidden></p><button class="primary" id="nextQ" disabled>Continue →</button>';
  let answered=false;
  el.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{const j=Number(b.dataset.choice),fb=el.querySelector('#feedback');if(!answered&&j===q.correct)score++;answered=true;el.querySelectorAll('[data-choice]').forEach(x=>x.classList.remove('correct','wrong'));b.classList.add(j===q.correct?'correct':'wrong');fb.textContent=q.feedback[j];fb.hidden=false;el.querySelector('#nextQ').disabled=false});
  el.querySelector('#nextQ').onclick=()=>{i++;show()};
 }show();
}
async function boot(){
 try{
  // Read the live canonical content so future story edits and syllabus aliases stay in sync.
  const res=await fetch(base+'content.json');if(!res.ok)throw Error('Content unavailable');data=await res.json();
  if(collection==='economics'){const r=await fetch('../photo-art-manifest.json');if(r.ok){const m=await r.json();for(const t of m.tiles){const sh=m.sheets[t.sheet];photoManifest[t.id]={file:'../'+sh.file,cols:sh.columns,rows:sh.rows,column:t.column,row:t.row}}}}
  const found=resolve(query.get('unit'),query.get('bite'));if(found.story)reader(found.story,found.course);else{library();if(query.get('unit')||query.get('bite'))app.insertAdjacentHTML('afterbegin','<p class="quiet-note">No matching story. Choose from the library below.</p>')}
 }catch(e){app.textContent='Unable to load the story collection. Please reload, or open the original Bites.';const a=document.createElement('a');a.href=base;a.textContent='Open original Bites';app.append(a)}
}
boot();
