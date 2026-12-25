'use strict';
const app=document.getElementById('app'),params=new URLSearchParams(location.search),embedded=params.get('embed')==='1';
if(embedded)document.body.classList.add('embed');
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=(id,embed=embedded)=>'?'+new URLSearchParams({...id&&{bite:id},...embed&&{embed:'1'}}).toString();
const listCourses=['All qualifications','IGCSE','AS','A2','IB SL','IB HL'];
let catalog=[],active=null,step=0,subject=params.get('collection')==='business'?'business':params.get('collection')==='economics'?'economics':'all',qualification=listCourses.includes(params.get('course'))?params.get('course'):'All qualifications',search='';
const storyURL=s=>url(s.id);
function atlasArt(image,columns,rows,index,alt='',className='atlas-art'){
 const cols=Number(columns),r=Number(rows),i=Number(index);
 if(!image||!Number.isInteger(cols)||!Number.isInteger(r)||cols<1||r<1||!Number.isInteger(i)||i<0||i>=cols*r)return '';
 return '<div class="'+esc(className)+'" style="--cols:'+cols+';--rows:'+r+';--x:'+(i%cols)+';--y:'+Math.floor(i/cols)+';aspect-ratio:'+(16*r)+' / '+(9*cols)+'"><img src="'+esc(image)+'" alt="'+esc(alt)+'" loading="eager"></div>';
}
function cover(s){
 const p=s.pages[0],a=p.panels?.[0];
 return a?'<div class="tile-visual">'+atlasArt(a.image,a.columns,a.rows,a.artIndex,a.alt,'atlas-art tile-art')+'</div>':'<img src="'+esc(p.image)+'" alt="Opening comic page">';
}
function speechBalloon(line,index,count){ 
 const anchor=Number.isFinite(line.anchor)?Math.max(13,Math.min(87,line.anchor)):50;
 // Use the same warm paper and oval, black-inked balloons as the original comic.
 // Above-picture and below-picture balloons keep the first line first, even when
 // the first speaker stands on the right. Names are always part of the dialogue.
 const inset=(1-Math.sqrt(1-Math.pow((anchor-50)/47,2)))*46;
 return '<div class="dialogue" style="--anchor:'+anchor+'%;--tail-inset:'+inset.toFixed(1)+'%"><div class="speech-balloon"><p><strong>'+esc(line.speaker.toUpperCase())+':</strong> '+esc(line.text)+'</p></div><span class="speech-tail" aria-hidden="true"></span></div>';
}
function comicPanels(p){
 return '<div class="comic-panels">'+p.panels.map((a,i)=>{
  const first=a.dialogue.slice(0,1),replies=a.dialogue.slice(1);
  return '<article class="story-panel"><div class="panel-caption"><strong>'+(i+1)+'</strong><span>'+esc(a.caption)+'</span></div>'+
  '<div class="speech-strip speech-before">'+first.map(speechBalloon).join('')+'</div>'+
  atlasArt(a.image,a.columns,a.rows,a.artIndex,a.alt,'atlas-art story-art')+
  '<div class="speech-strip speech-after">'+replies.map(speechBalloon).join('')+'</div></article>';
 }).join('')+'</div>';
}
function library(){
 active=null;
 const options=(items,selected)=>items.map(([v,l])=>'<option value="'+esc(v)+'"'+(v===selected?' selected':'')+'>'+esc(l)+'</option>').join('');
 const list=catalog.filter(s=>(subject==='all'||s.subject===subject)&&(qualification==='All qualifications'||s.qualifications.some(q=>q.course===qualification))&&[s.title,s.description,s.concept,...s.qualifications.map(q=>q.code)].join(' ').toLowerCase().includes(search.toLowerCase()));
 app.innerHTML='<div class="library-intro"><h1>Economics and Business in comics</h1><p>Read original graphic-novel stories, uncover the concept and build your vocabulary.</p></div><div class="filters"><label>Subject<select id="subject">'+options([['all','All subjects'],['economics','Economics'],['business','Business']],subject)+'</select></label><label>Qualification<select id="qualification">'+options(listCourses.map(c=>[c,c]),qualification)+'</select></label><label>Search<input type="search" id="search" placeholder="Find a comic" aria-label="Search comics" value="'+esc(search)+'"></label></div><p class="subtle">'+list.length+' illustrated comic'+(list.length===1?'':'s')+'</p><div class="cards">'+list.map(s=>'<a class="tile" href="'+esc(storyURL(s))+'">'+cover(s)+'<div class="tile-body"><span class="tag">'+esc(s.subject==='economics'?'Economics':'Business')+' · '+s.pages.length+' pages · '+s.minutes+' min</span><h2>'+esc(s.title)+'</h2><p>'+esc(s.description)+'</p><span class="read">Read comic →</span></div></a>').join('')+'</div>'+(list.length?'':'<p class="error">No fully illustrated comics match these filters yet. More can be added to this collection.</p>');
 document.getElementById('subject').onchange=e=>{subject=e.target.value;library()};
 document.getElementById('qualification').onchange=e=>{qualification=e.target.value;library()};
 document.getElementById('search').oninput=e=>{search=e.target.value;library();const el=document.getElementById('search');el.focus();};
}
function steps(s){return [...s.pages.map((p,i)=>({type:'art',p,i})),{type:'vocabulary'}]}
function render(scroll=false){
 const s=active,items=steps(s),item=items[step],total=items.length;
 const label=item.type==='art'?'Comic page '+(item.i+1)+' of '+s.pages.length:'Vocabulary';
 let content='';
 if(item.type==='art'){
  const context=item.p.scene?'<div class="scene-context"><h2>'+esc(item.p.scene)+'</h2><p>'+esc(item.p.context||'')+'</p></div>':'';
  const key=s.characters?.length?'<div class="character-key" aria-label="Characters">'+s.characters.map(c=>'<span><strong>'+esc(c.name)+'</strong> · '+esc(c.role)+' ('+esc(c.appearance)+')</span>').join('')+'</div>':'';
  const art=item.p.panels?.length?comicPanels(item.p):'<img src="'+esc(item.p.image)+'" alt="Comic page '+(item.i+1)+' of '+s.pages.length+'. Read the panels from left to right. Open the transcript below for all dialogue." fetchpriority="high"><div class="page-links"><a href="'+esc(item.p.image)+'" target="_blank" rel="noopener">Open full-size page ↗</a></div>';
  content='<figure id="comicPage" class="page">'+context+key+art+'<details><summary>Read dialogue in order</summary><p class="panel-transcript">'+esc(item.p.transcript)+'</p></details></figure>';
 }
 if(item.type==='vocabulary'){
  const atlas=s.vocabularyArt;
  const artFor=v=>{
   const cols=Number(atlas?.columns),rows=Number(atlas?.rows),i=Number(v.artIndex);
   if(!atlas?.image||!Number.isInteger(cols)||!Number.isInteger(rows)||cols<1||rows<1||!Number.isInteger(i)||i<0||i>=cols*rows)return '';
   return '<div class="vocab-art" aria-hidden="true" style="--cols:'+cols+';--rows:'+rows+';--x:'+(i%cols)+';--y:'+Math.floor(i/cols)+';aspect-ratio:'+(16*rows)+' / '+(9*cols)+'"><img src="'+esc(atlas.image)+'" alt="" loading="eager"></div>';
  };
  content='<section class="comic-vocab"><h2>Vocabulary in context</h2><div class="vocab">'+s.vocabulary.map(v=>'<article class="word"><h3>'+esc(v.term)+'</h3><div class="vocab-body">'+artFor(v)+'<p class="definition">'+esc(v.definition)+'</p></div><p class="example"><strong>In the story:</strong> '+esc(v.example)+'</p></article>').join('')+'</div></section>';
 }
 app.innerHTML='<div class="reader-top"><a href="'+esc(url(null))+'">← All comics</a><a href="'+esc(s.original)+'">Original narrated Bite →</a></div><h1 class="reader-title">'+esc(s.title)+'</h1><div class="reading-meta"><span>'+esc(label)+'</span><span>Slide '+(step+1)+' / '+total+'</span></div><div class="progress" aria-hidden="true">'+items.map((x,j)=>'<span class="'+(j<step?'done':j===step?'active':'')+'"></span>').join('')+'</div><div aria-live="polite" id="lessonContent">'+content+'</div><div class="reader-control"><button class="btn" id="prev" '+(step===0?'disabled':'')+'>← Back</button><span class="counter">'+esc(label)+'</span><button id="next" class="btn primary">'+ (step===total-1?'Read again ↻':'Next →')+'</button></div><div class="reader-aux"><button class="btn" id="copy">Copy Google Sites embed link</button><span class="subtle" id="copyStatus" role="status"></span></div>';
 document.getElementById('prev').onclick=()=>move(-1);
 document.getElementById('next').onclick=()=>{if(step===total-1){step=0;render(true)}else move(1)};
 document.getElementById('copy').onclick=async()=>{const u=new URL(location.href);u.searchParams.set('bite',s.id);u.searchParams.set('embed','1');try{await navigator.clipboard.writeText(u.href);document.getElementById('copyStatus').textContent='Embed link copied.'}catch{prompt('Copy this embed link',u.href)}};
 let start=null;const page=document.getElementById('comicPage');if(page){page.addEventListener('touchstart',e=>{start=[e.changedTouches[0].clientX,e.changedTouches[0].clientY]},{passive:true});page.addEventListener('touchend',e=>{if(!start)return;const x=e.changedTouches[0].clientX-start[0],y=e.changedTouches[0].clientY-start[1];if(Math.abs(x)>65&&Math.abs(x)>Math.abs(y)*1.6)move(x<0?1:-1);start=null},{passive:true})}
 if(scroll)window.scrollTo({top:0,behavior:'instant'});
 const nextItem=items[step+1];if(nextItem?.type==='art'){for(const asset of new Set(nextItem.p.panels?.map(p=>p.image)||[nextItem.p.image])){const im=new Image();im.src=asset}}else if(nextItem?.type==='vocabulary'&&s.vocabularyArt?.image){const im=new Image();im.src=s.vocabularyArt.image}
}
function move(delta){if(!active)return;const target=step+delta;if(target<0||target>=steps(active).length)return;step=target;render(true)}
document.addEventListener('keydown',e=>{if(!active||['INPUT','SELECT','TEXTAREA','BUTTON','SUMMARY'].includes(document.activeElement?.tagName))return;if(e.key==='ArrowRight'){e.preventDefault();move(1)}else if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}});
async function boot(){
 try{const r=await fetch('content.json?v=7',{cache:'no-cache'});if(!r.ok)throw Error('Content unavailable');const d=await r.json();catalog=d.stories;const id=params.get('bite'),unit=params.get('unit');const [board,code]=(unit||'').split(':');active=catalog.find(s=>s.id===id)||(!id&&unit?catalog.find(s=>(subject==='all'||s.subject===subject)&&s.qualifications.some(q=>q.code===code&&(q.course===board||board==='CIE'&&['AS','A2'].includes(q.course)||board==='IB'&&q.course.startsWith('IB ')))):null);if(active){document.title=active.title+' | Bounomics Bites Comics';render()}else{library();if(id||unit)app.insertAdjacentHTML('afterbegin','<p class="error">This comic is not yet available. Choose an illustrated comic below.</p>')}}catch(e){app.innerHTML='<p class="error">Unable to load comics. Please reload the page.</p>';console.error(e)}
}
boot();

