'use strict';
/* Shared, dependency-free narration for illustrated and whole-image comics. */
(function(root){
 const KEY='bounomics-comics-playback-v1',RATES=[0.75,0.9,1,1.15,1.3];
 const defaults={audio:true,autoplay:true,rate:1};
 function preferences(storage){
  try{const p=JSON.parse(storage?.getItem(KEY)||'{}')||{};return {audio:typeof p.audio==='boolean'?p.audio:true,autoplay:typeof p.autoplay==='boolean'?p.autoplay:true,rate:RATES.includes(p.rate)?p.rate:1}}catch{return {...defaults}}
 }
 function speakerName(s,name){return s.characters?.find(c=>c.name.toLowerCase()===name.replace(/\s*\([^)]*\)\s*$/,'').toLowerCase())?.name||name.replace(/\s*\([^)]*\)\s*$/,'')}
 function segments(s,item){
  const out=[];const add=(speaker,text,target,displayName)=>{if(String(text||'').trim())out.push({speaker:speakerName(s,speaker),text:String(text).trim(),target,label:displayName||speakerName(s,speaker)})};
  if(item.type==='vocabulary'){
   s.vocabulary.forEach((v,i)=>{add('Narrator',v.term+'. '+v.definition,'v'+i,v.term);add('Narrator','In the story: '+v.example,'v'+i,v.term)});
  }else{
   const p=item.p;
   if(p.panels?.length){p.panels.forEach((a,i)=>{add('Narrator',a.caption,'p'+i+'c');a.dialogue.forEach((l,j)=>add(l.speaker,l.text,'p'+i+'d'+j,l.speaker))});}
   else {
    // The pilot's artwork contains baked-in balloons; its accessible transcript
    // supplies a live, speaker-labelled caption without modifying the images.
    for(const line of String(p.transcript||p.context||'').split(/\n+/)){
     const stripped=line.trim().replace(/^Panel\s+\d+\s*[—–:-]\s*/i,'');if(!stripped)continue;
     const match=stripped.match(/^([A-Z][A-Z .’'()-]{0,36}):\s*(.+)$/);
     if(match){const n=match[1].trim(),person=s.characters?.find(c=>c.name.toUpperCase()===n);add(person?.name||n,match[2],'t'+out.length,person?.name||n);}
     else add('Narrator',stripped,'t'+out.length);
    }
   }
  }
  return out;
 }
 const voiceGender=v=>/female|woman|sonia|libby|maisie|susan|hazel|serena|karen|kate|samantha|zira|aria|jenny|emma|olivia/i.test(v.name)?'female':/male|man|ryan|george|daniel|guy|david|mark|thomas|oliver|james|brian/i.test(v.name)?'male':'';
 function rank(v){return (/^en[-_]GB/i.test(v.lang)?100:0)+(/natural|neural|premium|enhanced|online|google uk|aria|sonia|ryan|libby|maisie/i.test(v.name)?45:0)+(!v.localService?5:0)}
 function profile(character,index){
  if(character?.voice){const v=character.voice;return {gender:v.gender||'',pitch:typeof v.pitch==='number'?Math.max(.6,Math.min(1.6,v.pitch)):1}}
  const r=character?.role||'';
  const gender=/sister|daughter|mother|woman|girl/i.test(r)?'female':/brother|father|son\b|man\b|boy/i.test(r)?'male':'';
  return {gender,pitch:gender==='female'?1.12:gender==='male'?.92:[1.06,.90,1.18,.82][index%4]}
 }
 function voicesFor(s,api){
  let english=[];try{english=(api?.getVoices()||[]).filter(v=>/^en(?:[-_]|$)/i.test(v.lang)).sort((a,b)=>rank(b)-rank(a))}catch{}
  const british=english.filter(v=>/^en[-_]GB/i.test(v.lang)),pool=british.length?british:english,used=new Set(),map=new Map();
  const narrator=pool[0];if(narrator)used.add(narrator.voiceURI||narrator.name);
  map.set('Narrator',{voice:narrator,pitch:1});
  (s.characters||[]).forEach((c,i)=>{
   const p=profile(c,i);const free=pool.filter(v=>!used.has(v.voiceURI||v.name));
   const voice=(p.gender&&free.find(v=>voiceGender(v)===p.gender))||free[0]||(p.gender&&pool.find(v=>voiceGender(v)===p.gender))||pool[(i+1)%pool.length];
   if(voice)used.add(voice.voiceURI||voice.name);
   map.set(c.name,{voice,pitch:p.pitch});
  });return map
 }
 function estimate(text,rate){return Math.max(1500,(String(text).trim().split(/\s+/).length/145*60000+550)/rate)}
 class Controller{
  constructor(options={}){
   this.api=options.api??root.speechSynthesis;this.Utterance=options.Utterance??root.SpeechSynthesisUtterance;
   this.setTimer=options.setTimer||root.setTimeout?.bind(root);this.clearTimer=options.clearTimer||root.clearTimeout?.bind(root);
   this.storage=options.storage;this.onUpdate=options.onUpdate||(()=>{});this.onHighlight=options.onHighlight||(()=>{});this.onAdvance=options.onAdvance||(()=>{});
   this.prefs=preferences(this.storage);this.token=0;this.timer=null;this.watchdog=null;this.parts=[];this.index=0;this.state='idle';this.story=null;this.end=false;this.fallback=false;this.current=null;this.recording=null;this.message='Ready to read or listen.';
  }
  get playing(){return this.state==='playing'||this.state==='waiting'}
  update(){this.onUpdate(this)}
  cancel(){
   this.token++;if(this.timer!==null)this.clearTimer?.(this.timer);if(this.watchdog!==null)this.clearTimer?.(this.watchdog);this.timer=null;this.watchdog=null;this.current=null;
   if(this.recording){try{this.recording.pause();this.recording.onended=null;this.recording.onerror=null}catch{}this.recording=null}
   try{this.api?.cancel()}catch{}
  }
  load(story,item,last=false,play=false){
   this.cancel();this.story=story;this.parts=segments(story,item).map(part=>{const rec=item.p?.recordings?.[part.target];return rec?.text===part.text&&typeof rec.src==='string'?{...part,recording:rec.src}:part});this.index=0;this.end=last;this.state='idle';this.message='Press Start to listen or read along.';this.onHighlight(null);this.update();if(play&&(this.prefs.audio||this.prefs.autoplay))this.start(false)
  }
  stop(){this.cancel();this.state='idle';this.index=0;this.onHighlight(null);this.message='Ready to read or listen.';this.update()}
  save(){try{this.storage?.setItem(KEY,JSON.stringify(this.prefs))}catch{}}
  setPreference(k,v){
   if(k==='rate'){v=Number(v);if(!RATES.includes(v))return}else if(k==='audio'||k==='autoplay')v=!!v;else return;
   if(this.prefs[k]===v)return;this.prefs[k]=v;this.save();
   if(!this.prefs.audio&&!this.prefs.autoplay){this.cancel();this.state='paused';this.message='Manual reading mode.';this.onHighlight(null);this.update();return}
   if(k==='autoplay'){if(this.state==='waiting'&&!v){this.cancel();this.state='complete';this.message='Slide complete. Press Next when ready.'}this.update();return}
   if(this.state==='playing'){this.cancel();if(k==='audio'&&v)this.fallback=false;this.speakCurrent()}else this.update();
  }
  toggle(){
   if(this.playing){this.cancel();this.state='paused';this.message='Paused. Press Resume to continue.';this.update();return}
   if(this.state==='paused'&&this.index>=this.parts.length){this.finish();return}
   this.start(this.state==='complete'||this.state==='idle')
  }
  start(reset=false){
   if(!this.story||(!this.prefs.audio&&!this.prefs.autoplay))return;
   this.cancel();if(reset)this.index=0;this.fallback=false;this.state='playing';this.speakCurrent()
  }
  replay(){this.start(true)}
  speakCurrent(){
   if(this.index>=this.parts.length){this.finish();return}
   this.state='playing';const segment=this.parts[this.index],token=++this.token;this.onHighlight(segment);
   const silent=()=>{if(token!==this.token)return;this.message=this.prefs.audio?'Speech unavailable; continuing with timed reading.':'Reading along silently.';this.update();this.timer=this.setTimer?.(()=>this.done(token),estimate(segment.text,this.prefs.rate))??null};
   if(!this.prefs.audio){silent();return}
   if(segment.recording&&root.Audio&&!this.skipRecording){
    try{
     const a=this.media||(this.media=new root.Audio());a.src=segment.recording;this.recording=a;a.preload='auto';a.playbackRate=this.prefs.rate;
     const fail=()=>{if(token!==this.token)return;this.cancel();this.skipRecording=true;this.speakCurrent();this.skipRecording=false};
     a.onended=()=>this.done(token);a.onerror=fail;
     this.message='AI voice recording · '+segment.label;this.update();
     this.watchdog=this.setTimer?.(fail,Math.max(20000,estimate(segment.text,this.prefs.rate)*4))??null;
     a.play().catch(fail);return
    }catch{this.cancel();this.skipRecording=true;this.speakCurrent();this.skipRecording=false;return}
   }
   if(this.fallback||!this.api||!this.Utterance){silent();return}
   let u;try{
    const v=voicesFor(this.story,this.api).get(segment.speaker)||{pitch:1};u=new this.Utterance(segment.text.replace(/\s−\s/g,' minus '));this.current=u;u.lang=v.voice?.lang||'en-GB';if(v.voice)u.voice=v.voice;u.rate=this.prefs.rate;u.pitch=v.pitch;
    this.message='Reading aloud · '+segment.label;this.update();
    u.onstart=()=>{if(token===this.token){this.message='Reading aloud · '+segment.label;this.update()}};
    u.onend=()=>this.done(token);
    const fail=()=>{if(token!==this.token)return;this.cancel();this.fallback=true;this.speakCurrent()};
    u.onerror=fail;
    // A dead or unavailable device voice must not leave autoplay stuck.
    this.watchdog=this.setTimer?.(fail,Math.max(18000,estimate(segment.text,this.prefs.rate)*3.5))??null;
    this.api.speak(u)
   }catch{if(token===this.token){this.cancel();this.fallback=true;this.speakCurrent()}}
  }
  done(token){
   if(token!==this.token||this.state!=='playing')return;
   if(this.watchdog!==null)this.clearTimer?.(this.watchdog);this.watchdog=null;this.timer=null;this.current=null;if(this.recording){this.recording.onended=null;this.recording.onerror=null;this.recording=null}this.index++;this.speakCurrent()
  }
  finish(){
   this.cancel();this.index=this.parts.length;this.onHighlight(null);
   if(this.prefs.autoplay&&!this.end){this.state='waiting';this.message='Slide complete. Next slide in a moment…';this.update();const t=this.token;this.timer=this.setTimer?.(()=>{if(t===this.token&&this.state==='waiting'&&this.prefs.autoplay){this.timer=null;this.onAdvance()}},1100)??null}
   else{this.state='complete';this.message=this.end?'Comic complete. Read again or return to the collection.':'Slide complete. Press Next when ready.';this.update()}
  }
 }
 root.ComicNarration={Controller,segments,voicesFor,preferences,RATES,KEY,estimate};
 if(typeof module!=='undefined')module.exports=root.ComicNarration
})(typeof window==='undefined'?globalThis:window);
