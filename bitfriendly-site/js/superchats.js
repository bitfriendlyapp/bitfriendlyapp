// The superchats, based on github.com/gg-prince/blockchain (data/superchats.js).
// Any page can load this file with css/superchat.css, then use:
//   SUPERCHATS         the list
//   planetHTML(s, i)   HTML for one animated planet (size it with the CSS variable --size)
window.SUPERCHATS = [
  { id: 'sun',     planet: 'Sun',     animal: 'Lion',       emoji: '🦁', color: '#F6A93B', glow: '#FFD98E', motion: 'prowl', description: '85 palindromes' },
  { id: 'mercury', planet: 'Mercury', animal: 'Cheetah',    emoji: '🐆', color: '#B8AFA6', glow: '#E8DFD3', motion: 'prowl', description: '<50 palindromes' },
  { id: 'venus',   planet: 'Venus',   animal: 'Peacock',    emoji: '🦚', color: '#E8C15A', glow: '#FFEFB0', motion: 'glide', description: '<500 palindromes' },
  { id: 'earth',   planet: 'Earth',   animal: 'Dolphin',    emoji: '🐬', color: '#4C8DFF', glow: '#8FD6FF', motion: 'swim',  description: '<5k palindromes' },
  { id: 'moon',    planet: 'Moon',    animal: 'Owl',        emoji: '🦉', color: '#8F98D0', glow: '#E6E9FF', motion: 'glide', description: '<50k palindromes' },
  { id: 'mars',    planet: 'Mars',    animal: 'Red fox',    emoji: '🦊', color: '#C1440E', glow: '#FF8A5B', motion: 'prowl', description: '<500k palindromes' },
  { id: 'jupiter', planet: 'Jupiter', animal: 'Elephant',   emoji: '🐘', color: '#D9A066', glow: '#F6D9A0', motion: 'fly',   description: '<5M palindromes' },
  { id: 'saturn',  planet: 'Saturn',  animal: 'Swan',       emoji: '🦢', color: '#E3D0A3', glow: '#FFF3D0', motion: 'fly',   description: '<50M palindromes', ring: true },
  { id: 'uranus',  planet: 'Uranus',  animal: 'Penguin',    emoji: '🐧', color: '#8FE0E0', glow: '#C9FFFF', motion: 'swim',  description: '<500M palindromes' },
  { id: 'neptune', planet: 'Neptune', animal: 'Blue whale', emoji: '🐋', color: '#3B5FE0', glow: '#8FB0FF', motion: 'swim',  description: '<5B palindromes' },
];

// The negative delay starts each planet at a different point in its motion.
window.planetHTML = (s, i = 0) => `
  <span class="body motion-${s.motion}" style="--color:${s.color}; --glow:${s.glow}; --delay:${-i * 0.7}s" aria-hidden="true">
    ${s.ring ? '<span class="ring ring--back"></span>' : ''}
    <span class="globe">
      <span class="animal">${s.emoji}</span>
      <span class="surface"></span>
      <span class="glass"></span>
    </span>
    ${s.ring ? '<span class="ring ring--front"></span>' : ''}
  </span>`;

// Home page: four planets to a row.
(() => {
  const planets = document.getElementById('planets');
  if (!planets) return;
  planets.innerHTML = SUPERCHATS.map((s, i) => `
    <li class="superchat">
      ${planetHTML(s, i)}
      <span class="name">${s.animal}<small>${s.planet}</small></span>
      <span class="description">${s.description.replace('<', '&lt;')}</span>
    </li>`).join('');
})();
