// The superchats from github.com/gg-prince/blockchain (data/superchats.js).
// Shown four to a row on the landing page.
(() => {
  const SUPERCHATS = [
    { planet: 'Sun',     animal: 'Lion',       emoji: '🦁', color: '#F6A93B', glow: '#FFD98E', motion: 'prowl' },
    { planet: 'Mercury', animal: 'Cheetah',    emoji: '🐆', color: '#B8AFA6', glow: '#E8DFD3', motion: 'prowl' },
    { planet: 'Venus',   animal: 'Peacock',    emoji: '🦚', color: '#E8C15A', glow: '#FFEFB0', motion: 'glide' },
    { planet: 'Earth',   animal: 'Dolphin',    emoji: '🐬', color: '#4C8DFF', glow: '#8FD6FF', motion: 'swim' },
    { planet: 'Mars',    animal: 'Red fox',    emoji: '🦊', color: '#C1440E', glow: '#FF8A5B', motion: 'prowl' },
    { planet: 'Jupiter', animal: 'Elephant',   emoji: '🐘', color: '#D9A066', glow: '#F6D9A0', motion: 'fly' },
    { planet: 'Saturn',  animal: 'Swan',       emoji: '🦢', color: '#E3D0A3', glow: '#FFF3D0', motion: 'fly', ring: true },
    { planet: 'Uranus',  animal: 'Penguin',    emoji: '🐧', color: '#8FE0E0', glow: '#C9FFFF', motion: 'swim' },
    { planet: 'Neptune', animal: 'Blue whale', emoji: '🐋', color: '#3B5FE0', glow: '#8FB0FF', motion: 'swim' },
  ];

  document.getElementById('planets').innerHTML = SUPERCHATS.map((s, i) => {
    // The negative delay starts each planet at a different point in its motion.
    return `
      <li class="superchat motion-${s.motion}"
          style="--color:${s.color}; --glow:${s.glow}; --delay:${-i * 0.7}s">
        <span class="body" aria-hidden="true">
          ${s.ring ? '<span class="ring ring--back"></span>' : ''}
          <span class="globe">
            <span class="animal">${s.emoji}</span>
            <span class="surface"></span>
            <span class="glass"></span>
          </span>
          ${s.ring ? '<span class="ring ring--front"></span>' : ''}
        </span>
        <span class="name">${s.animal}<small>${s.planet}</small></span>
      </li>`;
  }).join('');
})();
