'use strict';
const DATA=window.BOUNOMICS_CONTENT, app=document.querySelector('#app'), params=new URLSearchParams(location.search);
const state={course:params.get('course')||'all',search:'',map:false,story:null,index:0,furthest:0,answers:{},first:{},notes:'',complete:false,playing:false,stage:'story',sceneIndex:0,autoContinue:false,rate:0.94,voice:'',paused:false,audioIndex:0};
if(state.course==='AS-sub')state.course='AS';
if(!['all','IGCSE','CIE','IB','AS','A2','SL','HL'].includes(state.course))state.course='all';
const embed=params.get('embed')==='1';if(embed)document.body.classList.add('embed');
const labels={hook:'The hook',story:'The story',predict:'Stop & predict',insight:'The business insight',discuss:'Think deeper'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const art=s=>{
 const d=s.photo,alt=esc('Illustrative business scene: '+s.title);
 return '<div class="art photo-art"><div class="photo-cell"><img src="'+esc(d.file)+'" alt="'+alt+'" decoding="async" loading="lazy" style="width:'+d.cols*100+'%;height:'+d.rows*100+'%;left:'+(-d.column*100)+'%;top:'+(-d.row*100)+'%"></div></div>';
};
const rowByRef=r=>DATA.syllabus.find(x=>x.course+':'+x.code===r);
const matchCourse=m=>state.course==='all'||state.course===m.course||(m.course==='CIE'&&state.course===m.level)||(m.course==='IB'&&(state.course==='HL'||(state.course==='SL'&&m.level==='SL/HL')));
const refs=s=>s.refs.map(rowByRef).filter(Boolean);
// Read qualification order from the syllabus, not the order stories were authored.
const syllabusPosition=new Map(DATA.syllabus.map((r,i)=>[r.course+':'+r.code,i]));
const courseRefs=s=>refs(s).filter(matchCourse).sort((a,b)=>syllabusPosition.get(a.course+':'+a.code)-syllabusPosition.get(b.course+':'+b.code));
function syllabusOrdered(stories){
 if(state.course==='all')return stories;
 const order=new Map();
 DATA.syllabus.filter(matchCourse).forEach((r,i)=>{if(!order.has(r.bite))order.set(r.bite,i)});
 return stories.slice().sort((a,b)=>(order.get(a.id)??Infinity)-(order.get(b.id)??Infinity));
}
const meta=s=>courseRefs(s).map(r=>'<span>'+esc(r.course==='IGCSE'?'IGCSE':r.course==='CIE'?'CAIE '+r.level:'IB '+r.level)+' '+esc(r.baseCode||r.code)+(r.focus?' · Focus':'')+'</span>').join('<span>·</span>');
const matchSearch=(...v)=>v.join(' ').toLowerCase().includes(state.search.toLowerCase());
function library(){stopAudio();state.story=null;state.complete=false;state.map=false;renderLibrary();if(!embed)scrollTo(0,0)}
function renderLibrary(){
 const available=syllabusOrdered(DATA.stories.map(courseStory).filter(s=>courseRefs(s).length&&matchSearch(s.title,s.topic,s.description,...courseRefs(s).flatMap(m=>[m.course+':'+m.code,m.title,m.baseCode||m.code]))));
 app.innerHTML='<h1>Business, one story at a time.</h1><p class="intro">Read or listen to a story, discover the business concept, then put your understanding into practice.</p><div class="toolbar"><div class="tabs" aria-label="Course filter">'+[['all','All'],['IGCSE','IGCSE Business'],['AS','AS Business'],['A2','A2 Business'],['SL','IB BM SL'],['HL','IB BM HL']].map(([v,l])=>'<button data-course="'+v+'" class="'+(state.course===v?'active':'')+'" aria-pressed="'+(state.course===v)+'">'+l+'</button>').join('')+'</div><input id="search" class="search" aria-label="Search topics" placeholder="Search topics or syllabus codes…" value="'+esc(state.search)+'"></div><div class="section-head"><h2>Explore the Bites</h2><span>'+available.length+' available</span></div><div class="grid" id="tiles">'+available.map(s=>'<button class="tile" data-id="'+s.id+'">'+art(s)+'<div class="tile-body"><div class="meta">'+meta(s)+'</div><h3>'+esc(s.title)+'</h3><p>'+esc(s.description)+'</p><div class="tile-end"><span>'+s.minutes+' min · Story & practice</span><span>Read / listen →</span></div></div></button>').join('')+'</div>'+(!available.length?'<p class="intro">No completed Bites match this filter. Check the syllabus map below.</p>':'')+'<div class="section-head"><h2>Syllabus map</h2><span>Subsections and focused concepts · Focus links are Bounomics teaching subdivisions</span></div><div id="map" class="map">'+mapHTML()+'</div>';
 app.querySelectorAll('[data-course]').forEach(b=>b.onclick=()=>{state.course=b.dataset.course;renderLibrary()});
 app.querySelector('#search').oninput=e=>{let pos=e.target.selectionStart;state.search=e.target.value;renderLibrary();let input=app.querySelector('#search');input.focus();input.setSelectionRange(pos,pos)};
 app.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>start(b.dataset.id));
 app.querySelectorAll('[data-embed-unit]').forEach(b=>b.onclick=()=>{const url='https://bounomics.github.io/bounomics-bites/business/?embed=1&unit='+b.getAttribute('data-embed-unit');if(typeof navigator!=='undefined'&&navigator.clipboard?.writeText){navigator.clipboard.writeText(url).then(()=>{b.textContent='Copied!'}).catch(()=>window.prompt('Copy this embed URL:',url))}else window.prompt('Copy this embed URL:',url)});

}
function mapHTML(){
 let rows=DATA.syllabus.filter(m=>matchCourse(m)&&matchSearch(m.code,m.title,m.group,m.course,m.level,DATA.stories.find(s=>s.id===m.bite)?.title));
 let groups={};rows.forEach(m=>{let k=m.course+' · '+m.parent+' · '+m.group;(groups[k]??=[]).push(m)});
 return Object.entries(groups).map(([k,rows])=>'<details '+(state.search?'open':'')+'><summary>'+esc(k)+' · '+rows.filter(m=>m.bite).length+'/'+rows.length+' ready</summary>'+rows.map(m=>'<div class="map-row"><b>'+esc(m.baseCode||m.code)+(m.focus?' · Focus':'')+'</b><span>'+esc(m.title)+' <small>('+m.level+')</small></span>'+(m.bite?'<div class="map-actions"><button class="smallbtn" data-id="'+m.bite+'">Open Bite</button><button class="smallbtn" data-embed-unit="'+esc(m.course+':'+m.code)+'">Copy embed URL</button></div>':'<span>Planned</span>')+'</div>').join('')+'</details>').join('') || '<p style="padding:16px">No matching syllabus topics.</p>';
}
function goTop(){if(typeof scrollTo==='function')scrollTo(0,0)}
function questions(s){return s.cards.filter(c=>c.kind==='predict')}
function courseStory(s){return state.course==='IGCSE'&&s.igcseVersion?{...s,...s.igcseVersion}:s}
function start(id){let base=DATA.stories.find(s=>s.id===id);if(!base)return;let s=courseStory(base);stopAudio();Object.assign(state,{story:s,index:0,stage:'story',sceneIndex:0,autoContinue:false,answers:{},first:{},notes:'',complete:false,audioIndex:0});renderReader();goTop()}
function coursePrompt(s){return state.course==='IGCSE'?(s.prompts.IGCSE||'Explain the idea in your own words using a different everyday example. Give one reason why it matters.'):state.course==='IB'||state.course==='HL'||state.course==='SL'?s.prompts.IB:state.course==='all'?'Cambridge: '+s.prompts.CIE+'\nIB: '+s.prompts.IB:s.prompts.CIE}
/* Each narrative paragraph is an authored story beat. Optional scenes in the
   content JSON may supply explicit paragraphs and a scene-specific photo. */
function storyScenes(s){
 if(Array.isArray(s.scenes)&&s.scenes.length&&s.scenes.every(x=>Array.isArray(x.paragraphs)&&x.paragraphs.length))return s.scenes;
 const passages=s.narrative, groups=[];
 for(let i=0;i<passages.length;i++){
  const p=passages[i],last=groups.at(-1);
  // Merge tiny adjacent beats, but retain at least three scenes.
  if(last&&last.paragraphs.join(' ').split(/\s+/).length<22&&
     (last.paragraphs.join(' ')+' '+p).split(/\s+/).length<=55&&
     groups.length+(passages.length-i-1)>=3)last.paragraphs.push(p);
  else groups.push({paragraphs:[p]});
 }
 return groups;
}
function sceneArt(s,scene){
 return scene?.image?'<div class="art scene-photo"><img src="'+esc(scene.image)+'" alt="'+esc(scene.alt||s.title)+'" decoding="async"></div>':art(s);
}
function scenePassages(s){
 const scenes=storyScenes(s),last=state.sceneIndex===scenes.length-1;
 return [...(state.sceneIndex===0?[(/[.?!]$/.test(s.title)?s.title:s.title+'.')]:[]),...scenes[state.sceneIndex].paragraphs,...(last?[s.closingQuestion]:[])];
}
function readerMove(delta,automatic=false){
 if(!state.story||!['story','summary'].includes(state.stage))return;
 const total=storyScenes(state.story).length;
 const wasSummary=state.stage==='summary';
 const resume=state.autoContinue&&(state.playing&&!state.paused||automatic);
 if(wasSummary&&delta<0){
  stopAudio();state.stage='story';state.sceneIndex=total-1;renderReader();goTop();return;
 }
 if(wasSummary)return;
 const next=state.sceneIndex+delta;
 if(next<0)return;
 stopAudio();
 if(next>=total){state.stage='summary';renderReader();goTop();toggleNarration();return}
 state.sceneIndex=next;renderReader();goTop();
 if(resume&&delta>0)beginBrowserNarration();
}
function renderReader(){
 const s=state.story;if(!s)return;
 const summary=state.stage==='summary', scenes=storyScenes(s), n=scenes.length, i=state.sceneIndex, finalScene=i===n-1;
 const listenText=summary?summaryPassages(s):scenePassages(s);
 const words=listenText.join(' ').split(/\s+/).length;
 const seconds=Math.max(5,Math.ceil(words/145*60));
 const current=summary?n:i;
 const guess='<section class="concept-guess" aria-labelledby="guessHeading"><div class="guess-row"><h2 id="guessHeading">Guess the business concept</h2><button class="quiet" id="guessReveal" aria-expanded="false" aria-controls="guessAnswer">Reveal answer</button></div><p id="guessAnswer" class="guess-answer" role="status" aria-live="polite" hidden></p></section>';
 const audio='<div class="audio-panel scene-audio"><div class="audio-head"><button class="play" id="audio" aria-label="Play narration">▶</button><div><b id="audioLabel">'+(summary?'Listen to the explanation':'Listen to this scene')+'</b><p id="audioStatus" role="status">'+(summary?'Business explanation and takeaway':'Plays through the story, pausing at the final question')+'</p></div><button class="quiet" id="restartNarration" aria-label="Replay current scene">↺ Replay</button><button class="quiet" id="stopNarration" disabled>Stop</button></div><div class="listen-progress" role="progressbar" aria-label="Narration progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div id="audioProgress"></div></div><div class="audio-controls"><label>Voice<select id="voice" aria-label="Narration voice"><option value="">Best available English voice</option></select></label><label>Speed<select id="rate" aria-label="Narration speed"><option value="0.8">0.8×</option><option value="0.94">Natural</option><option value="1">1×</option><option value="1.15">1.15×</option></select></label></div><small class="audio-note">Voice quality depends on your device. Narration pauses before the concept reveal.</small></div>';
 const summaryBody='<section class="concept-summary reveal-summary scene-summary" id="conceptSummary">'+(s.summary.followOn?'<p class="kicker">The answer to the story</p><p class="follow-on" id="storyResolution">'+esc(s.summary.followOn)+'</p>':'')+'<p class="kicker">The business concept behind the story</p><h1>'+esc(s.summary.title)+'</h1>'+(s.summary.context?'<p>'+esc(s.summary.context)+'</p>':'')+(s.summary.takeaway!==s.summary.explanation?'<p>'+esc(s.summary.explanation)+'</p>':'')+'<div class="key-point"><strong>Key takeaway</strong><p>'+esc(s.summary.takeaway)+'</p></div>'+'<p class="meta">'+meta(s)+'</p></section>';
 const storyBody='<div class="scene-layout"><article class="scene-copy"><div class="narrative">'+scenes[i].paragraphs.map((p,j)=>'<p id="storyPara'+j+'">'+esc(p)+'</p>').join('')+(finalScene?'<p class="closing-question" id="closingQuestion">'+esc(s.closingQuestion)+'</p>':'')+'</div></article><div class="scene-cover">'+sceneArt(s,scenes[i])+'</div></div>'+(finalScene?guess:'');
 app.innerHTML='<div class="reader scene-reader"><div class="reader-top"><button class="quiet" id="backLibrary">'+(summary?'← Back to story':'← All Bites')+'</button><span class="reading-meta">'+(summary?'Concept summary':'Scene '+(i+1)+' of '+n)+' · '+seconds+' sec listen</span></div><div class="scene-header"><p class="kicker">Business Bites</p><'+(summary?'h2':'h1')+' class="scene-title">'+esc(s.title)+'</'+(summary?'h2':'h1')+'>'+(i===0&&!summary?'<p class="context">'+esc(s.context)+'</p>':'')+'</div><div class="scene-progress" role="progressbar" aria-label="Story progress" aria-valuemin="0" aria-valuemax="'+(n+1)+'" aria-valuenow="'+(current+1)+'">'+Array.from({length:n+1},(_,j)=>'<span class="'+(j<current?'done':j===current?'current':'')+'"></span>').join('')+'</div><div id="sceneContent" class="scene-content">'+(summary?summaryBody:storyBody)+'</div><div class="scene-footer"><div class="scene-nav"><button class="secondary" id="prevScene" '+(!summary&&i===0?'disabled':'')+'>← Previous</button>'+(summary?'<button class="primary" id="beginPractice">Practise your understanding →</button>':finalScene?'<button class="primary" id="revealConcept">Next: discover the business concept →</button>':'<button class="primary" id="nextScene">Next scene →</button>')+'</div>'+audio+'</div></div>';
 app.querySelector('#backLibrary').onclick=()=>{if(summary)readerMove(-1);else library()};
 app.querySelector('#prevScene').onclick=()=>readerMove(-1);
 if(summary)app.querySelector('#beginPractice').onclick=()=>{stopAudio();state.stage='practice';state.index=0;renderPractice();goTop()};
 else if(finalScene){
  const guessButton=app.querySelector('#guessReveal'),guessAnswer=app.querySelector('#guessAnswer');
  let revealed=false;
  guessButton.onclick=()=>{revealed=!revealed;guessButton.setAttribute('aria-expanded',String(revealed));guessButton.textContent=revealed?'Hide answer':'Reveal answer';guessAnswer.hidden=!revealed;guessAnswer.textContent=revealed?s.summary.title:''};
  app.querySelector('#revealConcept').onclick=()=>readerMove(1);
 }else app.querySelector('#nextScene').onclick=()=>readerMove(1);
 app.querySelector('#audio').onclick=toggleNarration;
 app.querySelector('#restartNarration').onclick=()=>{stopAudio();toggleNarration()};
 app.querySelector('#stopNarration').onclick=()=>{stopAudio();state.autoContinue=false;audioMessage('Narration stopped.')};
 const rate=app.querySelector('#rate');rate.value=String(state.rate);rate.onchange=()=>{state.rate=Number(rate.value);const playing=state.playing&&!state.paused;stopAudio();if(playing)beginBrowserNarration();else audioMessage('Speed changed. Press play to restart.')};
 const voice=app.querySelector('#voice');voice.onchange=()=>{state.voice=voice.value;const playing=state.playing&&!state.paused;stopAudio();if(playing)beginBrowserNarration();else audioMessage('Voice changed. Press play to restart.')};populateVoices();
 const touch=app.querySelector('#sceneContent');let x=0,y=0;
 touch.addEventListener('touchstart',e=>{x=e.changedTouches[0].clientX;y=e.changedTouches[0].clientY},{passive:true});
 touch.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5){if(dx<0&&!summary&&finalScene)return;readerMove(dx<0?1:-1)}},{passive:true});
}
let activeSpeech=null, media=null, generation=0;
function synth(){return typeof window!=='undefined'&&window.speechSynthesis?window.speechSynthesis:null}
function rankVoice(v){
 const english=/^en(?:[-_]|$)/i.test(v.lang),british=/^en[-_]GB/i.test(v.lang),natural=/natural|neural|premium|enhanced|online|google|aria|sonia|ryan|libby|maisie/i.test(v.name);
 return (english?100:0)+(british?25:0)+(natural?45:0)+(!v.localService?8:0)+(/natural|neural|premium|enhanced/i.test(v.name)?30:0)-(/espeak|compact|legacy/i.test(v.name)?60:0);
}
function voiceList(){const api=synth();return api?api.getVoices().filter(v=>/^en(?:[-_]|$)/i.test(v.lang)).sort((a,b)=>rankVoice(b)-rankVoice(a)):[]}
function voiceKey(v){return v.voiceURI||v.name}
function populateVoices(){
 const el=document.querySelector('#voice');if(!el)return;
 const voices=voiceList();
 el.innerHTML='<option value="">Best available English voice</option>'+voices.map(v=>'<option value="'+esc(voiceKey(v))+'">'+esc(v.name)+' · '+esc(v.lang)+'</option>').join('');
 el.value=state.voice||'';
}
function audioMessage(s){const e=document.querySelector('#audioStatus');if(e)e.textContent=s}
function audioUI(){
 const b=document.querySelector('#audio'),label=document.querySelector('#audioLabel'),stop=document.querySelector('#stopNarration');
 if(b){b.textContent=state.playing&&!state.paused?'Ⅱ':'▶';b.setAttribute('aria-label',state.playing&&!state.paused?'Pause narration':state.paused?'Resume narration':'Play narration')}
 if(label)label.textContent=state.playing&&!state.paused?'Narrating…':state.paused?'Narration paused':state.stage==='summary'?'Listen to the explanation':'Listen to this scene';
 if(stop)stop.disabled=!state.playing&&!state.paused;
}
function progress(n){const e=document.querySelector('#audioProgress');if(e){e.style.width=Math.min(100,n)+'%';e.parentElement?.setAttribute('aria-valuenow',String(Math.round(n)))}}
function stopAudio(){
 generation++;state.playing=false;state.paused=false;state.audioIndex=0;activeSpeech=null;
 const api=synth();if(api)api.cancel();
 if(media){media.pause();media=null}
 progress(0);audioUI();
}
function summaryPassages(s){
 const q=s.summary;
 const passages=[q.followOn,'The business concept: '+q.title+'.',q.context,q.explanation].filter(Boolean);
 // Do not read the same takeaway twice when it already appears in the explanation.
 if(q.takeaway&&!passages.join(' ').includes(q.takeaway))passages.push(q.takeaway);
 return passages;
}
function narrativeParts(s,spoken=false){
 // Keep complete sentences together in short passages to avoid browser timeouts.
 const passages=(state.stage==='summary'?summaryPassages(s):scenePassages(s)).filter(Boolean);
 if(spoken)return speechChunks(passages.map(spokenText));
 return passages.flatMap(p=>{
  const sentences=p.split(/(?<=[.!?])\s+/);let current='',chunks=[];
  for(const sentence of sentences){const next=sentence.trim();if(!next)continue;if(current&&(current+' '+next).length>230){chunks.push(current);current=''}current+=(current?' ':'')+next}
  if(current)chunks.push(current);return chunks;
 })
}
function spokenText(text){
 // Keep the printed notation intact while making it pronounceable.
 return text.replace(/([?!.”])\.$/u,'$1')
  .replace(/(\d)bn\b/g,'$1 billion')
  .replace(/\bAD\/AS\b/g,'aggregate demand and aggregate supply')
  .replace(/\b(MU|P)([xy])\b/g,'$1 $2')
  .replace(/\b(AD|AS|GDP|GNI|NNI|PED|PES|YED|XED|PPC|SRAS|LRAS|LRAC|TR|AR|MR|MC|TC|AC|MSB|MSC|MPB|MPC|MRP|MPS|MPT|MPM|PPP|FDI|CPI|HDI|HRM|NPV|ARR|MIS|JIT|ROCE|EPS|FC|VC|TP|AP|MU|MV|PT|Qd|Qs)\b/g,m=>m.toUpperCase().split('').join(' '))
  .replace(/P\/E\b/g,'price to earnings').replace(/outward\/upward/g,'outward or upward')
  .replace(/\//g,' divided by ').replace(/≈/g,' is approximately ')
  .replace(/½/g,' one half ').replace(/×/g,' times ').replace(/÷/g,' divided by ')
  .replace(/=/g,' equals ').replace(/\+/g,' plus ').replace(/−/g,' minus ')
  .replace(/\s+/g,' ').trim();
}
function speechChunks(passages){
 // Let the voice handle pauses within short passages. Split longer ones
 // at sentence boundaries, including punctuation inside dialogue.
 const parts=[];
 for(const passage of passages){
  for(const sentence of passage.trim().split(/(?<=[.!?][”’"]?)\s+/u)){
   if(!sentence)continue;
   if(parts.length&&parts.at(-1).length+sentence.length<220)parts[parts.length-1]+=' '+sentence;
   else parts.push(sentence);
  }
 }
 return parts;
}
function speakParts(parts,voice,token,index=0){
 if(token!==generation)return;
 if(index>=parts.length){state.playing=false;state.paused=false;activeSpeech=null;progress(100);audioUI();if(state.stage==='story'&&state.autoContinue&&state.sceneIndex<storyScenes(state.story).length-1){readerMove(1,true);return}audioMessage(state.stage==='summary'?'Narration complete. Ready to practise.':'Story complete. Guess the concept or continue.');return}
 const api=synth();if(!api)return;
 const u=new window.SpeechSynthesisUtterance(parts[index]);activeSpeech=u;u.lang='en-GB';if(voice){u.voice=voice;u.lang=voice.lang}u.rate=state.rate;u.pitch=1;
 state.audioIndex=index;u.onstart=()=>{if(token===generation){progress(index/parts.length*100);audioUI()}};
 u.onend=()=>{if(token===generation){activeSpeech=null;progress((index+1)/parts.length*100);speakParts(parts,voice,token,index+1)}};
 u.onerror=e=>{if(token!==generation||e.error==='canceled'||e.error==='interrupted')return;state.playing=false;state.paused=false;audioUI();audioMessage('Narration could not play. Try another voice or read the story.')};
 api.speak(u);
}
function toggleNarration(){
 const api=synth();
 if(state.playing&&state.paused){if(media)media.play().catch(()=>audioMessage('Unable to resume audio.'));else if(api)api.resume();state.paused=false;audioUI();audioMessage('Continuing the story…');return}
 if(state.playing){if(media)media.pause();else if(api)api.pause();state.paused=true;audioUI();audioMessage('Paused. Press play to continue.');return}
 const s=state.story;
 state.autoContinue=true;
 const recording=state.stage==='summary'?(s.summary.followOn?null:s.summaryAudio):null;
 if(recording&&typeof Audio!=='undefined'){
  const token=++generation;media=new Audio(recording);media.playbackRate=state.rate;media.ontimeupdate=()=>{if(token===generation&&media?.duration)progress(media.currentTime/media.duration*100)};
  media.onended=()=>{if(token===generation){state.playing=false;state.paused=false;media=null;audioUI();progress(100);audioMessage(state.stage==='summary'?'Narration complete. Ready to practise.':'Story complete. Discover the economics on the next slide.')}};
  state.playing=true;state.paused=false;audioUI();audioMessage('Recorded narration');media.play().catch(()=>{if(token===generation){stopAudio();beginBrowserNarration()}});return
 }
 beginBrowserNarration();
}
function beginBrowserNarration(){
 const api=synth(),s=state.story;
 if(!api||!window.SpeechSynthesisUtterance){audioMessage('Speech is unavailable in this browser. You can read the full story.');return}
 api.cancel();const token=++generation;const voices=voiceList(),voice=voices.find(v=>voiceKey(v)===state.voice)||voices[0];
 state.playing=true;state.paused=false;progress(0);audioUI();audioMessage(voice?'Narrated by '+voice.name:'Using your browser’s default English voice.');speakParts(narrativeParts(s,true),voice,token);
}
if(synth()?.addEventListener){synth().addEventListener('voiceschanged',populateVoices)}
function renderPractice(){
 const s=state.story,qs=questions(s),i=state.index,c=qs[i],discuss=i===qs.length,selected=state.answers[i];
 app.innerHTML='<div class="practice-layout"><header class="practice-header"><button id="storyBack" class="quiet">← Back to concept summary</button><p class="reading-meta">Practice · '+esc(s.topic)+' · Practice '+(i+1)+' of '+(qs.length+1)+'</p></header><div class="practice-progress" aria-label="Practice progress">'+[...qs,{}].map((_,j)=>'<span class="'+(j<=i?'filled':'')+'"></span>').join('')+'</div><section class="practice-card"><p class="kicker">'+(discuss?'Think deeper':'Apply the concept')+'</p><h1>'+esc(discuss?s.cards.find(c=>c.kind==='discuss').title:c.title)+'</h1><p>'+esc(discuss?s.cards.find(c=>c.kind==='discuss').body:c.body)+'</p>'+(discuss?'<div class="prompt"><strong>Course follow-on</strong><p>'+esc(coursePrompt(s)).replace(/\n/g,'<br>')+'</p></div><textarea class="notes" id="notes" aria-label="Private discussion notes" placeholder="Optional: write your reasoning here.">'+esc(state.notes)+'</textarea>':'<div class="choices">'+c.options.map((o,j)=>'<button class="choice '+(selected===j?(j===c.correct?'correct':'wrong'):'')+'" data-answer="'+j+'" aria-pressed="'+(selected===j)+'"><span class="letter">'+String.fromCharCode(65+j)+'</span><span>'+esc(o)+'</span>'+(selected===j?'<span aria-hidden="true">'+(j===c.correct?'✓':'×')+'</span>':'')+'</button>').join('')+'</div>'+(selected!==undefined?'<div class="feedback" role="status">'+esc(c.feedback[selected])+'</div>':''))+'<div class="practice-actions"><button class="secondary" id="prev" '+(i===0?'disabled':'')+'>← Previous</button><button class="primary" id="next" '+(!discuss&&selected===undefined?'disabled':'')+'>'+(discuss?'Finish ✓':'Next question →')+'</button></div></section></div>';
 app.querySelector('#storyBack').onclick=()=>{stopAudio();state.stage='summary';renderReader();goTop()};
 app.querySelector('#prev').onclick=()=>step(-1);
 app.querySelector('#next').onclick=()=>step(1);
 app.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{let answer=+b.dataset.answer;if(state.first[i]===undefined)state.first[i]=answer;state.answers[i]=answer;renderPractice();app.querySelector('[data-answer="'+answer+'"]').focus()});
 if(discuss)app.querySelector('#notes').oninput=e=>state.notes=e.target.value;
}
function step(n){
 if(state.stage!=='practice')return;
 const qs=questions(state.story);
 if(n>0&&state.index<qs.length&&state.answers[state.index]===undefined)return;
 if(n>0&&state.index===qs.length){state.complete=true;state.stage='complete';renderComplete();goTop();return}
 state.index=Math.max(0,Math.min(qs.length,state.index+n));renderPractice();goTop()
}
function renderComplete(){
 const s=state.story,qs=questions(s),correct=qs.filter((q,i)=>state.first[i]===q.correct).length;
 app.innerHTML='<section class="completion"><p class="kicker">Lesson complete</p><h1>Think like a business leader.</h1><p>You completed <strong>'+esc(s.title)+'</strong>.</p><div class="score">'+correct+' / '+qs.length+'</div><p>Correct on your first attempt</p><div class="key-point"><strong>Remember</strong><p>'+esc(s.summary.takeaway)+'</p></div><div class="practice-actions"><button class="secondary" id="retry">Try again</button><button class="primary" id="allBites">Explore more Bites →</button></div></section>';
 app.querySelector('#retry').onclick=()=>start(s.id);app.querySelector('#allBites').onclick=library;
}
document.addEventListener('keydown',e=>{if(!state.story||e.target.closest('textarea,input,select,button,dialog')||document.querySelector('dialog[open]'))return;if(e.key==='ArrowRight'){e.preventDefault();if(state.stage==='practice')step(1);else if(state.stage==='story'&&state.sceneIndex<storyScenes(state.story).length-1)readerMove(1)}if(e.key==='ArrowLeft'){e.preventDefault();if(state.stage==='practice')step(-1);else readerMove(-1)}});
document.querySelector('#libraryBtn').onclick=library;document.querySelector('#homeBrand').onclick=e=>{e.preventDefault();library()};
document.querySelector('#sourcesBtn').onclick=()=>document.querySelector('#sources').showModal();
const unit=params.get('unit'),direct=params.get('bite'),row=DATA.syllabus.find(m=>m.course+':'+m.code===unit),requested=(direct?(DATA.aliases[direct]||direct):row?.bite||DATA.aliases[unit]);if(requested&&DATA.stories.some(s=>s.id===requested)){if(unit&&state.course==='all'){let match=row||DATA.syllabus.find(m=>m.bite===requested&&m.course===unit.split(':')[0]);state.course=match?.course==='IGCSE'?'IGCSE':match?.course==='CIE'?match.level:match?.level==='HL'?'HL':'IB'}start(requested)}else{library();if(unit||requested){const p=document.createElement('p');p.className='feedback';p.textContent='No matching Bite found. Choose a story from the library.';app.prepend(p)}}
