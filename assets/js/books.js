document.addEventListener('DOMContentLoaded', () => {
  const books = [
    {
      cover: '📗', color: '#58C27D', title: 'The Sunny Garden', tag: 'Beginner',
      pages: [
        'Página 1: El sol brilla en el jardín. (Page 1: The sun shines in the garden.)',
        'Página 2: Una flor roja dice "¡Hola!" (Page 2: A red flower says "Hello!")'
      ]
    },
    {
      cover: '📘', color: '#6EC6FF', title: 'Zaza Goes Fishing', tag: 'Beginner',
      pages: [
        'Página 1: Zaza el zorro va al mar. (Page 1: Zaza the fox goes to the sea.)',
        'Página 2: Zaza ve un pez azul. (Page 2: Zaza sees a blue fish.)'
      ]
    },
    {
      cover: '📙', color: '#FFB84D', title: 'My Family', tag: 'Beginner',
      pages: [
        'Página 1: Esta es mi familia. (Page 1: This is my family.)',
        'Página 2: Mamá, papá y yo. (Page 2: Mom, dad, and me.)'
      ]
    },
    {
      cover: '📕', color: '#FF6F59', title: 'The Lost Star', tag: 'Coming soon', locked: true,
      pages: []
    },
    {
      cover: '📓', color: '#B79CED', title: 'Market Day', tag: 'Coming soon', locked: true,
      pages: []
    },
    {
      cover: '📔', color: '#FF8A5B', title: 'Rainy Day Fun', tag: 'Coming soon', locked: true,
      pages: []
    }
  ];

  const grid = document.getElementById('bookGrid');
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalClose = document.getElementById('modalClose');
  const bookCover = document.getElementById('bookCover');
  const bookTitle = document.getElementById('bookTitle');
  const bookPageText = document.getElementById('bookPageText');
  const pageIndicator = document.getElementById('pageIndicator');
  const prevPage = document.getElementById('prevPage');
  const nextPage = document.getElementById('nextPage');
  const toast = document.getElementById('toast');

  let activeBook = null;
  let currentPage = 0;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 1800);
  }

  function renderShelf() {
    grid.innerHTML = '';
    books.forEach(book => {
      const card = document.createElement('button');
      card.className = 'content-card' + (book.locked ? ' locked-card' : '');
      card.innerHTML = `
        <div class="content-cover" style="background:${book.color}22;">${book.cover}</div>
        <h3>${book.title}</h3>
        <p>${book.locked ? 'A new story is being written!' : book.pages.length + ' pages'}</p>
        <span class="content-tag ${book.locked ? 'soon' : ''}">${book.tag}</span>
      `;
      card.addEventListener('click', () => {
        if (book.locked) {
          Sound.locked();
          showToast('This story is coming soon! 📝');
        } else {
          Sound.pop();
          openBook(book);
        }
      });
      grid.appendChild(card);
    });
  }

  function openBook(book) {
    activeBook = book;
    currentPage = 0;
    bookCover.textContent = book.cover;
    bookTitle.textContent = book.title;
    renderPage();
    modalBackdrop.classList.add('open');
  }

  function renderPage() {
    bookPageText.textContent = activeBook.pages[currentPage];
    pageIndicator.textContent = `${currentPage + 1} / ${activeBook.pages.length}`;
    prevPage.disabled = currentPage === 0;
    nextPage.disabled = currentPage === activeBook.pages.length - 1;
    prevPage.style.opacity = prevPage.disabled ? 0.4 : 1;
    nextPage.style.opacity = nextPage.disabled ? 0.4 : 1;
  }

  prevPage.addEventListener('click', () => { if (currentPage > 0) { Sound.pageTurn(); currentPage--; renderPage(); } });
  nextPage.addEventListener('click', () => {
    if (currentPage < activeBook.pages.length - 1) {
      Sound.pageTurn();
      currentPage++;
      renderPage();
    } else {
      Sound.success();
      showToast('The End! Great reading! 🌟');
    }
  });
  modalClose.addEventListener('click', () => modalBackdrop.classList.remove('open'));
  modalBackdrop.addEventListener('click', (e) => { if (e.target === modalBackdrop) modalBackdrop.classList.remove('open'); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') modalBackdrop.classList.remove('open'); });

  renderShelf();
});