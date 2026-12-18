'use strict';
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#main-nav');
function closeMenu() {
  if (!menu || !nav) return;
  menu.setAttribute('aria-expanded','false');
  nav.classList.remove('open');
}
if (menu && nav) {
  menu.addEventListener('click',()=>{
    const open=menu.getAttribute('aria-expanded')!=='true';
    menu.setAttribute('aria-expanded',String(open));
    nav.classList.toggle('open',open);
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
  document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))closeMenu();});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
}
const year=document.querySelector('[data-year]');
if(year)year.textContent=new Date().getFullYear();
let toastTimer;
function notify(message){
  const t=document.querySelector('.toast');
  if(!t)return;
  t.textContent=message;t.classList.add('visible');
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('visible'),3000);
}
async function copyText(value){
  try{await navigator.clipboard.writeText(value);notify('Copied to clipboard');}
  catch{
    const el=document.createElement('textarea');el.value=value;el.style.position='fixed';el.style.opacity='0';document.body.append(el);el.select();
    const ok=document.execCommand('copy');el.remove();notify(ok?'Copied to clipboard':'Copy the displayed address manually');
  }
}
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',()=>copyText(b.dataset.copy)));
document.querySelectorAll('[data-share]').forEach(b=>b.addEventListener('click',async()=>{
  const url=new URL('index.html',location.href).href;
  try{if(navigator.share)await navigator.share({title:'Xeno7YT Digital Identity',url});else await copyText(url);}
  catch(e){if(e.name!=='AbortError')await copyText(url);}
}));
const payments=window.XENO_PAYMENTS;
if(payments && document.querySelector('#upi-open')){
  const upi=document.querySelector('#upi-open'),amount=document.querySelector('#amount');
  function updateUPI(){
    const params=new URLSearchParams({pa:payments.upiId,pn:'Xeno7YT',cu:'INR'});
    if(amount.value && amount.validity.valid)params.set('am',amount.value);
    upi.href='upi://pay?'+params.toString();
  }
  amount.addEventListener('input',updateUPI);
  upi.addEventListener('click',e=>{if(!amount.reportValidity())e.preventDefault();else updateUPI();});
  updateUPI();
  const ltc=payments.litecoinAddress.trim();
  if(ltc){
    document.querySelector('#ltc-pending').hidden=true;
    const box=document.querySelector('#ltc-ready');box.hidden=false;
    document.querySelector('#ltc-address').textContent=ltc;
    document.querySelector('#ltc-copy').addEventListener('click',()=>copyText(ltc));
    document.querySelector('#ltc-open').href='litecoin:'+encodeURIComponent(ltc);
  }
}
const cardButton=document.querySelector('#download-card');
if(cardButton)cardButton.addEventListener('click',async()=>{
  try{
    const avatar=new Image();avatar.src='avatar.webp';await avatar.decode();
    const c=document.createElement('canvas');c.width=1200;c.height=720;
    const x=c.getContext('2d'),g=x.createLinearGradient(0,0,1200,720);
    g.addColorStop(0,'#322024');g.addColorStop(1,'#14171a');x.fillStyle=g;x.fillRect(0,0,1200,720);
    x.strokeStyle='#f04e5055';x.lineWidth=2;
    for(let i=0;i<22;i++){x.beginPath();x.ellipse(1120,40,80+i*26,40+i*17,-.2,0,Math.PI*2);x.stroke();}
    x.fillStyle='#f04e50';x.font='600 25px sans-serif';x.fillText('XENO7YT  /  DIGITAL IDENTITY',54,69);
    x.save();x.beginPath();x.roundRect(54,175,220,220,35);x.clip();x.drawImage(avatar,54,175,220,220);x.restore();
    x.fillStyle='#f4f2ed';x.font='700 82px sans-serif';x.fillText('Xeno7YT',310,285);
    x.fillStyle='#b9b1aa';x.font='30px sans-serif';x.fillText('Creator profile',314,341);
    x.strokeStyle='#754548';x.beginPath();x.moveTo(54,540);x.lineTo(1146,540);x.stroke();
    x.fillStyle='#e9d8cd';x.font='500 28px sans-serif';x.fillText('CREATOR  ·  GAMER  ·  STUDENT  ·  CODER',54,604);
    const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));
    if(!blob)throw Error('Export failed');
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Xeno7YT-Identity-Card.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);notify('Identity card saved');
  }catch{notify('Unable to save the card on this device');}
});

document.querySelectorAll('.flip-card').forEach(card=>{
  const inner=card.querySelector('.card-inner');
  let flipped=false,startX=0,dragging=false,moved=false,suppress=false;
  function toggle(){
    flipped=!flipped;
    card.classList.toggle('flipped',flipped);
    card.setAttribute('aria-pressed',String(flipped));
    card.setAttribute('aria-label',flipped?'Flip identity card to front':'Flip identity card to back');
  }
  card.addEventListener('click',()=>{if(suppress){suppress=false;return;}toggle();});
  card.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    startX=e.clientX;dragging=true;moved=false;
    card.setPointerCapture(e.pointerId);
  });
  card.addEventListener('pointermove',e=>{
    if(!dragging)return;
    const dx=e.clientX-startX;
    if(Math.abs(dx)>8)moved=true;
    if(moved){inner.style.transition='none';inner.style.transform='rotateY('+((flipped?180:0)+dx*.55)+'deg)';}
  });
  function finish(e,cancel){
    if(!dragging)return;
    dragging=false;
    const dx=e.clientX-startX;
    inner.style.transition='';inner.style.transform='';
    if(moved){suppress=true;setTimeout(()=>suppress=false,0);if(!cancel&&Math.abs(dx)>35)toggle();}
  }
  card.addEventListener('pointerup',e=>finish(e,false));
  card.addEventListener('pointercancel',e=>finish(e,true));
});
const qrToggle=document.querySelector('#qr-toggle');
if(qrToggle)qrToggle.addEventListener('click',()=>{
  const panel=document.querySelector('#qr-panel'),open=panel.hidden;
  panel.hidden=!open;qrToggle.setAttribute('aria-expanded',String(open));
  qrToggle.textContent=open?'Hide QR code ↑':'Generate QR code ↓';
});

const ltcQrToggle=document.querySelector('#ltc-qr-toggle');
if(ltcQrToggle)ltcQrToggle.addEventListener('click',()=>{
  const panel=document.querySelector('#ltc-qr-panel'),open=panel.hidden;
  panel.hidden=!open;ltcQrToggle.setAttribute('aria-expanded',String(open));
  ltcQrToggle.textContent=open?'Hide Litecoin QR code':'Show Litecoin QR code';
});
