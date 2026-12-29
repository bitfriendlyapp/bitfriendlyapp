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
    <div class="nav-actions">
    <a class="connect-btn market-btn" href="marketplace.html" aria-label="Marketplace"${document.getElementById('marketplace') ? ' aria-current="page"' : ''}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10v10h16V10"/><path d="M3 4h18l1 5a3.3 3.3 0 0 1-6.6 0 3.4 3.4 0 0 1-6.8 0A3.3 3.3 0 0 1 2 9z"/><path d="M10 20v-6h4v6"/></svg>
      <span>Marketplace</span>
    </a>
    <a class="connect-btn market-btn" href="chats.html" aria-label="Chats"${document.getElementById('chats') ? ' aria-current="page"' : ''}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.6A8.5 8.5 0 1 1 21 11.5z"/></svg>
      <span>Chats</span>
    </a>
    <a class="connect-btn value-btn" href="portfolio.html" aria-label="Portfolio value"${document.getElementById('portfolio') ? ' aria-current="page"' : ''}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20"/><path d="M10 3 8 9l4 12 4-12-2-6"/></svg>
      <span>Portfolio value</span>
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
    </div>
    </div>`;

  const connect = nav.querySelector('.connect');
  const btn = connect.querySelector('.connect-btn');
  const panel = nav.querySelector('.connect-panel');

  const setOpen = (open) => {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', open);
  };

  // Short messages under the nav. Other scripts can call navToast('...') too,
  // with an optional link: navToast('Sent', { href: 'chats.html', label: 'Open chats' }).
  const toast = document.createElement('p');
  toast.className = 'nav-toast';
  toast.setAttribute('role', 'status');
  nav.appendChild(toast);
  let toastTimer;
  window.navToast = (message, link) => {
    toast.textContent = message;
    if (link) toast.append(' ', Object.assign(document.createElement('a'), { href: link.href, textContent: link.label }));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.textContent = ''; }, link ? 6000 : 3000);
  };
  panel.addEventListener('click', (e) => {
    const soon = e.target.closest('[data-soon]');
    if (!soon) return;
    setOpen(false);
    btn.focus();
    navToast(`${soon.dataset.soon} isn't available yet.`);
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
