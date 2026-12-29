// Superchat posts: the like, comment, share and buy controls, and the dialogs
// they open. Used by the portfolio, the marketplace and the chats. A page needs
// <dialog class="dialog" id="dialog">, js/store.js, css/portfolio.css, and calls
//   Posts.init({ root, render, onUser, onShare })
// where render() redraws the page after a purchase or listing change. Optional:
// onUser(id) replaces following a link to someone's portfolio, and onShare()
// runs after a post is sent to someone's chat.
window.Posts = (() => {
  const dialog = document.getElementById('dialog');
  let page;

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const money = (n) => `$${Number(n).toLocaleString('en-US')}`;
  const compact = (n) => Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
  const icon = (paths, size = 20) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const ICON = {
    like: icon('<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>'),
    comment: icon('<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.6A8.5 8.5 0 1 1 21 11.5z"/>'),
    share: icon('<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>'),
    tag: icon('<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>', 15),
    grid: icon('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>', 15),
    receive: icon('<line x1="17" y1="7" x2="7" y2="17"/><polyline points="17 17 7 17 7 7"/>', 16),
    send: icon('<line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>', 16),
    plus: icon('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>'),
    clock: icon('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>', 16),
    right: icon('<polyline points="9 6 15 12 9 18"/>', 14),
    left: icon('<polyline points="15 18 9 12 15 6"/>', 16),
    close: icon('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>', 18),
  };

  // The second argument starts each planet at a different point in its motion.
  const planet = (p) =>
    `<span class="planet">${planetHTML(Store.superchat(p.animal), [...p.id].reduce((n, c) => n + c.charCodeAt(0), 0) % 9)}</span>`;
  const avatar = (u) =>
    `<span class="avatar" style="background-color:${u.color}" aria-hidden="true">${u.photo ? `<img src="${esc(u.photo)}" alt="">` : esc(u.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase())}</span>`;
  const userLink = (id) => `<a href="portfolio.html?user=${id}" data-user="${id}">@${esc(Store.user(id).handle)}</a>`;

  const actionsHTML = (p) => `
    <span class="acts">
      <button type="button" class="act${p.liked ? ' liked' : ''}" data-do="like" aria-pressed="${p.liked}" aria-label="Like, ${p.likes}">${ICON.like}<span>${compact(p.likes)}</span></button>
      <button type="button" class="act" data-do="comment" aria-label="Comment, ${p.comments.length}">${ICON.comment}<span>${p.comments.length}</span></button>
      <button type="button" class="act" data-do="share" aria-label="Share">${ICON.share}</button>
    </span>`;

  // ---------------- dialogs ----------------
  function openDialog(title, body, postId = '') {
    dialog.dataset.post = postId;
    dialog.innerHTML = `
      <div class="dialog-head"><h2 id="dialogTitle">${esc(title)}</h2>
        <button type="button" class="act" data-do="close" aria-label="Close">${ICON.close}</button></div>
      ${body}`;
    if (!dialog.open) dialog.showModal();
  }

  function openPost(p, focusComment) {
    const mine = p.owner === 'me';
    openDialog(p.animal, `
      <div class="stage">${planet(p)}</div>
      <div class="tile-info"><span>${userLink(p.owner)}</span><strong>${p.price === null ? `Worth ${money(Store.worth(p))}` : money(p.price)}</strong></div>
      <div class="tile-actions">${actionsHTML(p)}
        ${mine ? `<button type="button" class="btn" data-do="price">${p.price === null ? 'List for sale' : 'Edit price'}</button>`
          : `<button type="button" class="btn btn-buy" data-do="buy">Buy for ${money(p.price)}</button>`}
      </div>
      ${p.caption ? `<p class="caption">${esc(p.caption)}</p>` : ''}
      <ul class="comments">${p.comments.map((c) => `<li>${userLink(c.user)} ${esc(c.text)}</li>`).join('') || '<li class="muted">No comments yet.</li>'}</ul>
      <form class="comment-form" data-form="comment">
        <input name="text" maxlength="500" placeholder="Add a comment…" aria-label="Add a comment" autocomplete="off" required>
        <button class="btn">Post</button>
      </form>`, p.id);
    if (focusComment) dialog.querySelector('input').focus();
  }

  function openBuy(p) {
    if (p.owner === 'me') {
      openDialog('This is your listing', `
        <div class="stage stage--small">${planet(p)}</div>
        <p class="center">Other people buy your ${esc(p.animal)} here for <strong>${money(p.price)}</strong>.</p>
        <div class="dialog-actions">
          <button type="button" class="btn" data-do="unlist">Remove listing</button>
          <button type="button" class="btn btn-buy" data-do="price">Edit price</button>
        </div>`, p.id);
      return;
    }
    const left = Store.user('me').wallet - p.price;
    openDialog('Buy superchat', `
      <div class="stage stage--small">${planet(p)}</div>
      <p class="center"><strong>${esc(p.animal)}</strong><br><span class="muted">Sold by ${esc(Store.user(p.owner).name)}</span></p>
      <dl>
        <div><dt>Price</dt><dd>${money(p.price)}</dd></div>
        <div><dt>Your wallet</dt><dd>${money(Store.user('me').wallet)}</dd></div>
        <div><dt>After purchase</dt><dd>${left < 0 ? 'Not enough' : money(left)}</dd></div>
      </dl>
      <div class="dialog-actions">
        <button type="button" class="btn" data-do="close">Cancel</button>
        <button type="button" class="btn btn-buy" data-do="confirm-buy"${left < 0 ? ' disabled' : ''}>Buy for ${money(p.price)}</button>
      </div>`, p.id);
  }

  function openPrice(p) {
    openDialog(p.price === null ? 'List for sale' : 'Edit price', `
      <div class="stage stage--small">${planet(p)}</div>
      <form data-form="price">
        <label class="field">Your price for the ${esc(p.animal)} ($)
          <input name="price" type="number" min="1" max="1000000" step="1" value="${Store.worth(p)}" required></label>
        <p class="muted">Standard price ${money(Store.standardPrice(p))}</p>
        <div class="dialog-actions">
          ${p.price === null ? '<button type="button" class="btn" data-do="close">Cancel</button>' : '<button type="button" class="btn" data-do="unlist">Remove listing</button>'}
          <button class="btn btn-buy">${p.price === null ? 'List for sale' : 'Save price'}</button>
        </div>
      </form>`, p.id);
  }

  function openPick() {
    const free = Store.postsBy('me').filter((p) => p.price === null);
    openDialog('List a superchat', free.length
      ? `<ul class="picks">${free.map((p) => `<li data-post="${p.id}"><button type="button" data-do="price"><span class="stage">${planet(p)}</span>${esc(p.animal)}</button></li>`).join('')}</ul>`
      : '<p class="empty">All your superchats are already listed.</p>');
  }

  // Pick one or more people; the post is sent to each of their chats.
  function openShare(p) {
    openDialog('Share', `
      <p class="muted">Send the ${esc(p.animal)} superchat to one or more people.</p>
      <input type="search" data-filter="share" placeholder="Search people" aria-label="Search people" autocomplete="off">
      <form data-form="share">
        <ul class="share-list">${Store.people().map((id) => {
          const u = Store.user(id);
          return `<li><label>${avatar(u)}<span><strong>${esc(u.name)}</strong><small>@${esc(u.handle)}</small></span><input type="checkbox" name="to" value="${id}"></label></li>`;
        }).join('')}</ul>
        <p class="empty" hidden>No one matches.</p>
        <div class="dialog-actions">
          <button type="button" class="btn" data-do="copy">Copy link</button>
          <button class="btn btn-buy" disabled>Send</button>
        </div>
      </form>`, p.id);
    // On phones this would open the keyboard over the list.
    if (matchMedia('(pointer: fine)').matches) dialog.querySelector('[type="search"]').focus();
  }

  const picked = () => [...dialog.querySelectorAll('[name="to"]:checked')].map((box) => box.value);

  dialog.addEventListener('input', (e) => {
    if (e.target.dataset.filter === 'share') {
      const q = e.target.value.trim().toLowerCase();
      const rows = [...dialog.querySelectorAll('.share-list li')];
      rows.forEach((li) => { li.hidden = !li.textContent.toLowerCase().includes(q); });
      dialog.querySelector('.empty').hidden = rows.some((li) => !li.hidden);
    } else if (e.target.name === 'to') {
      const n = picked().length;
      const button = dialog.querySelector('.btn-buy');
      button.disabled = !n;
      button.textContent = n > 1 ? `Send to ${n} people` : 'Send';
    }
  });

  async function copyLink(p) {
    const base = /^(https?|file):/.test(document.baseURI) ? document.baseURI : 'https://bitfriendly.app/';
    const url = new URL(`portfolio.html?user=${p.owner}&post=${p.id}`, base).href;
    try {
      await navigator.clipboard.writeText(url);
      dialog.close();
      navToast('Link copied');
    } catch {
      openDialog('Share', `<label class="field">Copy this link <input value="${esc(url)}" readonly></label>`, p.id);
      dialog.querySelector('input').select();
    }
  }

  // ---------------- events ----------------
  // Update the like and comment counts wherever this post is shown.
  function updateCounts(p) {
    document.querySelectorAll(`[data-post="${p.id}"] .acts`).forEach((el) => { el.outerHTML = actionsHTML(p); });
  }

  function onClick(e) {
    if (e.target === dialog) return dialog.close(); // click on the backdrop
    const link = e.target.closest('[data-user]');
    if (link) {
      if (!page.onUser) return;
      e.preventDefault();
      dialog.close();
      page.onUser(link.dataset.user);
      return;
    }
    const el = e.target.closest('[data-do]');
    if (!el) return;
    const holder = el.closest('[data-post]');
    const p = Store.post(holder?.dataset.post);
    switch (el.dataset.do) {
      case 'close': dialog.close(); break;
      case 'pick': openPick(); break;
      case 'open': openPost(p); break;
      case 'comment': openPost(p, true); break;
      case 'share': openShare(p); break;
      case 'copy': copyLink(p); break;
      case 'buy': openBuy(p); break;
      case 'price': openPrice(p); break;
      case 'like':
        Store.toggleLike(p.id);
        updateCounts(p);
        holder.querySelector('[data-do="like"]').focus();
        break;
      case 'unlist':
        Store.setPrice(p.id, null);
        dialog.close();
        page.render();
        navToast('Listing removed');
        break;
      case 'confirm-buy': {
        const ok = Store.buy(p.id);
        dialog.close();
        page.render();
        navToast(ok ? `${p.animal} is yours. Find it under Superchats in your portfolio.` : 'This superchat is no longer available.');
        break;
      }
    }
  }

  dialog.addEventListener('submit', (e) => {
    const { form } = e.target.dataset;
    if (!['comment', 'price', 'share'].includes(form)) return;
    e.preventDefault();
    const f = e.target.elements;
    const p = Store.post(dialog.dataset.post);
    if (form === 'share') {
      const to = picked();
      if (!to.length) return;
      to.forEach((id) => Store.send(id, { from: 'me', type: 'post', postId: p.id }));
      dialog.close();
      page.onShare?.();
      navToast(
        `Sent to ${to.length > 2 ? `${to.length} people` : to.map((id) => Store.user(id).name).join(' and ')}`,
        to.length === 1 ? { href: `chats.html?chat=${to[0]}`, label: 'Open chat' } : { href: 'chats.html', label: 'Open chats' },
      );
    } else if (form === 'comment') {
      const text = f.text.value.trim();
      if (!text) return;
      Store.comment(p.id, text);
      updateCounts(p);
      openPost(p, true);
    } else {
      const isNew = p.price === null;
      Store.setPrice(p.id, Number(f.price.value));
      dialog.close();
      page.render();
      navToast(isNew ? `${p.animal} is now for sale` : 'Price updated');
    }
  });

  function init(options) {
    page = options;
    page.root.addEventListener('click', onClick);
    dialog.addEventListener('click', onClick);
  }

  return { init, esc, money, compact, ICON, planet, avatar, actionsHTML, openDialog, openPost };
})();
