'use strict';
const DATA=window.BOUNOMICS_CONTENT, app=document.querySelector('#app'), params=new URLSearchParams(location.search);
const state={course:params.get('course')||'all',search:'',map:false,story:null,index:0,furthest:0,answers:{},first:{},notes:'',complete:false,playing:false,stage:'story',rate:0.94,voice:'',paused:false,audioIndex:0};
if(state.course==='AS-sub')state.course='AS';
if(!['all','CIE','IB','AS','A2','SL','HL'].includes(state.course))state.course='all';
const embed=params.get('embed')==='1';if(embed)document.body.classList.add('embed');
const labels={hook:'The hook',story:'The story',predict:'Stop & predict',insight:'The economic insight',discuss:'Think deeper'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ART_SRC=["bite-0.jpg", "bite-1.jpg", "bite-2.jpg", "bite-3.jpg", "bite-4.jpg", "bite-5.jpg", "bite-6.jpg", "bite-7.jpg", "bite-8.jpg", "bite-9.jpg", "bite-10.jpg", "bite-11.jpg", "bite-12.jpg", "bite-13.jpg", "bite-14.jpg", "bite-15.jpg", "bite-16.jpg", "bite-17.jpg", "bite-18.jpg", "bite-19.jpg", "bite-20.jpg", "bite-21.jpg", "bite-22.jpg", "bite-23.jpg", "bite-24.jpg", "bite-25.jpg", "bite-26.jpg", "bite-27.jpg", "bite-28.jpg", "bite-29.jpg", "bite-30.jpg", "bite-31.jpg", "bite-32.jpg", "bite-33.jpg", "bite-34.jpg", "bite-35.jpg", "bite-36.jpg", "bite-37.jpg", "bite-38.jpg", "bite-39.jpg", "bite-40.jpg", "bite-41.jpg", "bite-42.jpg", "bite-43.jpg", "bite-44.jpg", "bite-45.jpg", "bite-46.jpg", "bite-47.jpg", "bite-48.jpg", "bite-49.jpg", "bite-50.jpg", "bite-51.jpg", "bite-52.jpg", "bite-53.jpg", "bite-54.jpg", "bite-55.jpg", "bite-56.jpg", "bite-57.jpg"];
const ART_ALT=["The £200 free ticket", "The fisherman who hoped for empty nets", "The flat that cost less but became impossible to find", "The town with a very strange reason to celebrate", "The American who bought a British promise", "The café that proved nothing", "The baker who owned nothing", "The shop with no price tags", "The island that could not build another boat", "The lighthouse nobody wanted to pay for", "The trainers that suddenly became priceless", "The bakery that started refusing orders", "The cinema ticket that paid for itself", "The hotel that refused a million dollars", "The painting that made two strangers happy", "The drink that came with a secret bill", "The two millionaires who weren't equally rich", "The ten-pound note that worked all day", "The factory that became popular overnight", "The town that made more with the same people", "The job nobody could fill", "The pay rise that made someone poorer", "The mayor with four excellent promises", "The road that paid for more than a road", "The invisible button that stopped a house purchase", "The school that fixed a factory", "The surgeon who hired a slower gardener", "The shoes that became expensive at the border", "The factory that asked for five years of help", "The holiday that got cheaper overnight", "The suitcase of imported gadgets", "The fifth slice of cake", "The gamer who liked two bundles equally", "The empty operating theatre", "The motorbike that sent a bill to the neighbours", "The restaurant with too many chefs", "The most expensive bottle of water", "The little café that became enormous", "The shop that turned down extra profit", "The factory that found clean air profitable", "The loaf that was worth more to one family", "The hospital that could not buy more nurses", "The pound that recruited its friends", "The forest that made the village rich twice", "The town that had jobs but no workers", "The money that appeared when nobody printed it", "The factory boom that worried the finance minister", "The medicine that arrived after the patient recovered", "The export boom that did not cure the deficit", "The country that promised one price for its money", "The twin countries on different planets", "The farmers with food nobody could buy", "The village that received a free tractor", "The phone that had no nationality", "The two countries that moved their border", "The car dealer who knew too much", "The pension form nobody read", "The lake that everyone loved to death"];
const art=(s)=>'<div class="art"><img src="'+ART_SRC[s.art]+'" alt="'+esc(s.illustrationTopic?'Thematic illustration: '+s.illustrationTopic:ART_ALT[s.art])+'" decoding="async" loading="lazy"></div>';
const rowByRef=r=>DATA.syllabus.find(x=>x.course+':'+x.code===r);
const matchCourse=m=>state.course==='all'||state.course===m.course||(m.course==='CIE'&&state.course===m.level)||(m.course==='IB'&&(state.course==='HL'||(state.course==='SL'&&m.level==='SL/HL')));
const refs=s=>s.refs.map(rowByRef).filter(Boolean);
const meta=s=>refs(s).map(r=>'<span>'+esc(r.course==='CIE'?'CAIE '+r.level:'IB '+r.level)+' '+esc(r.code)+'</span>').join('<span>·</span>');
const matchSearch=(...v)=>v.join(' ').toLowerCase().includes(state.search.toLowerCase());
function library(){stopAudio();state.story=null;state.complete=false;state.map=false;renderLibrary();if(!embed)scrollTo(0,0)}
function renderLibrary(){
 const available=DATA.stories.filter(s=>refs(s).some(matchCourse)&&matchSearch(s.title,s.topic,s.description,...s.refs,...refs(s).map(m=>m.title)));
 app.innerHTML='<h1>Economics, one story at a time.</h1><p class="intro">Read or listen to a story, discover the economics, then put your understanding into practice.</p><div class="toolbar"><div class="tabs" aria-label="Course filter">'+[['all','All'],['AS','Cambridge AS'],['A2','Cambridge A2'],['SL','IB SL'],['HL','IB HL']].map(([v,l])=>'<button data-course="'+v+'" class="'+(state.course===v?'active':'')+'" aria-pressed="'+(state.course===v)+'">'+l+'</button>').join('')+'</div><input id="search" class="search" aria-label="Search topics" placeholder="Search topics or syllabus codes…" value="'+esc(state.search)+'"></div><div class="section-head"><h2>Explore the Bites</h2><span>'+available.length+' available</span></div><div class="grid" id="tiles">'+available.map(s=>'<button class="tile" data-id="'+s.id+'">'+art(s)+'<div class="tile-body"><div class="meta">'+meta(s)+'</div><h3>'+esc(s.title)+'</h3><p>'+esc(s.description)+'</p><div class="tile-end"><span>'+s.minutes+' min · Story & practice</span><span>Read / listen →</span></div></div></button>').join('')+'</div>'+(!available.length?'<p class="intro">No completed Bites match this filter. Check the syllabus map below.</p>':'')+'<div class="section-head"><h2>Syllabus map</h2><span>All subsections · IB three-part codes are Bounomics identifiers</span></div><div id="map" class="map">'+mapHTML()+'</div>';
 app.querySelectorAll('[data-course]').forEach(b=>b.onclick=()=>{state.course=b.dataset.course;renderLibrary()});
 app.querySelector('#search').oninput=e=>{let pos=e.target.selectionStart;state.search=e.target.value;renderLibrary();let input=app.querySelector('#search');input.focus();input.setSelectionRange(pos,pos)};
 app.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>start(b.dataset.id));
 app.querySelectorAll('[data-embed-unit]').forEach(b=>b.onclick=()=>{const url='https://bounomics.github.io/bounomics-bites/?embed=1&unit='+b.getAttribute('data-embed-unit');if(typeof navigator!=='undefined'&&navigator.clipboard?.writeText){navigator.clipboard.writeText(url).then(()=>{b.textContent='Copied!'}).catch(()=>window.prompt('Copy this embed URL:',url))}else window.prompt('Copy this embed URL:',url)});

}
function mapHTML(){
 let rows=DATA.syllabus.filter(m=>matchCourse(m)&&matchSearch(m.code,m.title,m.group,m.course,m.level,DATA.stories.find(s=>s.id===m.bite)?.title));
 let groups={};rows.forEach(m=>{let k=m.course+' · '+m.parent+' · '+m.group;(groups[k]??=[]).push(m)});
 return Object.entries(groups).map(([k,rows])=>'<details '+(state.search?'open':'')+'><summary>'+esc(k)+' · '+rows.filter(m=>m.bite).length+'/'+rows.length+' ready</summary>'+rows.map(m=>'<div class="map-row"><b>'+esc(m.code)+'</b><span>'+esc(m.title)+' <small>('+m.level+')</small></span>'+(m.bite?'<div class="map-actions"><button class="smallbtn" data-id="'+m.bite+'">Open Bite</button><button class="smallbtn" data-embed-unit="'+esc(m.course+':'+m.code)+'">Copy embed URL</button></div>':'<span>Planned</span>')+'</div>').join('')+'</details>').join('') || '<p style="padding:16px">No matching syllabus topics.</p>';
}
function goTop(){if(typeof scrollTo==='function')scrollTo(0,0)}
function questions(s){return s.cards.filter(c=>c.kind==='predict')}
function start(id){let s=DATA.stories.find(s=>s.id===id);if(!s)return;stopAudio();Object.assign(state,{story:s,index:0,stage:'story',answers:{},first:{},notes:'',complete:false,audioIndex:0});renderReader();goTop()}
function coursePrompt(s){return state.course==='IB'||state.course==='HL'||state.course==='SL'?s.prompts.IB:state.course==='all'?'Cambridge: '+s.prompts.CIE+'\nIB: '+s.prompts.IB:s.prompts.CIE}
function renderReader(){
 const s=state.story;if(!s)return;
 const summary=state.stage==='summary';
 const listenText=summary?[s.summary.context,s.summary.explanation,s.summary.takeaway]:[...s.narrative,s.closingQuestion];
 let words=listenText.join(' ').split(/\s+/).length;
 let minutes=Math.max(1,Math.ceil(words/145));
 app.innerHTML='<div class="reader"><div class="reader-top"><button class="quiet" id="backLibrary">'+(summary?'← Back to story':'← All Bites')+'</button><span class="reading-meta">'+(summary?'2 of 3 · Concept summary':'1 of 3 · Storytime')+' · '+minutes+' min listen</span></div><div class="feature"><div class="feature-cover">'+art(s)+'<div class="audio-panel"><div class="audio-head"><button class="play" id="audio" aria-label="Play narration">▶</button><div><b id="audioLabel">'+(summary?'Listen to the explanation':'Listen to the story')+'</b><p id="audioStatus" role="status">'+(summary?'Economic explanation and key takeaway':'Full illustrated story')+'</p></div><button class="quiet" id="stopNarration" disabled>Stop</button></div><div class="listen-progress" role="progressbar" aria-label="Narration progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div id="audioProgress"></div></div><div class="audio-controls"><label>Voice<select id="voice" aria-label="Narration voice"><option value="">Best available English voice</option></select></label><label>Speed<select id="rate" aria-label="Narration speed"><option value="0.8">0.8×</option><option value="0.94">Natural</option><option value="1">1×</option><option value="1.15">1.15×</option></select></label></div><small class="audio-note">Voice quality depends on your device. Choose a natural or neural English voice if available.</small></div></div><article class="story-article">'+(summary?'<section class="concept-summary reveal-summary" id="conceptSummary"><p class="kicker">The economics behind the story</p><h1>'+esc(s.summary.title)+'</h1>'+(s.summary.context?'<p>'+esc(s.summary.context)+'</p>':'')+'<p>'+esc(s.summary.explanation)+'</p><div class="key-point"><strong>Key takeaway</strong><p>'+esc(s.summary.takeaway)+'</p></div><p class="meta">'+meta(s)+'</p></section><div class="article-end"><button class="primary" id="beginPractice">Practise your understanding →</button></div>':'<p class="kicker">BOUNOMICS BITES</p><h1>'+esc(s.title)+'</h1><p class="context">'+esc(s.context)+'</p><div class="narrative">'+s.narrative.map((p,i)=>'<p id="storyPara'+i+'">'+esc(p)+'</p>').join('')+'<p class="closing-question" id="closingQuestion">'+esc(s.closingQuestion)+'</p></div><div class="article-end"><button class="primary" id="revealConcept">Next: discover the economics →</button></div>')+'</article></div></div>';
 app.querySelector('#backLibrary').onclick=()=>{if(summary){stopAudio();state.stage='story';renderReader();goTop()}else library()};
 if(summary)app.querySelector('#beginPractice').onclick=()=>{stopAudio();state.stage='practice';state.index=0;renderPractice();goTop()};
 else app.querySelector('#revealConcept').onclick=()=>{stopAudio();state.stage='summary';renderReader();goTop()};
 app.querySelector('#audio').onclick=toggleNarration;
 app.querySelector('#stopNarration').onclick=()=>{stopAudio();audioMessage('Narration stopped.')};
 const rate=app.querySelector('#rate');rate.value=String(state.rate);rate.onchange=()=>{state.rate=Number(rate.value);stopAudio();audioMessage('Speed changed. Press play to restart.')};
 const voice=app.querySelector('#voice');voice.onchange=()=>{state.voice=voice.value;stopAudio();audioMessage('Voice changed. Press play to restart.')};populateVoices();
}
let activeSpeech=null, media=null, generation=0;
function synth(){return typeof window!=='undefined'&&window.speechSynthesis?window.speechSynthesis:null}
function rankVoice(v){
 const english=/^en(?:[-_]|$)/i.test(v.lang),british=/^en[-_]GB/i.test(v.lang),natural=/natural|neural|premium|enhanced|online|google uk|aria|sonia|ryan|libby|maisie/i.test(v.name);
 return (english?100:0)+(british?25:0)+(natural?45:0)+(!v.localService?5:0);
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
 if(label)label.textContent=state.playing&&!state.paused?'Narrating…':state.paused?'Narration paused':state.stage==='summary'?'Listen to the explanation':'Listen to the story';
 if(stop)stop.disabled=!state.playing&&!state.paused;
}
function progress(n){const e=document.querySelector('#audioProgress');if(e){e.style.width=Math.min(100,n)+'%';e.parentElement?.setAttribute('aria-valuenow',String(Math.round(n)))}}
function stopAudio(){
 generation++;state.playing=false;state.paused=false;state.audioIndex=0;activeSpeech=null;
 const api=synth();if(api)api.cancel();
 if(media){media.pause();media=null}
 progress(0);audioUI();
}
function narrativeParts(s){
 // Keep complete sentences together in short passages to avoid browser timeouts.
 const passages=(state.stage==='summary'?[s.summary.title+'.',s.summary.context,s.summary.explanation,s.summary.takeaway]:[s.title+'.',...s.narrative,s.closingQuestion]).filter(Boolean);
 return passages.flatMap(p=>{
  const sentences=p.split(/(?<=[.!?])\s+/);let current='',chunks=[];
  for(const sentence of sentences){const next=sentence.trim();if(!next)continue;if(current&&(current+' '+next).length>230){chunks.push(current);current=''}current+=(current?' ':'')+next}
  if(current)chunks.push(current);return chunks;
 })
}
function speakParts(parts,voice,token,index=0){
 if(token!==generation)return;
 if(index>=parts.length){state.playing=false;state.paused=false;activeSpeech=null;progress(100);audioUI();audioMessage(state.stage==='summary'?'Narration complete. Ready to practise.':'Story complete. Discover the economics on the next slide.');return}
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
 const recording=state.stage==='summary'?s.summaryAudio:s.storyAudio;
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
 state.playing=true;state.paused=false;progress(0);audioUI();audioMessage(voice?'Narrated by '+voice.name:'Using your browser’s default English voice.');speakParts(narrativeParts(s),voice,token);
}
if(synth()?.addEventListener){synth().addEventListener('voiceschanged',populateVoices)}
function renderPractice(){
 const s=state.story,qs=questions(s),i=state.index,c=qs[i],discuss=i===qs.length,selected=state.answers[i];
 app.innerHTML='<div class="practice-layout"><header class="practice-header"><button id="storyBack" class="quiet">← Back to concept summary</button><p class="reading-meta">3 of 3 · '+esc(s.topic)+' · Practice '+(i+1)+' of '+(qs.length+1)+'</p></header><div class="practice-progress" aria-label="Practice progress">'+[...qs,{}].map((_,j)=>'<span class="'+(j<=i?'filled':'')+'"></span>').join('')+'</div><section class="practice-card"><p class="kicker">'+(discuss?'Think deeper':'Apply the concept')+'</p><h1>'+esc(discuss?s.cards.find(c=>c.kind==='discuss').title:c.title)+'</h1><p>'+esc(discuss?s.cards.find(c=>c.kind==='discuss').body:c.body)+'</p>'+(discuss?'<div class="prompt"><strong>Course follow-on</strong><p>'+esc(coursePrompt(s)).replace(/\n/g,'<br>')+'</p></div><textarea class="notes" id="notes" aria-label="Private discussion notes" placeholder="Optional: write your reasoning here.">'+esc(state.notes)+'</textarea>':'<div class="choices">'+c.options.map((o,j)=>'<button class="choice '+(selected===j?(j===c.correct?'correct':'wrong'):'')+'" data-answer="'+j+'" aria-pressed="'+(selected===j)+'"><span class="letter">'+String.fromCharCode(65+j)+'</span><span>'+esc(o)+'</span>'+(selected===j?'<span aria-hidden="true">'+(j===c.correct?'✓':'×')+'</span>':'')+'</button>').join('')+'</div>'+(selected!==undefined?'<div class="feedback" role="status">'+esc(c.feedback[selected])+'</div>':''))+'<div class="practice-actions"><button class="secondary" id="prev" '+(i===0?'disabled':'')+'>← Previous</button><button class="primary" id="next" '+(!discuss&&selected===undefined?'disabled':'')+'>'+(discuss?'Finish ✓':'Next question →')+'</button></div></section></div>';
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
 app.innerHTML='<section class="completion"><p class="kicker">Lesson complete</p><h1>Think like an economist.</h1><p>You completed <strong>'+esc(s.title)+'</strong>.</p><div class="score">'+correct+' / '+qs.length+'</div><p>Correct on your first attempt</p><div class="key-point"><strong>Remember</strong><p>'+esc(s.summary.takeaway)+'</p></div><div class="practice-actions"><button class="secondary" id="retry">Try again</button><button class="primary" id="allBites">Explore more Bites →</button></div></section>';
 app.querySelector('#retry').onclick=()=>start(s.id);app.querySelector('#allBites').onclick=library;
}
document.addEventListener('keydown',e=>{if(state.stage!=='practice'||!state.story||e.target.closest('textarea,input,select,button,dialog')||document.querySelector('dialog[open]'))return;if(e.key==='ArrowRight'){e.preventDefault();step(1)}if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}});
document.querySelector('#libraryBtn').onclick=library;document.querySelector('#homeBrand').onclick=e=>{e.preventDefault();library()};
document.querySelector('#sourcesBtn').onclick=()=>document.querySelector('#sources').showModal();
const unit=params.get('unit'),direct=params.get('bite'),row=DATA.syllabus.find(m=>m.course+':'+m.code===unit),requested=(direct?(DATA.aliases[direct]||direct):row?.bite||DATA.aliases[unit]);if(requested&&DATA.stories.some(s=>s.id===requested)){if(unit&&state.course==='all'){let match=row||DATA.syllabus.find(m=>m.bite===requested&&m.course===unit.split(':')[0]);state.course=match?.course==='CIE'?match.level:match?.level==='HL'?'HL':'IB'}start(requested)}else{library();if(unit||requested){const p=document.createElement('p');p.className='feedback';p.textContent='No matching Bite found. Choose a story from the library.';app.prepend(p)}}
