// Chats page: people on the left, the open chat on the right (one at a time on
// phones). chats.html?chat=maya opens a chat. Messages come from js/store.js.
// Replies are simulated until there is a server.
(() => {
  const { esc, money, ICON, planet, avatar, openDialog } = Posts;
  const $ = (id) => document.getElementById(id);
  const root = $('chats');
  const search = $('search');
  const people = $('people');
  const messages = $('messages');
  const text = $('text');
  const plus = $('plus');
  const tray = $('tray');
  const file = $('file');
  const dialog = $('dialog');

  let active = null;  // id of the person whose chat is open
  const typing = {};  // id -> true while a reply is on its way
  const unread = {};  // id -> number of new messages
  const drafts = {};  // id -> text typed but not sent
  const timers = {};

  $('send').innerHTML = ICON.share;
  plus.innerHTML = ICON.plus;

  const isPerson = (id) => id !== 'me' && Boolean(Store.user(id));
  const clock = (ts) => new Date(ts).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const day = (ts) => {
    const midnight = new Date().setHours(0, 0, 0, 0);
    if (ts >= midnight) return 'Today';
    if (ts >= midnight - 86400000) return 'Yesterday';
    return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // ---------------- people ----------------
  function preview(m) {
    if (!m) return 'Say hello';
    const body = {
      superchat: () => `🪐 ${esc(m.animal)} superchat`,
      post: () => '🔗 Shared a post',
      image: () => '📷 Photo',
      file: () => `📎 ${esc(m.name)}`,
    }[m.type]?.() ?? esc(m.text);
    return m.from === 'me' ? `You: ${body}` : body;
  }

  function renderPeople() {
    const q = search.value.trim().toLowerCase();
    const focused = people.contains(document.activeElement) && document.activeElement.dataset.chat;
    people.innerHTML = Store.people().filter((id) => {
      const u = Store.user(id);
      return `${u.name} ${u.handle}`.toLowerCase().includes(q);
    }).map((id) => {
      const u = Store.user(id);
      const last = Store.chat(id).at(-1);
      return `
        <li class="person${id === active ? ' person--on' : ''}">
          <a class="face${u.status === 'online' ? ' face--on' : ''}" href="portfolio.html?user=${id}" aria-label="${esc(u.name)}'s portfolio">${avatar(u)}</a>
          <button type="button" data-chat="${id}"${id === active ? ' aria-current="true"' : ''}>
            <span class="line"><strong>${esc(u.name)}</strong><small>${last ? (day(last.ts) === 'Today' ? clock(last.ts) : day(last.ts)) : ''}</small></span>
            <span class="line"><span class="last">${typing[id] ? 'typing…' : preview(last)}</span>${unread[id] ? `<b class="unread" aria-label="${unread[id]} new">${unread[id]}</b>` : ''}</span>
          </button>
        </li>`;
    }).join('') || '<li class="empty">No one matches.</li>';
    if (focused) people.querySelector(`[data-chat="${focused}"]`)?.focus();
  }

  // ---------------- messages ----------------
  const orb = (animal) => planet({ id: animal, animal });

  function bodyHTML(m) {
    if (m.type === 'superchat') {
      return `<span class="attached">${orb(m.animal)}<span><strong>${esc(m.animal)}</strong><small>${money(Store.standardPrice(m))}</small></span></span>`;
    }
    if (m.type === 'post') {
      const p = Store.post(m.postId);
      if (!p) return '<em>This post is no longer available.</em>';
      return `
        <button type="button" class="attached" data-do="open" data-post="${p.id}" aria-label="Open shared post: ${esc(p.animal)}">
          ${planet(p)}
          <span><strong>${esc(p.animal)}</strong><small>Shared post · @${esc(Store.user(p.owner).handle)}</small><small>${p.price === null ? 'Not for sale' : money(p.price)}</small></span>
        </button>`;
    }
    if (m.type === 'image') return m.src ? `<img src="${esc(m.src)}" alt="${esc(m.name)}">` : `📷 ${esc(m.name)} <em>(no longer saved)</em>`;
    if (m.type === 'file') return `<span class="attached"><span class="file" aria-hidden="true">📄</span><span><strong>${esc(m.name)}</strong><small>${esc(m.size)}</small></span></span>`;
    return `<span class="words">${esc(m.text)}</span>`;
  }

  function renderChat() {
    if (!active) return;
    const u = Store.user(active);
    const status = typing[active] ? 'typing…' : u.status;
    $('chatHead').innerHTML = `
      <button type="button" class="round back" data-back aria-label="Back to all chats">${ICON.left}</button>
      <a href="portfolio.html?user=${active}">${avatar(u)}<span><strong>${esc(u.name)}</strong><small${status === 'online' || typing[active] ? ' class="on"' : ''}>${esc(status)}</small></span></a>`;

    let lastDay;
    messages.innerHTML = Store.chat(active).map((m) => {
      const heading = day(m.ts) === lastDay ? '' : `<p class="day">${lastDay = day(m.ts)}</p>`;
      return `${heading}<div class="bubble${m.from === 'me' ? ' bubble--me' : ''}">${bodyHTML(m)}<time>${clock(m.ts)}</time></div>`;
    }).join('') + (typing[active] ? '<div class="bubble typing" aria-label="typing"><i></i><i></i><i></i></div>' : '');
    messages.scrollTop = messages.scrollHeight;
  }

  function render() { renderPeople(); renderChat(); }

  function show(id) {
    if (active) drafts[active] = text.value;
    active = id;
    root.classList.toggle('chats--open', Boolean(id));
    setTray(false);
    if (id) {
      unread[id] = 0;
      text.value = drafts[id] || '';
      fitText();
    }
    render();
  }

  function setAddress(id, method) {
    try { history[method](null, '', id ? `chats.html?chat=${id}` : 'chats.html'); } catch { /* file previews */ }
  }

  people.addEventListener('click', (e) => {
    const id = e.target.closest('[data-chat]')?.dataset.chat;
    if (!id) return;
    if (id !== active) setAddress(id, active ? 'replaceState' : 'pushState');
    show(id);
    if (matchMedia('(pointer: fine)').matches) text.focus();
  });
  $('chatHead').addEventListener('click', (e) => {
    if (!e.target.closest('[data-back]')) return;
    const id = active;
    setAddress(null, 'replaceState');
    show(null);
    people.querySelector(`[data-chat="${id}"]`)?.focus();
  });
  search.addEventListener('input', renderPeople);
  addEventListener('popstate', openFromAddress);
  addEventListener('storage', render); // sent or shared from another tab

  function openFromAddress() {
    const id = new URLSearchParams(location.search).get('chat');
    show(isPerson(id) ? id : null);
  }

  // ---------------- sending ----------------
  function send(id, message) {
    Store.send(id, { from: 'me', ...message });
    render();
    queueReply(id);
  }

  function queueReply(id) {
    const { replies } = Store.user(id);
    clearTimeout(timers[id]);
    timers[id] = setTimeout(() => {
      typing[id] = true;
      render();
      timers[id] = setTimeout(() => {
        typing[id] = false;
        Store.send(id, { from: 'them', text: replies[Math.floor(Math.random() * replies.length)] });
        if (id !== active) unread[id] = (unread[id] || 0) + 1;
        render();
      }, 1400 + Math.random() * 1200);
    }, 700);
  }

  function fitText() {
    $('send').disabled = !text.value.trim();
    text.style.height = 'auto';
    text.style.height = `${Math.min(text.scrollHeight + 2, 120)}px`;
  }
  text.addEventListener('input', fitText);
  text.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    e.preventDefault();
    $('composer').requestSubmit();
  });
  $('composer').addEventListener('submit', (e) => {
    e.preventDefault();
    const value = text.value.trim();
    if (!value) return;
    text.value = '';
    fitText();
    send(active, { text: value });
    text.focus();
  });

  // ---------------- plus menu ----------------
  function setTray(open) {
    tray.hidden = !open;
    plus.setAttribute('aria-expanded', open);
  }
  plus.addEventListener('click', () => setTray(tray.hidden));
  document.addEventListener('click', (e) => {
    if (!plus.contains(e.target) && !tray.contains(e.target)) setTray(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || tray.hidden) return;
    setTray(false);
    plus.focus();
  });

  $('sendSuperchat').addEventListener('click', () => {
    setTray(false);
    openDialog('Send a superchat', `
      <ul class="picks">${SUPERCHATS.map((s) => `
        <li><button type="button" data-animal="${s.animal}"><span class="stage">${orb(s.animal)}</span>${s.animal}<small>${money(Store.standardPrice(s))}</small></button></li>`).join('')}
      </ul>`);
  });
  dialog.addEventListener('click', (e) => {
    const animal = e.target.closest('[data-animal]')?.dataset.animal;
    if (!animal) return;
    dialog.close();
    send(active, { type: 'superchat', animal });
    celebrate(animal, Store.user(active).name);
  });

  // The planet rises over the chat for a moment after you send a superchat.
  function celebrate(animal, name) {
    const el = document.createElement('div');
    el.className = 'celebrate';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `${orb(animal)}<strong>${esc(animal)}</strong><span>Sent to ${esc(name)}</span>`;
    root.append(el);
    setTimeout(() => el.remove(), 2200);
  }

  // ---------------- photos and files ----------------
  $('attach').addEventListener('click', () => { setTray(false); file.click(); });

  const size = (b) => (b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(1)} MB`);

  // Shrink a photo so it can be saved in the browser.
  async function readPhoto(f) {
    const img = await createImageBitmap(f);
    const scale = Math.min(1, 800 / Math.max(img.width, img.height));
    const canvas = Object.assign(document.createElement('canvas'), {
      width: Math.max(1, Math.round(img.width * scale)), height: Math.max(1, Math.round(img.height * scale)),
    });
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; // behind see-through images
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.75);
  }

  file.addEventListener('change', async () => {
    const id = active; // the chat may change while photos load
    const files = [...file.files];
    file.value = '';
    for (const f of files) {
      let src;
      if (f.type.startsWith('image/')) {
        try { src = await readPhoto(f); } catch { /* not a photo this browser can open */ }
      }
      send(id, src ? { type: 'image', src, name: f.name } : { type: 'file', name: f.name, size: size(f.size) });
    }
  });

  Posts.init({ root, render, onShare: render });
  openFromAddress();
})();
