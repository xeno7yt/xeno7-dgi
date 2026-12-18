const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
const links = [...nav.querySelectorAll('a')];
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  nav.classList.remove('open');
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
});
links.forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
document.addEventListener('click', event => {
  if (!nav.contains(event.target) && !menu.contains(event.target)) closeMenu();
});
function updateActive() {
  const marker = window.scrollY + 150;
  let current = 'home';
  for (const link of links) {
    const section = document.querySelector(link.getAttribute('href'));
    if (section && section.offsetTop <= marker) current = section.id;
  }
  links.forEach(link => {
    const active = link.hash === '#' + current;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateActive, {passive:true});
window.addEventListener('resize', updateActive);
updateActive();
document.querySelector('#year').textContent = new Date().getFullYear();
let timer;
function toast(message) {
  const node = document.querySelector('.toast');
  node.textContent = message;
  node.style.display = 'block';
  clearTimeout(timer);
  timer = setTimeout(() => node.style.display = 'none', 2800);
}
document.querySelector('#share').addEventListener('click', async () => {
  const url = location.href.split('#')[0];
  try {
    if (navigator.share) await navigator.share({title:'Xeno7YT Digital Identity',url});
    else { await navigator.clipboard.writeText(url); toast('Profile link copied'); }
  } catch (error) {
    if (error.name !== 'AbortError') {
      try { await navigator.clipboard.writeText(url); toast('Profile link copied'); }
      catch { toast('Copy the address from your browser'); }
    }
  }
});
document.querySelector('#save-card').addEventListener('click', () => {
  const paths = Array.from({length:25}, (_,i) => {
    const r = 50+i*11;
    return '<ellipse cx="650" cy="120" rx="'+(r*1.5)+'" ry="'+r+'"/>';
  }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="600" viewBox="0 0 1000 600">
  <defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#41271e"/><stop offset="1" stop-color="#141719"/></linearGradient></defs>
  <rect x="2" y="2" width="996" height="596" rx="30" fill="url(#bg)" stroke="#a46649" stroke-width="3"/>
  <g fill="none" stroke="#9d5737" opacity=".35" stroke-width="2">${paths}</g>
  <g font-family="Arial,sans-serif" fill="#f2f1ed">
  <text x="54" y="78" font-size="27" letter-spacing="4" fill="#ff9b58">XENO7YT / DIGITAL IDENTITY</text>
  <path transform="translate(52 190) scale(1.8)" fill="#ff7944" d="M8 15h22l20 25 20-25h22L62 50l30 35H69L50 61 30 85H8l30-35z"/>
  <text x="260" y="255" font-size="21" letter-spacing="4" fill="#ff9b58">CREATOR PROFILE</text>
  <text x="255" y="345" font-size="85" font-weight="bold">Xeno7YT</text>
  <path d="M54 490H946" stroke="#a46649"/><text x="54" y="540" font-size="24" letter-spacing="3" fill="#d7b6a6">CREATOR · GAMER · STUDENT · CODER</text>
  </g></svg>`;
  const url = URL.createObjectURL(new Blob([svg], {type:'image/svg+xml'}));
  const a = document.createElement('a'); a.href=url; a.download='Xeno7YT-Digital-Identity.svg';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url), 1000);
  toast('Identity card saved');
});
