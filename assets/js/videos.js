document.addEventListener('DOMContentLoaded', () => {
  const videos = [
    { icon: '🎵', color: '#FF6F59', title: 'Colors Song', minutes: '2 min', tag: 'Song' },
    { icon: '🐾', color: '#58C27D', title: 'Animal Sounds', minutes: '3 min', tag: 'Vocabulary' },
    { icon: '🔢', color: '#6EC6FF', title: 'Counting to 10', minutes: '2 min', tag: 'Numbers' },
    { icon: '👋', color: '#FFB84D', title: 'Say Hello!', minutes: '1 min', tag: 'Greetings' },
    { icon: '🍎', color: '#FF8A5B', title: 'Yummy Foods', minutes: '3 min', tag: 'Vocabulary', locked: true },
    { icon: '🌦️', color: '#B79CED', title: 'Weather Wonders', minutes: '2 min', tag: 'Vocabulary', locked: true }
  ];

  const grid = document.getElementById('videoGrid');
  const toast = document.getElementById('toast');

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 1800);
  }

  grid.innerHTML = videos.map(v => `
    <button class="content-card ${v.locked ? 'locked-card' : ''}" data-title="${v.title}" data-locked="${!!v.locked}">
      <div class="content-cover" style="background:${v.color}22;">▶️ ${v.icon}</div>
      <h3>${v.title}</h3>
      <p>${v.minutes} watch</p>
      <span class="content-tag ${v.locked ? 'soon' : ''}">${v.locked ? 'Coming soon' : v.tag}</span>
    </button>
  `).join('');

  grid.addEventListener('click', (e) => {
    const card = e.target.closest('.content-card');
    if (!card) return;
    if (card.dataset.locked === 'true') {
      Sound.locked();
      showToast('This video is coming soon! 🎬');
    } else {
      Sound.pop();
      showToast(`Playing "${card.dataset.title}"… 🍿`);
    }
  });
});