'use strict';

const state = document.querySelector('#profile-state');
const messages = {
  gmail: 'Use a verified @gmail.com address to sign in.',
  failed: 'Sign-in did not complete. Try again.',
  unavailable: 'Gmail sign-in is currently unavailable.'
};

fetch('/account.php?action=status', {cache: 'no-store'})
  .then(response => {
    if (!response.ok) throw Error('Profile service unavailable.');
    return response.json();
  })
  .then(data => {
    if (data.profile) {
      document.querySelector('#profile-name').textContent = data.profile;
      document.querySelector('#profile-csrf').value = data.csrf;
      const logo = document.querySelector('#profile-logo');
      const code = data.profile.split('-').pop().toUpperCase();
      logo.textContent = code.slice(0, 2);
      logo.style.cssText = 'display:grid;place-items:center;width:64px;height:64px;border-radius:14px;font-weight:800;margin-bottom:12px;color:#fff;background:hsl(' + (parseInt(code.slice(0,4),16)%360) + ' 46% 33%)';
      document.querySelector('#member').hidden = false;
      state.textContent = 'Your username and profile logo are assigned permanently.';
      return;
    }
    document.querySelector('#gmail-login').hidden = !data.enabled;
    state.textContent = messages[new URL(location.href).searchParams.get('status')] ||
      (data.enabled ? 'Sign in with Gmail to create your profile and review plugins.' : 'Gmail sign-in is currently unavailable.');
  })
  .catch(() => { state.textContent = 'Profile service unavailable. Try again later.'; });
