// Portfolio page. portfolio.html shows your own; portfolio.html?user=maya
// shows someone else's shop. Data comes from js/store.js.
(() => {
  const { esc, money, compact, ICON, planet, avatar, actionsHTML, openDialog, openPost } = Posts;
  const root = document.getElementById('portfolio');
  const dialog = document.getElementById('dialog');
  const params = new URLSearchParams(location.search);

  let userId = Store.user(params.get('user')) ? params.get('user') : 'me';
  let tab = 'shop';
  let showHistory = false;

  // ---------------- header ----------------
  function headerHTML(u, mine) {
    return `
      <section class="profile" aria-label="Profile">
        ${avatar(u)}
        <div class="profile-info">
          <div class="profile-top">
            <h1>${esc(u.handle)}</h1>
            ${mine ? `
              <button type="button" class="btn" data-do="edit-profile">Edit profile</button>
              <button type="button" class="btn" data-do="pick">List a superchat</button>` : `
              <a class="btn" href="chats.html?chat=${userId}">Message</a>`}
          </div>
          <ul class="stats">
            <li><strong>${compact(u.connections)}</strong> connections</li>
            <li><strong>${compact(u.connects)}</strong> connects</li>
            <li><strong>${compact(u.connected)}</strong> connected</li>
          </ul>
          <p class="bio"><strong>${esc(u.name)}</strong>${esc(u.bio)}</p>
          ${mine ? `<input class="url-input" type="text" inputmode="url" autocomplete="url" autocapitalize="off" spellcheck="false" maxlength="200" placeholder="Add your URL" aria-label="Your URL" value="${esc(u.url)}">`
            : u.url ? `<a class="profile-url" href="${esc(u.url)}" target="_blank" rel="noopener nofollow">${esc(u.url.replace(/^https?:\/\/|\/$/g, ''))}</a>` : ''}
        </div>
      </section>`;
  }

  // ---------------- portfolio value panel ----------------
  function valueHTML() {
    if (showHistory) {
      const rows = Store.history().slice(0, 10).map((h) => `
        <li><span>${h.kind === 'buy' ? 'Bought' : 'Sold'} ${esc(h.animal)}<small>${h.kind === 'buy' ? 'from' : 'to'} ${esc(Store.user(h.other).name)}</small></span>
          <strong>${h.kind === 'buy' ? '−' : '+'}${money(h.price)}</strong></li>`).join('');
      return `
        <button type="button" class="value-row value-back" data-do="history">${ICON.left} History</button>
        ${rows ? `<ul class="history">${rows}</ul>` : '<p class="muted">No transactions yet. Buy a superchat and it shows up here.</p>'}`;
    }
    return `
      <h2>Portfolio value</h2>
      <dl>
        <div><dt>Superchats</dt><dd>${Store.postsBy('me').length}</dd></div>
        <div><dt>Liquidity value</dt><dd class="big">${money(Store.portfolioValue('me'))}</dd></div>
        <div><dt>Inscription value</dt><dd class="muted">—</dd></div>
      </dl>
      <div class="value-actions">
        <button type="button" class="btn" data-soon="Receive">${ICON.receive} Receive</button>
        <button type="button" class="btn" data-soon="Send">${ICON.send} Send</button>
      </div>
      <button type="button" class="value-row" data-do="history"><span>${ICON.clock} History</span>${ICON.right}</button>`;
  }

  // ---------------- tiles ----------------
  // The Shop shows Buy everywhere, as visitors see it. The Superchats tab
  // is where you manage what you own.
  const mainButton = (p) => {
    if (tab === 'shop') return `<button type="button" class="btn btn-buy" data-do="buy" aria-label="Buy ${esc(p.animal)} for ${money(p.price)}">Buy</button>`;
    return `<button type="button" class="btn" data-do="price">${p.price === null ? 'List for sale' : 'Edit price'}</button>`;
  };

  const tileHTML = (p) => `
    <li class="tile" data-post="${p.id}">
      <button type="button" class="stage" data-do="open" aria-label="Open ${esc(p.animal)}">
        ${planet(p)}
        ${tab === 'superchats' ? `<span class="badge${p.price === null ? '' : ' badge--on'}">${p.price === null ? 'Not listed' : 'Listed'}</span>` : ''}
      </button>
      <div class="tile-info"><h3>${esc(p.animal)}</h3><strong>${money(Store.worth(p))}</strong></div>
      <div class="tile-actions">${actionsHTML(p)}${mainButton(p)}</div>
    </li>`;

  function render() {
    const u = Store.user(userId);
    const mine = userId === 'me';
    if (!mine) tab = 'shop'; // unlisted superchats are only shown to their owner
    const all = Store.postsBy(userId);
    const listed = all.filter((p) => p.price !== null);
    const posts = tab === 'shop' ? listed : all;
    const tabHTML = (id, label, count, svg) =>
      `<button type="button" role="tab" id="tab-${id}" aria-controls="tiles" aria-selected="${tab === id}" data-tab="${id}">${svg} ${label} (${count})</button>`;

    document.title = `${u.name} — Bitfriendly`;
    root.innerHTML = `
      <div class="top${mine ? '' : ' top--other'}">
        ${headerHTML(u, mine)}
        ${mine ? `<aside class="value" aria-label="Portfolio value">${valueHTML()}</aside>` : ''}
      </div>
      <div class="tabs" role="tablist">
        ${tabHTML('shop', 'Shop', listed.length, ICON.tag)}
        ${mine ? tabHTML('superchats', 'Superchats', all.length, ICON.grid) : ''}
      </div>
      <div id="tiles" role="tabpanel" aria-labelledby="tab-${tab}">
        ${posts.length ? `<ul class="tiles">${posts.map(tileHTML).join('')}</ul>`
          : `<p class="empty">${tab === 'shop' ? 'Nothing for sale right now.' : 'No superchats yet.'}</p>`}
      </div>`;
  }

  // Redraw, then put the keyboard focus back on the same control.
  function refresh() {
    const el = document.activeElement;
    const tile = el?.closest('[data-post]')?.dataset.post;
    const key = ['do', 'tab'].find((k) => el?.dataset?.[k]);
    render();
    if (key) root.querySelector(`${tile ? `[data-post="${tile}"] ` : ''}[data-${key}="${el.dataset[key]}"]`)?.focus();
  }

  // ---------------- edit profile ----------------
  function openEditProfile() {
    const u = Store.user('me');
    openDialog('Edit profile', `
      <form data-form="profile">
        <label class="field">Photo <input name="photo" type="file" accept="image/*"></label>
        <label class="field">Name <input name="name" maxlength="40" value="${esc(u.name)}" required></label>
        <label class="field">Username <input name="handle" minlength="3" maxlength="24" pattern="[a-z0-9._]+" title="Lowercase letters, numbers, dots or underscores" value="${esc(u.handle)}" required></label>
        <label class="field">Bio <textarea name="bio" rows="3" maxlength="150">${esc(u.bio)}</textarea></label>
        <div class="dialog-actions">
          <button type="button" class="btn" data-do="close">Cancel</button>
          <button class="btn btn-buy">Save profile</button>
        </div>
      </form>`);
  }

  // Crop a chosen photo to a small square so it can be saved.
  async function readPhoto(file) {
    const img = await createImageBitmap(file);
    const side = Math.min(img.width, img.height);
    const canvas = Object.assign(document.createElement('canvas'), { width: 240, height: 240 });
    canvas.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 240, 240);
    return canvas.toDataURL('image/jpeg', 0.85);
  }

  // ---------------- events ----------------
  // Like, comment, share, buy and price changes are handled in js/posts.js.
  root.addEventListener('click', (e) => {
    const el = e.target.closest('[data-do], [data-tab], [data-soon]');
    if (!el) return;
    if (el.dataset.soon) navToast(`${el.dataset.soon} isn't available yet.`);
    else if (el.dataset.tab) { tab = el.dataset.tab; refresh(); }
    else if (el.dataset.do === 'history') { showHistory = !showHistory; refresh(); }
    else if (el.dataset.do === 'edit-profile') openEditProfile();
  });

  // Your URL saves when you press Enter or leave the field. "mysite.com" becomes "https://mysite.com/".
  function cleanUrl(text) {
    if (!text) return '';
    try {
      const url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `https://${text}`);
      return /^https?:$/.test(url.protocol) && url.hostname.includes('.') ? url.href : null;
    } catch { return null; }
  }
  root.addEventListener('change', (e) => {
    if (!e.target.matches('.url-input')) return;
    const url = cleanUrl(e.target.value.trim());
    e.target.setAttribute('aria-invalid', url === null);
    if (url === null) return navToast('Enter a full web address, like mysite.com');
    e.target.value = url;
    Store.updateMe({ url });
    navToast(url ? 'URL saved' : 'URL removed');
  });

  dialog.addEventListener('submit', async (e) => {
    if (e.target.dataset.form !== 'profile') return;
    e.preventDefault();
    const f = e.target.elements;
    const fields = { name: f.name.value.trim() || Store.user('me').name, handle: f.handle.value, bio: f.bio.value.trim() };
    try {
      if (f.photo.files[0]) fields.photo = await readPhoto(f.photo.files[0]);
    } catch { return navToast('That image could not be opened.'); }
    Store.updateMe(fields);
    dialog.close();
    render();
    navToast('Profile saved');
  });

  // Names open that person's shop without leaving the page.
  function showUser(id) {
    userId = id;
    try { history.pushState(null, '', id === 'me' ? 'portfolio.html' : `portfolio.html?user=${id}`); } catch { /* file previews */ }
    render();
    scrollTo(0, 0);
  }

  addEventListener('popstate', () => {
    const id = new URLSearchParams(location.search).get('user');
    userId = Store.user(id) ? id : 'me';
    render();
  });

  Posts.init({ root, render, onUser: showUser });
  render();
  const shared = Store.post(params.get('post'));
  if (shared && (shared.price !== null || shared.owner === 'me')) openPost(shared);
})();
