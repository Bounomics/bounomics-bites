// Non-destructive enhancement: the original reader remains the source of truth.
(()=>{
 const source=document.currentScript.src,comicBase=new URL('./',source);
 const isBusiness=location.pathname.split('/').includes('business');
 const collection=isBusiness?'business':'economics';
 const incoming=new URLSearchParams(location.search);
 function url(storyId,course){
   const u=new URL(comicBase);u.searchParams.set('collection',collection);
   if(incoming.get('embed')==='1')u.searchParams.set('embed','1');
   if(incoming.get('unit')&&typeof state!=='undefined'&&state.story?.id===storyId){
      const mapped=DATA.syllabus.find(r=>r.course+':'+r.code===incoming.get('unit'));
      if(mapped?.bite===storyId)u.searchParams.set('unit',incoming.get('unit'));
   }
   if(!u.searchParams.has('unit')&&storyId)u.searchParams.set('bite',storyId);
   if(course&&course!=='all')u.searchParams.set('course',course);
   return u.href;
 }
 if(incoming.get('view')==='comic'){
   const u=new URL(comicBase);for(const k of ['unit','bite','course','embed'])if(incoming.has(k))u.searchParams.set(k,incoming.get(k));
   u.searchParams.set('collection',collection);location.replace(u.href);return;
 }
 const mount=document.querySelector('#app');if(!mount)return;
 function enhance(){
  if(typeof state==='undefined')return;
  let anchor=mount.querySelector('.reader-top')||mount.querySelector('.toolbar');
  if(!anchor||anchor.querySelector('[data-comic-link]'))return;
  const a=document.createElement('a');a.dataset.comicLink='1';a.href=url(state.story?.id,state.course);
  a.textContent=state.story?'Read as a Comic →':'Explore Comics →';a.className='comic-switch';
  a.style.cssText='display:inline-flex;align-items:center;border:1px solid #222;padding:8px 13px;border-radius:8px;color:#212121;background:#fff;font-weight:800;text-decoration:none;font-size:14px;white-space:nowrap';
  anchor.append(a);
 }
 new MutationObserver(enhance).observe(mount,{childList:true,subtree:true});enhance();
})();
