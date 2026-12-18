'use strict';
const menu=document.querySelector('.menu-button');
const nav=document.querySelector('#site-nav');
function closeMenu(){
  if(!menu||!nav)return;
  menu.setAttribute('aria-expanded','false');nav.classList.remove('open');
}
if(menu&&nav){
  menu.addEventListener('click',()=>{
    const open=menu.getAttribute('aria-expanded')!=='true';
    menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);
  });
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
  document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))closeMenu();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
  window.addEventListener('resize',()=>{if(innerWidth>740)closeMenu();});
}
document.querySelectorAll('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());
let toastTimer;
function notify(message){
  const el=document.querySelector('.toast');if(!el)return;
  el.textContent=message;el.classList.add('visible');clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.classList.remove('visible'),2800);
}
async function copyText(value){
  try{await navigator.clipboard.writeText(value);notify('Copied to clipboard');}
  catch{
    const el=document.createElement('textarea');el.value=value;el.style.position='fixed';el.style.opacity='0';
    document.body.append(el);el.select();const ok=document.execCommand('copy');el.remove();
    notify(ok?'Copied to clipboard':'Copy the displayed address manually');
  }
}
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',()=>copyText(b.dataset.copy)));
document.querySelectorAll('[data-share]').forEach(b=>b.addEventListener('click',async()=>{
  const url=location.origin+location.pathname;
  try{if(navigator.share)await navigator.share({title:'Xeno7YT Digital Identity',url});else await copyText(url);}
  catch(e){if(e.name!=='AbortError')await copyText(url);}
}));
document.querySelectorAll('[data-qr]').forEach(b=>b.addEventListener('click',()=>{
  const panel=document.getElementById(b.dataset.qr);if(!panel)return;
  const open=panel.hidden;panel.hidden=!open;b.setAttribute('aria-expanded',String(open));
  const label=open?'Hide QR code':'Show QR code';
  if(b.lastChild?.nodeType===Node.TEXT_NODE)b.lastChild.textContent=' '+label;
  else b.append(document.createTextNode(' '+label));
}));
document.querySelectorAll('.identity-card').forEach(card=>{
  const inner=card.querySelector('.card-inner');
  const control=card.closest('.identity-stage,.card-preview')?.querySelector('.flip-control');
  let flipped=false,startX=0,dragging=false,moved=false,suppress=false;
  function toggle(){
    flipped=!flipped;card.classList.toggle('flipped',flipped);
    card.setAttribute('aria-pressed',String(flipped));
    card.setAttribute('aria-label',flipped?'Show front of identity card':'Show back of identity card');
  }
  card.addEventListener('click',()=>{if(suppress){suppress=false;return;}toggle();});
  control?.addEventListener('click',toggle);
  card.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    startX=e.clientX;dragging=true;moved=false;card.setPointerCapture(e.pointerId);
  });
  card.addEventListener('pointermove',e=>{
    if(!dragging)return;const dx=e.clientX-startX;
    if(Math.abs(dx)>8)moved=true;
    if(moved){inner.style.transition='none';inner.style.transform='rotateY('+((flipped?180:0)+dx*.55)+'deg)';}
  });
  function finish(e,cancel){
    if(!dragging)return;dragging=false;const dx=e.clientX-startX;
    inner.style.transition='';inner.style.transform='';
    if(moved){suppress=true;setTimeout(()=>suppress=false,0);if(!cancel&&Math.abs(dx)>35)toggle();}
  }
  card.addEventListener('pointerup',e=>finish(e,false));
  card.addEventListener('pointercancel',e=>finish(e,true));
});
const amount=document.querySelector('#amount'),upi=document.querySelector('#upi-open');
if(amount&&upi&&window.XENO_PAYMENTS){
  function update(){
    const params=new URLSearchParams({pa:window.XENO_PAYMENTS.upiId,pn:'Xeno7YT',cu:'INR'});
    if(amount.value&&amount.validity.valid)params.set('am',amount.value);
    upi.href='upi://pay?'+params.toString();
  }
  amount.addEventListener('input',update);
  upi.addEventListener('click',e=>{if(!amount.reportValidity())e.preventDefault();else update();});
  update();
}
const download=document.querySelector('#download-card');
if(download)download.addEventListener('click',async()=>{
  try{
    const avatar=new Image();avatar.src='avatar.webp';await avatar.decode();
    const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=730;
    const ctx=canvas.getContext('2d'),bg=ctx.createLinearGradient(0,0,1200,730);
    bg.addColorStop(0,'#382623');bg.addColorStop(1,'#18191c');ctx.fillStyle=bg;ctx.fillRect(0,0,1200,730);
    ctx.strokeStyle='#f36a5e33';ctx.lineWidth=2;
    for(let i=0;i<28;i++){ctx.beginPath();ctx.ellipse(1120,70,70+i*28,40+i*18,-.2,0,Math.PI*2);ctx.stroke();}
    ctx.fillStyle='#f36a5e';ctx.font='700 27px sans-serif';ctx.fillText('XENO7YT  /  CREATOR ID',55,70);
    ctx.save();ctx.beginPath();ctx.roundRect(55,185,215,215,30);ctx.clip();ctx.drawImage(avatar,55,185,215,215);ctx.restore();
    ctx.fillStyle='#f2f1ef';ctx.font='700 82px sans-serif';ctx.fillText('Xeno7YT',310,278);
    ctx.fillStyle='#bdb2ae';ctx.font='30px sans-serif';ctx.fillText('Creator profile',315,335);
    ctx.strokeStyle='#80564d';ctx.beginPath();ctx.moveTo(55,550);ctx.lineTo(1145,550);ctx.stroke();
    ctx.fillStyle='#dbc1b9';ctx.font='500 27px sans-serif';ctx.fillText('CREATOR  ·  GAMER  ·  STUDENT  ·  CODER',55,610);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Export failed');
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Xeno7YT-Identity-Card.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);notify('Identity card saved');
  }catch{notify('Unable to save the card on this device');}
});
