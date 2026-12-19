'use strict';
const themeButton=document.querySelector('[data-theme-toggle]');
function setTheme(theme){
 document.documentElement.dataset.theme=theme;
 if(themeButton){themeButton.setAttribute('aria-label',theme==='dark'?'Switch to light theme':'Switch to dark theme');themeButton.title=themeButton.getAttribute('aria-label');}
}
setTheme(document.documentElement.dataset.theme||'dark');
themeButton?.addEventListener('click',()=>{
 const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
 const apply=()=>{setTheme(next);try{localStorage.setItem('xeno-theme',next);}catch{}};
 if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.startViewTransition(apply);
 else apply();
});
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
