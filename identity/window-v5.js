'use strict';
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let activeDialog=null,dialogAnimation=null,returnFocus=null,closing=false,origin={x:0,y:0};
function pointFor(event,element){
 const rect=element.getBoundingClientRect();
 return event&&event.detail!==0?{x:event.clientX,y:event.clientY}:{x:rect.left+rect.width/2,y:rect.top+rect.height/2};
}
function windowFrames(point){
 const rect=activeDialog.getBoundingClientRect();
 const dx=point.x-(rect.left+rect.width/2),dy=point.y-(rect.top+rect.height/2);
 return [
  {transform:'translate('+dx+'px,'+dy+'px) scale(.08)',opacity:.15,borderRadius:'28px'},
  {transform:'translate(0,0) scale(1)',opacity:1,borderRadius:'18px'}
 ];
}
function openWindow(kind,event,trigger){
 if(activeDialog?.open)return;
 origin=pointFor(event,trigger);returnFocus=trigger;
 const dialog=document.createElement('dialog');dialog.className='window-dialog';dialog.setAttribute('aria-labelledby','window-title');
 const share=kind==='share';
 dialog.innerHTML='<div class="window-head"><h2 id="window-title">'+(share?'Share this page':'Identity card')+'</h2><button class="window-close" type="button" aria-label="Close window">×</button></div>'+
 (share?'<p>Copy the link to this page.</p><code class="window-url"></code><div class="window-actions"><button type="button" class="button primary window-copy">Copy link</button><button type="button" class="button secondary window-native" hidden>Share</button></div>':
 '<div class="window-profile"><img src="avatar.webp" alt=""><div><strong>Xeno7YT</strong><p>Creator profile</p></div></div><p>Creator, gamer, student and coder.</p><div class="window-actions"><a class="button primary window-download" href="about.html">View profile</a></div>');
 document.body.append(dialog);activeDialog=dialog;
 if(share){
  const url=location.origin+location.pathname;dialog.querySelector('.window-url').textContent=url;
  dialog.querySelector('.window-copy').onclick=()=>{if(typeof copyText==='function')copyText(url);};
  const native=dialog.querySelector('.window-native');
  if(navigator.share){native.hidden=false;native.onclick=()=>navigator.share({title:'Xeno7YT Digital Identity',url}).catch(()=>{});}
 }
 dialog.querySelector('.window-close').onclick=closeWindow;
 dialog.addEventListener('cancel',e=>{e.preventDefault();closeWindow();});
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeWindow();}});
 dialog.showModal();
 if(!reducedMotion.matches&&dialog.animate)dialogAnimation=dialog.animate(windowFrames(origin),{duration:300,easing:'cubic-bezier(.2,.75,.2,1)',fill:'none'});
}
function closeWindow(){
 if(!activeDialog||closing)return;
 closing=true;const dialog=activeDialog;
 dialogAnimation?.cancel();
 const finish=()=>{dialog.close();dialog.remove();activeDialog=null;dialogAnimation=null;closing=false;returnFocus?.focus();};
 if(reducedMotion.matches||!dialog.animate){finish();return;}
 dialogAnimation=dialog.animate(windowFrames(origin).reverse(),{duration:180,easing:'ease-in',fill:'forwards'});
 dialogAnimation.finished.then(finish,finish);
}
document.querySelectorAll('[data-window-share]').forEach(b=>b.addEventListener('click',e=>openWindow('share',e,b)));
document.querySelectorAll('[data-window-card]').forEach(b=>b.addEventListener('click',e=>openWindow('card',e,b)));
document.querySelectorAll('img[data-skeleton]').forEach(img=>{
 const frame=img.closest('.feature-image,.platform-feature,.identity-stage');
 if(!frame)return;
 const done=()=>{img.classList.add('image-ready');frame.classList.remove('media-skeleton');};
 if(img.complete){done();return;}
 frame.classList.add('media-skeleton');img.addEventListener('load',done,{once:true});img.addEventListener('error',done,{once:true});
});
if(document.documentElement.classList.contains('origin-reveal')){
 const clearOrigin=()=>document.documentElement.classList.remove('origin-reveal');
 addEventListener('pagereveal',e=>{if(e.viewTransition)e.viewTransition.finished.then(clearOrigin,clearOrigin);else setTimeout(clearOrigin,600);},{once:true});
 setTimeout(clearOrigin,1500);
}
