// Demo data: people, the superchats they own, purchases and chats.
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

  // One chat message. Besides text, a message can be
  //   { type: 'superchat', animal }, { type: 'post', postId },
  //   { type: 'image', src, name } or { type: 'file', name, size }
  const msg = (from, minutes, content) => ({
    from, ts: Date.now() - minutes * 60000, ...(typeof content === 'string' ? { text: content } : content),
  });

  const seed = () => ({
    users: {
      me:    { name: 'Your Name', handle: 'yourname', color: '#3b4c7a', photo: null, bio: 'Add a short bio with Edit profile.', wallet: 5000, connections: 2, connects: 3, connected: 3 },
      maya:  { name: 'Maya Chen', handle: 'maya.chen', color: '#c2543a', photo: null, bio: 'Collecting the solar system one animal at a time.', wallet: 3200, status: 'online', replies: ['Sounds good to me!', 'Wait really? Tell me more', 'Omg yes 😄', "No way, that's wild"], connections: 188, connects: 1284, connected: 312 },
      diego: { name: 'Diego Ramirez', handle: 'diego.r', color: '#457b9d', photo: null, bio: 'Night owl. Mars first.', wallet: 2100, status: 'online', replies: ['Cool, no rush', 'Makes sense, thanks for the update', 'Got it 👍', 'Appreciate it, talk soon'], connections: 97, connects: 842, connected: 190 },
      priya: { name: 'Priya Nair', handle: 'priya.nair', color: '#8e44ad', photo: null, bio: 'Ringed planets only. Mostly.', wallet: 4100, status: 'last seen 2h ago', replies: ["Agreed, let's start planning", 'That would be amazing', 'Definitely, count me in', "Ok now I'm excited"], connections: 233, connects: 2310, connected: 401 },
      sam:   { name: "Sam O'Connor", handle: 'sam.oconnor', color: '#21776d', photo: null, bio: 'Quick calls, fast cheetahs.', wallet: 1500, status: 'online', replies: ['Sure, what time works?', 'Yep, free after 3', "Let's do it", "I'm around most of the afternoon"], connections: 142, connects: 530, connected: 288 },
      elena: { name: 'Elena Popescu', handle: 'elena.p', color: '#a5660f', photo: null, bio: 'Birthdays, moons and good news.', wallet: 2700, status: 'online', replies: ['Of course!', "That's great to hear", 'Aw, that made my day', 'You deserve it!'], connections: 211, connects: 976, connected: 350 },
    },
    // Messages with each person, oldest first
    chats: {
      maya: [
        msg('them', 48, 'Hey! Are we still on for Saturday?'),
        msg('me', 46, "Yes! I'll bring the snacks 🍿"),
        msg('them', 45, 'Perfect, see you at 6'),
      ],
      diego: [
        msg('them', 130, 'Did you see this one?'),
        msg('them', 129, { type: 'post', postId: 'diego2' }),
        msg('me', 125, 'Not yet, looking now'),
      ],
      priya: [
        msg('them', 200, 'Loved the photos from the trip!'),
        msg('me', 195, 'Thank you!! It was such a good time'),
        msg('them', 190, 'We need to plan the next one already'),
      ],
      sam: [msg('them', 20, 'Quick one: are you free for a call later?')],
      elena: [
        msg('them', 1400, 'Happy birthday!! 🎉'),
        msg('them', 1399, { type: 'superchat', animal: 'Owl' }),
        msg('me', 1395, 'Thank you so much Elena!'),
      ],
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

  // Saved changes go on top of the demo data, so people and chats added to this
  // file later also show up for someone who already has saved data.
  const load = (json) => {
    const fresh = seed();
    const saved = JSON.parse(json);
    if (!saved) return fresh;
    const users = { ...saved.users };
    for (const id in fresh.users) users[id] = { ...fresh.users[id], ...users[id] };
    return { ...saved, users, chats: { ...fresh.chats, ...saved.chats } };
  };
  let state;
  try { state = load(localStorage.getItem(KEY)); } catch { state = seed(); /* storage blocked */ }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) {
      if (err.name !== 'QuotaExceededError') return; // storage blocked
      // Storage is full: drop the oldest chat photo and try again.
      const photo = Object.values(state.chats).flat().filter((m) => m.src).sort((a, b) => a.ts - b.ts)[0];
      if (!photo) return;
      photo.src = null;
      save();
    }
  }

  // Stay in step with changes made in another tab, or on a page you came back from.
  addEventListener('storage', (e) => { if (e.key === KEY && e.newValue) state = load(e.newValue); });
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });

  const superchat = (animal) => window.SUPERCHATS.find((s) => s.animal === animal);
  const postsBy = (userId) => state.posts
    .filter((p) => p.owner === userId && superchat(p.animal))
    .sort((a, b) => b.ts - a.ts);
  const listings = () => state.posts.filter((p) => p.price !== null && superchat(p.animal));
  const findPost = (id) => state.posts.find((p) => p.id === id);
  const standardPrice = (p) => PRICES[p.animal] || 0;
  const worth = (p) => p.price ?? standardPrice(p);

  const chat = (id) => state.chats[id] || [];
  const lastTs = (id) => chat(id).at(-1)?.ts || 0;

  return {
    superchat, postsBy, listings, post: findPost, worth, standardPrice,
    user: (id) => (Object.hasOwn(state.users, id) ? state.users[id] : null),
    history: () => state.history,
    portfolioValue: (id) => postsBy(id).reduce((sum, p) => sum + worth(p), 0),

    // Everyone you can chat with, latest chat first
    people: () => Object.keys(state.users).filter((id) => id !== 'me').sort((a, b) => lastTs(b) - lastTs(a)),
    chat,
    send(id, message) {
      state.chats[id] = [...chat(id), { ts: Date.now(), ...message }];
      save();
    },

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
