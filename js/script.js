// Filtrage des projets
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((btn) => btn.classList.remove('is-active'));
    button.classList.add('is-active');

    projectCards.forEach((card) => {
      const category = card.dataset.category;
      const shouldShow = filter === 'all' || category === filter;
      card.classList.toggle('is-hidden', !shouldShow);
    });
  });
});

// Mode Plage jour / Océan nuit (sauvegardé en localStorage)
const themeToggle = document.getElementById('theme-toggle');
const storageKey = 'portfolio-ocean-theme';

function applyTheme(isNight) {
  document.body.classList.toggle('ocean-night', isNight);
  if (themeToggle) {
    themeToggle.textContent = isNight ? 'Plage jour' : 'Océan nuit';
  }
}

const savedIsNight = localStorage.getItem(storageKey) === 'night';
applyTheme(savedIsNight);

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const nextIsNight = !document.body.classList.contains('ocean-night');
    localStorage.setItem(storageKey, nextIsNight ? 'night' : 'day');
    applyTheme(nextIsNight);
  });
}