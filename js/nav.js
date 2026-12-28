// Shared nav. Every page needs <header class="nav" id="nav"></header> and this script.
(() => {
  const LOGO = 'assets/logo.png';
  // label -> page (null = no page yet, shows a placeholder message)
  const CONNECT_LINKS = [
    ['Signup', 'signup.html'],
    ['New password', 'newpassword.html'],
    ['Your secret phrases', null],
    ['Activate your account', 'activate.html'],
    ['Choose your username', 'username.html'],
    ['Connect with Bitfriendly account', 'connect.html'],
    ['Restore your account', 'restore.html'],
  ];

  const nav = document.getElementById('nav');
  nav.innerHTML = `
    <a class="nav-brand" href="index.html">
      <img src="${LOGO}" alt="" height="32">
      <span>Bitfriendly</span>
    </a>
    <div class="connect">
      <button type="button" class="connect-btn" aria-expanded="false" aria-controls="connectPanel">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 2v6M15 2v6"/><path d="M6 8h12v4a6 6 0 0 1-12 0z"/><path d="M12 18v4"/></svg>
        <span>Connect</span>
        <svg class="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
      </button>
      <ul class="connect-panel" id="connectPanel" hidden>
        ${CONNECT_LINKS.map(([label, href]) =>
          href
            ? `<li><a href="${href}">${label}</a></li>`
            : `<li><button type="button" data-soon="${label}">${label}</button></li>`
        ).join('')}
      </ul>
    </div>`;

  const connect = nav.querySelector('.connect');
  const btn = nav.querySelector('.connect-btn');
  const panel = nav.querySelector('.connect-panel');

  const setOpen = (open) => {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', open);
  };

  // Placeholder for links without a page yet.
  const toast = document.createElement('p');
  toast.className = 'nav-toast';
  toast.setAttribute('role', 'status');
  nav.appendChild(toast);
  let toastTimer;
  panel.addEventListener('click', (e) => {
    const soon = e.target.closest('[data-soon]');
    if (!soon) return;
    setOpen(false);
    btn.focus();
    toast.textContent = `${soon.dataset.soon} isn't available yet.`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.textContent = ''; }, 2500);
  });

  btn.addEventListener('click', () => setOpen(panel.hidden));
  document.addEventListener('click', (e) => {
    if (!connect.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) {
      setOpen(false);
      btn.focus();
    }
  });
})();
