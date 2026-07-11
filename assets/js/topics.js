document.addEventListener('DOMContentLoaded', () => {
  const topics = [
    { icon: '🐾', color: '#58C27D', title: 'Animals', words: [
      { es: 'Gato', en: 'Cat', emoji: '🐱' }, { es: 'Perro', en: 'Dog', emoji: '🐶' },
      { es: 'Pájaro', en: 'Bird', emoji: '🐦' }, { es: 'Pez', en: 'Fish', emoji: '🐟' }
    ]},
    { icon: '🍎', color: '#FF6F59', title: 'Food', words: [
      { es: 'Manzana', en: 'Apple', emoji: '🍎' }, { es: 'Pan', en: 'Bread', emoji: '🍞' },
      { es: 'Leche', en: 'Milk', emoji: '🥛' }, { es: 'Queso', en: 'Cheese', emoji: '🧀' }
    ]},
    { icon: '🎨', color: '#6EC6FF', title: 'Colors', words: [
      { es: 'Rojo', en: 'Red', emoji: '🔴' }, { es: 'Azul', en: 'Blue', emoji: '🔵' },
      { es: 'Verde', en: 'Green', emoji: '🟢' }, { es: 'Amarillo', en: 'Yellow', emoji: '🟡' }
    ]},
    { icon: '👨‍👩‍👧', color: '#FFB84D', title: 'Family', words: [
      { es: 'Mamá', en: 'Mom', emoji: '👩' }, { es: 'Papá', en: 'Dad', emoji: '👨' },
      { es: 'Hermana', en: 'Sister', emoji: '👧' }, { es: 'Hermano', en: 'Brother', emoji: '👦' }
    ]},
    { icon: '🔢', color: '#B79CED', title: 'Numbers', words: [
      { es: 'Uno', en: 'One', emoji: '1️⃣' }, { es: 'Dos', en: 'Two', emoji: '2️⃣' },
      { es: 'Tres', en: 'Three', emoji: '3️⃣' }, { es: 'Cuatro', en: 'Four', emoji: '4️⃣' }
    ]},
    { icon: '🌦️', color: '#FF8A5B', title: 'Weather', words: [
      { es: 'Sol', en: 'Sun', emoji: '☀️' }, { es: 'Lluvia', en: 'Rain', emoji: '🌧️' },
      { es: 'Nube', en: 'Cloud', emoji: '☁️' }, { es: 'Viento', en: 'Wind', emoji: '💨' }
    ]}
  ];

  const grid = document.getElementById('topicGrid');
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalClose = document.getElementById('modalClose');
  const topicIcon = document.getElementById('topicIcon');
  const topicTitle = document.getElementById('topicTitle');
  const topicWords = document.getElementById('topicWords');

  grid.innerHTML = topics.map((t, i) => `
    <button class="content-card" data-index="${i}">
      <div class="content-cover" style="background:${t.color}22;">🧰</div>
      <h3>${t.title}</h3>
      <p>${t.words.length} words inside</p>
      <span class="content-tag">Open chest</span>
    </button>
  `).join('');

  grid.addEventListener('click', (e) => {
    const card = e.target.closest('.content-card');
    if (!card) return;
    const topic = topics[Number(card.dataset.index)];
    Sound.pop();
    topicIcon.textContent = topic.icon;
    topicTitle.textContent = topic.title;
    topicWords.innerHTML = topic.words.map(w => `
      <div class="topic-word-chip">
        <span class="tw-emoji">${w.emoji}</span>
        ${w.es}
        <span class="tw-en">${w.en}</span>
      </div>
    `).join('');
    modalBackdrop.classList.add('open');
  });

  modalClose.addEventListener('click', () => modalBackdrop.classList.remove('open'));
  modalBackdrop.addEventListener('click', (e) => { if (e.target === modalBackdrop) modalBackdrop.classList.remove('open'); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') modalBackdrop.classList.remove('open'); });
});