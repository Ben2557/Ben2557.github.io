// Thème clair/sombre (appliqué avant l'affichage) et menu mobile.
(function () {
  var root = document.documentElement;
  var system = window.matchMedia('(prefers-color-scheme: dark)');
  root.classList.add('js');

  function saved() {
    try { return localStorage.getItem('theme'); } catch (e) { return null; }
  }
  function current() {
    return saved() || (system.matches ? 'dark' : 'light');
  }
  function apply(theme) {
    root.dataset.theme = theme;
    var button = document.querySelector('.theme');
    if (button) {
      var label = theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre';
      button.setAttribute('aria-label', label);
      button.title = label;
    }
  }

  apply(current());

  document.addEventListener('DOMContentLoaded', function () {
    apply(current());

    document.querySelector('.theme').addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', next); } catch (e) {}
      apply(next);
    });

    // Onglet Projets : se referme avec Échap ou en cliquant ailleurs
    var group = document.querySelector('.group');
    document.addEventListener('click', function (event) {
      if (!group.contains(event.target) && !event.target.closest('.menu')) group.open = false;
    });
    group.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && group.open) {
        event.stopPropagation();
        group.open = false;
        group.querySelector('summary').focus();
      }
    });
    group.addEventListener('focusout', function (event) {
      if (event.relatedTarget && !group.contains(event.relatedTarget)) group.open = false;
    });

    var menu = document.querySelector('.menu');
    function toggle(open) {
      group.open = open;
      menu.setAttribute('aria-expanded', String(open));
      menu.textContent = open ? 'Fermer' : 'Menu';
    }
    menu.addEventListener('click', function () {
      toggle(menu.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        toggle(false);
        menu.focus();
      }
    });
  });

  // Sans choix enregistré, suivre le réglage du système
  system.addEventListener('change', function () { apply(current()); });
})();

// Schémas à explorer : un lien du schéma affiche l'explication correspondante.
// Sans JavaScript, toutes les explications restent visibles à la suite.
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.explore').forEach(function (explore) {
    var links = explore.querySelectorAll('a[href^="#"]');
    var sections = explore.querySelectorAll('.explore-info > section');

    function select(id) {
      explore.dataset.step = id;
      links.forEach(function (link) {
        if (link.getAttribute('href') === '#' + id) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
      sections.forEach(function (section) { section.hidden = section.id !== id; });
    }

    links.forEach(function (link) {
      link.addEventListener('click', function (event) {
        event.preventDefault();
        select(link.getAttribute('href').slice(1));
        // Sur petit écran, un bouton amène la partie concernée du schéma sous les yeux
        if (link.closest('.stages')) {
          var map = explore.querySelector('.explore-map');
          var target = map.querySelector('[data-for="' + explore.dataset.step + '"]') || map.querySelector('svg a[aria-current]');
          if (target && map.scrollWidth > map.clientWidth) {
            var box = target.getBoundingClientRect();
            var frame = map.getBoundingClientRect();
            map.scrollLeft += box.left + box.width / 2 - frame.left - frame.width / 2;
          }
        }
      });
    });
    select(sections[0].id);
  });
});
