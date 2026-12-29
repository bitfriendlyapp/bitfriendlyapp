// Demo data: people, the superchats they own, and purchases.
// Changes are saved in this browser only. Replace this file with real
// account data once there is a server.
window.Store = (() => {
  const KEY = 'bitfriendly:v1';

  // Standard price of each superchat
  const PRICES = {
    Lion: 1100, Cheetah: 1000, Peacock: 900, Dolphin: 800, Owl: 750,
    'Red fox': 700, Elephant: 600, Swan: 500, Penguin: 400, 'Blue whale': 300,
  };

  const hoursAgo = (h) => Date.now() - h * 3600000;
  const post = (id, owner, animal, price, likes, hours, caption = '', comments = []) => ({
    id, owner, animal, price, likes, caption, // price: null means not listed
    liked: false,
    ts: hoursAgo(hours),
    comments: comments.map(([user, text]) => ({ user, text })),
  });

  const seed = () => ({
    users: {
      me:    { name: 'Your Name', handle: 'yourname', color: '#3b4c7a', photo: null, bio: 'Add a short bio with Edit profile.', wallet: 5000, connections: 2, connects: 3, connected: 3 },
      maya:  { name: 'Maya Chen', handle: 'maya.chen', color: '#c2543a', photo: null, bio: 'Collecting the solar system one animal at a time.', wallet: 3200, connections: 188, connects: 1284, connected: 312 },
      diego: { name: 'Diego Ramirez', handle: 'diego.r', color: '#457b9d', photo: null, bio: 'Night owl. Mars first.', wallet: 2100, connections: 97, connects: 842, connected: 190 },
      priya: { name: 'Priya Nair', handle: 'priya.nair', color: '#8e44ad', photo: null, bio: 'Ringed planets only. Mostly.', wallet: 4100, connections: 233, connects: 2310, connected: 401 },
    },
    posts: [
      post('me1', 'me', 'Dolphin', 850, 24, 66, 'My first superchat.', [['maya', 'Welcome to the club']]),
      post('me2', 'me', 'Penguin', 420, 31, 40, 'Sliding into a new home.'),
      post('me3', 'me', 'Owl', 780, 47, 12, 'Wide awake.', [['diego', 'This one is so me'], ['priya', 'Those eyes']]),
      post('me4', 'me', 'Peacock', null, 12, 33),
      post('me5', 'me', 'Swan', null, 9, 90),
      post('me6', 'me', 'Red fox', null, 18, 120),
      post('maya1', 'maya', 'Lion', 1250, 214, 48, 'Selling it to whoever loves it more than me.', [['priya', 'The glow on this one 😍'], ['diego', 'Price is steep but fair']]),
      post('maya2', 'maya', 'Blue whale', 320, 41, 10, 'Spare whale, anyone?'),
      post('maya3', 'maya', 'Peacock', null, 98, 120),
      post('diego1', 'diego', 'Red fox', 700, 156, 72, 'Mars first, as always.', [['maya', 'Of course it is']]),
      post('diego2', 'diego', 'Elephant', 650, 87, 24, 'Over the great storm.'),
      post('diego3', 'diego', 'Dolphin', null, 63, 168),
      post('priya1', 'priya', 'Swan', 520, 302, 15, 'Letting it go to a good home.', [['maya', 'Those rings!']]),
      post('priya2', 'priya', 'Cheetah', 980, 120, 96, 'Fastest superchat I own.'),
      post('priya3', 'priya', 'Penguin', null, 77, 190),
    ],
    history: [], // { kind: 'buy' | 'sell', animal, other, price, ts }
  });

  let state;
  try { state = JSON.parse(localStorage.getItem(KEY)); } catch { /* storage blocked */ }
  state = state || seed();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked */ } };

  // Stay in step with changes made in another tab, or on a page you came back from.
  addEventListener('storage', (e) => { if (e.key === KEY && e.newValue) state = JSON.parse(e.newValue); });
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });

  const superchat = (animal) => window.SUPERCHATS.find((s) => s.animal === animal);
  const postsBy = (userId) => state.posts
    .filter((p) => p.owner === userId && superchat(p.animal))
    .sort((a, b) => b.ts - a.ts);
  const listings = () => state.posts.filter((p) => p.price !== null && superchat(p.animal));
  const findPost = (id) => state.posts.find((p) => p.id === id);
  const standardPrice = (p) => PRICES[p.animal] || 0;
  const worth = (p) => p.price ?? standardPrice(p);

  return {
    superchat, postsBy, listings, post: findPost, worth, standardPrice,
    user: (id) => (Object.hasOwn(state.users, id) ? state.users[id] : null),
    history: () => state.history,
    portfolioValue: (id) => postsBy(id).reduce((sum, p) => sum + worth(p), 0),

    toggleLike(id) {
      const p = findPost(id);
      p.liked = !p.liked;
      p.likes += p.liked ? 1 : -1;
      save();
    },
    comment(id, text) {
      findPost(id).comments.push({ user: 'me', text });
      save();
    },
    // price: a number lists it for sale, null takes it off sale
    setPrice(id, price) {
      const p = findPost(id);
      if (p.price === null) p.listedAt = Date.now();
      p.price = price;
      save();
    },
    // The superchat moves to your portfolio, not listed.
    buy(id) {
      const p = findPost(id);
      const me = state.users.me;
      if (p.owner === 'me' || p.price === null || me.wallet < p.price) return false;
      me.wallet -= p.price;
      state.users[p.owner].wallet += p.price;
      state.history.unshift({ kind: 'buy', animal: p.animal, other: p.owner, price: p.price, ts: Date.now() });
      Object.assign(p, { owner: 'me', price: null, likes: 0, liked: false, caption: '', comments: [], ts: Date.now() });
      save();
      return true;
    },
    updateMe(fields) {
      Object.assign(state.users.me, fields);
      save();
    },
  };
})();
