// Filtrage des projets
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((btn) => {
      btn.classList.remove('is-active');
      btn.setAttribute('aria-pressed', 'false');
    });
    button.classList.add('is-active');
    button.setAttribute('aria-pressed', 'true');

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

function lireTheme() {
  try {
    return localStorage.getItem(storageKey) === 'night';
  } catch {
    return false; // stockage bloqué : on reste en mode jour
  }
}

function sauverTheme(isNight) {
  try {
    localStorage.setItem(storageKey, isNight ? 'night' : 'day');
  } catch {
    // stockage bloqué : on ignore, le thème marche quand même
  }
}

function applyTheme(isNight) {
  document.body.classList.toggle('ocean-night', isNight);
  if (themeToggle) {
    themeToggle.textContent = isNight ? 'Plage jour' : 'Océan nuit';
    themeToggle.setAttribute('aria-pressed', String(isNight));
  }
}

applyTheme(lireTheme());

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const nextIsNight = !document.body.classList.contains('ocean-night');
    sauverTheme(nextIsNight);
    applyTheme(nextIsNight);
  });
}