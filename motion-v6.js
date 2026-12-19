'use strict';
const themeButton=document.querySelector('[data-theme-toggle]');
const motionReduced=matchMedia('(prefers-reduced-motion: reduce)');
function setTheme(theme){
 document.documentElement.dataset.theme=theme;
 if(themeButton){themeButton.setAttribute('aria-label',theme==='dark'?'Switch to light theme':'Switch to dark theme');themeButton.title=themeButton.getAttribute('aria-label');}
}
setTheme(document.documentElement.dataset.theme||'dark');
let themeTransition=null;
themeButton?.addEventListener('click',event=>{
 const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
 const apply=()=>{setTheme(next);try{localStorage.setItem('xeno-theme',next);}catch{}};
 if(!document.startViewTransition||motionReduced.matches){apply();return;}
 const rect=themeButton.getBoundingClientRect();
 const x=event.detail?event.clientX:rect.left+rect.width/2;
 const y=event.detail?event.clientY:rect.top+rect.height/2;
 const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
 const root=document.documentElement;
 themeTransition?.skipTransition();
 root.style.setProperty('--theme-x',x+'px');root.style.setProperty('--theme-y',y+'px');
 root.style.setProperty('--theme-radius',radius+'px');root.classList.add('theme-spread');
 const transition=document.startViewTransition(apply);themeTransition=transition;
 transition.finished.then(clean,clean);
 function clean(){if(themeTransition===transition){root.classList.remove('theme-spread');themeTransition=null;}}
});
function navigationSlider(nav){
 const links=[...nav.querySelectorAll('a')],current=links.find(a=>a.getAttribute('aria-current')==='page');
 if(!current)return;
 const slider=document.createElement('span');slider.className='nav-slider';slider.setAttribute('aria-hidden','true');nav.append(slider);
 const mobile=nav.classList.contains('mobile-nav');
 function box(link){
  const n=nav.getBoundingClientRect(),r=link.getBoundingClientRect();
  return mobile?{x:r.left-n.left,y:r.top-n.top,w:r.width,h:r.height}:
   {x:r.left-n.left+12,y:r.bottom-n.top-3,w:Math.max(12,r.width-24),h:2};
 }
 function styles(b){return {transform:'translate('+b.x+'px,'+b.y+'px)',width:b.w+'px',height:b.h+'px'};}
 function place(){if(!nav.getBoundingClientRect().width)return;Object.assign(slider.style,styles(box(current)));}
 place();
 let previous;
 try{
  const raw=sessionStorage.getItem('xeno-nav-slide');
  if(raw){const data=JSON.parse(raw);if(data.to===location.pathname&&Date.now()-data.time<10000)previous=links[data.from];}
 }catch{}
 if(previous&&previous!==current&&!motionReduced.matches&&nav.getBoundingClientRect().width){
  const end=styles(box(current));slider.animate([styles(box(previous)),end],{duration:320,easing:'cubic-bezier(.2,.75,.2,1)'});
 }
 links.forEach(a=>a.addEventListener('click',event=>{
  if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||a===current)return;
  try{sessionStorage.setItem('xeno-nav-slide',JSON.stringify({from:links.indexOf(current),to:new URL(a.href).pathname,time:Date.now()}));}catch{}
 }));
 addEventListener('resize',place);addEventListener('pageshow',place);
}
document.querySelectorAll('.site-header nav,.mobile-nav').forEach(navigationSlider);
const progress=document.querySelector('.scroll-progress');
let pending=false;
function updateProgress(){
 if(!progress)return;
 const max=document.documentElement.scrollHeight-innerHeight;
 progress.style.transform='scaleX('+(max>0?Math.min(1,Math.max(0,scrollY/max)):0)+')';
 pending=false;
}
function queueProgress(){if(!pending){pending=true;requestAnimationFrame(updateProgress);}}
addEventListener('scroll',queueProgress,{passive:true});addEventListener('resize',queueProgress);
addEventListener('load',queueProgress);addEventListener('pageshow',queueProgress);queueProgress();
document.querySelectorAll('.feature-image img,.platform-feature > img').forEach(img=>{
 if(img.complete)return;
 const frame=img.closest('.feature-image,.platform-feature');
 if(!frame)return;
 frame.classList.add('media-loading');
 const done=()=>{frame.classList.remove('media-loading');frame.classList.add('media-ready');};
 img.addEventListener('load',done,{once:true});img.addEventListener('error',done,{once:true});
});
