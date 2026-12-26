'use strict';

/* ---------- Petits outils ---------- */
const $ = (sel, racine = document) => racine.querySelector(sel);
const $$ = (sel, racine = document) => Array.from(racine.querySelectorAll(sel));

// localStorage peut être bloqué par le navigateur : on protège avec try/catch
function lire(cle) {
  try { return localStorage.getItem(cle); } catch { return null; }
}
function ecrire(cle, valeur) {
  try { localStorage.setItem(cle, valeur); } catch { /* on ignore */ }
}

/* ---------- Version dev / Version simple ---------- */
const MODE_KEY = 'portfolio-mode';
const modeBtn = $('#mode-toggle');

function appliquerMode(simple) {
  document.body.classList.toggle('simple', simple);
  modeBtn.textContent = simple ? 'Version dev' : 'Version simple';
}

appliquerMode(lire(MODE_KEY) === 'simple');

modeBtn.addEventListener('click', () => {
  const simple = !document.body.classList.contains('simple');
  ecrire(MODE_KEY, simple ? 'simple' : 'dev');
  appliquerMode(simple);
});

/* ---------- Menu mobile ---------- */
const menuBtn = $('#menu-toggle');
const nav = $('#main-nav');

function fermerMenu() {
  nav.classList.remove('open');
  menuBtn.setAttribute('aria-expanded', 'false');
}

menuBtn.addEventListener('click', () => {
  const ouvert = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(ouvert));
});
$$('a', nav).forEach((a) => a.addEventListener('click', fermerMenu));

/* ---------- Filtre des projets ---------- */
const filterButtons = $$('.filter-btn');
const projectCards = $$('.project-card');

filterButtons.forEach((bouton) => {
  bouton.addEventListener('click', () => {
    const filtre = bouton.dataset.filter;

    filterButtons.forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-pressed', 'false');
    });
    bouton.classList.add('is-active');
    bouton.setAttribute('aria-pressed', 'true');

    projectCards.forEach((carte) => {
      const visible = filtre === 'all' || carte.dataset.category === filtre;
      carte.classList.toggle('is-hidden', !visible);
    });
  });
});

/* ---------- Terminal ---------- */
const sortie = $('#term-output');
const formulaire = $('#term-form');
const champ = $('#term-input');

const historique = [];
let position = 0;

// Liens autorisés dans le terminal : uniquement https: et mailto:
function lienSur(href) {
  try {
    const url = new URL(href);
    return url.protocol === 'https:' || url.protocol === 'mailto:';
  } catch {
    return false;
  }
}

// Une ligne peut être du texte, ou un lien { texte, href }.
// On utilise textContent (jamais innerHTML) : rien ne peut injecter du HTML.
function ecrireLigne(contenu, classe = 'out') {
  const div = document.createElement('div');
  div.className = 't-line ' + classe;

  if (typeof contenu === 'string') {
    div.textContent = contenu;
  } else if (lienSur(contenu.href)) {
    const a = document.createElement('a');
    a.textContent = contenu.texte;
    a.href = contenu.href;
    if (a.protocol === 'https:') {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    div.append(a);
  } else {
    div.textContent = contenu.texte;
  }
  sortie.append(div);
}

// Les commandes lisent la page elle-même : une seule source de vérité
const commandes = {
  help() {
    return [
      'Commandes disponibles :',
      '  whoami    qui suis-je',
      '  projets   mes projets',
      '  stack     mes outils',
      '  parcours  mon parcours',
      '  contact   me contacter',
      '  clear     vider le terminal',
    ];
  },

  whoami() {
    return [
      'Houssam Sahmi — développeur web junior',
      'Nador, Maroc · YouCode Web & Mobile',
      'J’apprends en comprenant chaque ligne que j’écris.',
    ];
  },

  projets() {
    const lignes = [];
    $$('.project-card').forEach((carte) => {
      const nom = $('h3', carte).textContent;
      const tags = $$('.chips li', carte).map((li) => li.textContent).join(' · ');
      const lien = $('.project-links a', carte);
      lignes.push('▸ ' + nom + '  [' + tags + ']');
      lignes.push({ texte: '    code source →', href: lien.href });
    });
    return lignes;
  },

  stack() {
    return $$('.skill-box').map((boite) => {
      const titre = $('h3', boite).textContent;
      const items = $$('li', boite).map((li) => li.textContent).join(', ');
      return '▸ ' + titre + ' : ' + items;
    });
  },

  parcours() {
    return $$('.commit').map((commit) => {
      const date = $('time', commit).textContent;
      const message = $('.commit-msg', commit).textContent;
      return date + ' · ' + message;
    });
  },

  contact() {
    const mail = $('#mail-link').getAttribute('href');
    const github = $('#github-link').href;
    return [
      { texte: '✉  ' + mail.replace('mailto:', ''), href: mail },
      { texte: '⌥  GitHub', href: github },
    ];
  },

  clear() {
    sortie.replaceChildren();
    return [];
  },
};

function executer(saisie) {
  const texte = saisie.trim();
  if (texte === '') return;

  const nom = texte.toLowerCase();
  ecrireLigne('visiteur@houssam:~$ ' + texte, 'cmd');

  historique.push(texte);
  position = historique.length;

  // hasOwnProperty : on n'exécute que nos commandes, pas des propriétés héritées
  if (Object.prototype.hasOwnProperty.call(commandes, nom)) {
    commandes[nom]().forEach((ligne) => ecrireLigne(ligne));
  } else {
    ecrireLigne('commande introuvable : ' + texte + ' (tape help)', 'err');
  }
  sortie.scrollTop = sortie.scrollHeight;
}

formulaire.addEventListener('submit', (evenement) => {
  evenement.preventDefault();
  executer(champ.value);
  champ.value = '';
});

// Flèches haut / bas : retrouver les commandes précédentes
champ.addEventListener('keydown', (evenement) => {
  if (evenement.key === 'ArrowUp' && position > 0) {
    evenement.preventDefault();
    position -= 1;
    champ.value = historique[position];
  } else if (evenement.key === 'ArrowDown') {
    evenement.preventDefault();
    position = Math.min(position + 1, historique.length);
    champ.value = historique[position] ?? '';
  }
});

// Boutons de suggestion
$$('.chip-btn').forEach((bouton) => {
  bouton.addEventListener('click', () => executer(bouton.dataset.cmd));
});

ecrireLigne('Bienvenue ! Tape help pour voir les commandes.', 'muted');
