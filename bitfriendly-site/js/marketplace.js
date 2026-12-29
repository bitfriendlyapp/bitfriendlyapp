// Marketplace: every superchat for sale, one post per row. Data comes from
// js/store.js; buying, likes, comments and sharing from js/posts.js.
// Links can use ?q=owl, ?sort=price-low and ?post=ID.
(() => {
  const { esc, money, planet, avatar, actionsHTML } = Posts;
  const root = document.getElementById('marketplace');
  const search = document.getElementById('search');
  const sort = document.getElementById('sort');
  const count = document.getElementById('count');
  const rows = document.getElementById('rows');
  const params = new URLSearchParams(location.search);

  const listedAt = (p) => p.listedAt || p.ts;
  const SORTS = {
    newest: (a, b) => listedAt(b) - listedAt(a),
    'price-low': (a, b) => a.price - b.price,
    'price-high': (a, b) => b.price - a.price,
  };

  const timeAgo = (ts) => {
    const hours = Math.floor((Date.now() - ts) / 3600000);
    if (hours < 1) return 'Just now';
    return hours < 24 ? `${hours}h ago` : `${Math.floor(hours / 24)}d ago`;
  };

  function rowHTML(p) {
    const u = Store.user(p.owner);
    const button = p.owner === 'me'
      ? `<button type="button" class="btn" data-do="price" aria-label="Edit price of your ${esc(p.animal)}">Edit price</button>`
      : `<button type="button" class="btn btn-buy" data-do="buy" aria-label="Buy ${esc(p.animal)} for ${money(p.price)}">Buy</button>`;
    return `
      <li class="row" data-post="${p.id}">
        <a class="poster" href="portfolio.html?user=${p.owner}">
          ${avatar(u)}
          <span><strong>${esc(u.name)}</strong><small>${timeAgo(listedAt(p))}</small></span>
        </a>
        <div class="offer">
          <button type="button" class="sphere" data-do="open" aria-label="Open ${esc(p.animal)}">${planet(p)}</button>
          <div class="price"><strong>${money(p.price)}</strong><small>${esc(p.animal)}</small></div>
          ${button}
        </div>
        ${actionsHTML(p)}
      </li>`;
  }

  function render() {
    const all = Store.listings();
    const q = search.value.trim().toLowerCase();
    const list = all.filter((p) => {
      const u = Store.user(p.owner);
      return [p.animal, u.name, u.handle, p.caption].some((v) => v.toLowerCase().includes(q));
    }).sort(SORTS[sort.value]);

    const sellers = new Set(all.map((p) => p.owner)).size;
    count.textContent = q
      ? `${list.length} of ${all.length} superchats match`
      : `${all.length} ${all.length === 1 ? 'superchat' : 'superchats'} from ${sellers} ${sellers === 1 ? 'seller' : 'sellers'}`;
    rows.innerHTML = list.map(rowHTML).join('')
      || `<li class="empty">${all.length ? 'No superchats match. Try an animal or a seller\'s name.' : 'Nothing for sale right now.'}</li>`;
  }

  // Keep the search and sort in the address, so the page can be shared or reloaded.
  function onFilter() {
    render();
    const query = new URLSearchParams();
    if (search.value.trim()) query.set('q', search.value.trim());
    if (sort.value !== 'newest') query.set('sort', sort.value);
    try { history.replaceState(null, '', `marketplace.html${query.size ? `?${query}` : ''}`); } catch { /* file previews */ }
  }
  search.addEventListener('input', onFilter);
  sort.addEventListener('change', onFilter);

  search.value = params.get('q') || '';
  if (Object.hasOwn(SORTS, params.get('sort'))) sort.value = params.get('sort');
  Posts.init({ root, render });
  render();
  const shared = Store.post(params.get('post'));
  if (shared && shared.price !== null) Posts.openPost(shared);
})();
