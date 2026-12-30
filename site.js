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

  // Changement de mode en fondu. Sans prise en charge, ou si le visiteur a demandé
  // moins d'animations, le changement reste immédiat.
  var running;
  function fade(change) {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { change(); return; }
    root.classList.add('theming');
    var transition = running = document.startViewTransition(change);
    function end() { if (running === transition) root.classList.remove('theming'); }
    transition.ready.catch(function () {}); // fondu interrompu par un nouveau clic
    transition.finished.then(end, end);
  }

  // Mode demandé : il change dès le clic, même si le fondu précédent n'est pas fini
  var wanted = current();
  apply(wanted);

  document.addEventListener('DOMContentLoaded', function () {
    apply(current());

    document.querySelector('.theme').addEventListener('click', function () {
      wanted = wanted === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', wanted); } catch (e) {}
      fade(function () { apply(wanted); });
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

    // À la souris, sur grand écran, le sous-menu se déploie au survol. Un court délai évite
    // qu'il se referme si le pointeur sort un instant. Clic, clavier et tactile ne changent pas.
    var wide = matchMedia('(hover: hover) and (min-width: 66.01rem)');
    var timer;
    group.addEventListener('pointerenter', function (event) {
      if (event.pointerType !== 'mouse' || !wide.matches) return;
      clearTimeout(timer);
      group.open = true;
    });
    group.addEventListener('pointerleave', function (event) {
      if (event.pointerType !== 'mouse' || !wide.matches) return;
      clearTimeout(timer);
      timer = setTimeout(function () { group.open = false; }, 250);
    });
    group.querySelector('summary').addEventListener('click', function (event) {
      // Déjà ouvert par le survol : le clic ne doit pas le refermer (detail vaut 0 au clavier)
      if (event.detail > 0 && wide.matches && group.open && group.matches(':hover')) event.preventDefault();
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
  system.addEventListener('change', function () { wanted = current(); apply(wanted); });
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
      flow(explore);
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

// Animations des schémas, coupées si le visiteur a demandé moins d'animations.
var calm = matchMedia('(prefers-reduced-motion: reduce)');

// Des points circulent quelques secondes sur les liaisons actives, dans le sens du trafic.
// Une liaison coupée, masquée ou bloquée à l'étape choisie n'en reçoit pas.
function flow(explore) {
  var svg = explore.querySelector('.explore-map svg');
  if (!svg) return;
  svg.querySelectorAll('.flux').forEach(function (path) { path.remove(); });
  clearTimeout(svg.flowTimer);
  if (calm.matches || !svg.classList.contains('seen')) return;
  // Laisse d'abord le tracé de l'étape précédente s'effacer (0,4 s)
  svg.flowTimer = setTimeout(function () { startFlow(explore, svg); }, 450);
}

function startFlow(explore, svg) {
  var probe = document.createElement('i');
  probe.style.color = 'var(--signal)';
  explore.appendChild(probe);
  var signal = getComputedStyle(probe).color;
  probe.remove();
  var plain = !svg.matches('.routes, .lab');
  svg.querySelectorAll('.w path:not(.h, .hs)').forEach(function (path) {
    var style = getComputedStyle(path);
    var active = style.stroke === signal;
    var usual = plain && (!path.getAttribute('class') || path.matches('.to-web1, .to-web2'));
    if ((!active && !usual) || style.opacity < 0.5 || !path.getClientRects().length) return;
    var dots = path.cloneNode();
    var length = path.getTotalLength();
    var gap = Math.min(90, length);
    dots.setAttribute('class', active ? 'flux strong' : 'flux');
    dots.style.strokeDasharray = '0.1 ' + (gap - 0.1);
    path.after(dots);
    dots.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -gap }], { duration: Math.max(900, gap * 18), iterations: Infinity });
    dots.animate([{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], 7500)
      .finished.then(function () { dots.remove(); }, function () {});
  });
}

document.addEventListener('DOMContentLoaded', function () {
  var maps = document.querySelectorAll('.explore-map svg');
  if (calm.matches || !('IntersectionObserver' in window)) return;
  var watch = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      watch.unobserve(entry.target);
      var svg = entry.target.querySelector('svg');
      svg.classList.remove('waiting');
      svg.classList.add('seen');
      // Les liaisons pleines se tracent, puis le trafic démarre
      svg.querySelectorAll('.w path').forEach(function (path) {
        if (getComputedStyle(path).strokeDasharray !== 'none' || !path.getClientRects().length) return;
        var length = path.getTotalLength();
        path.animate([{ strokeDasharray: length + ' ' + length, strokeDashoffset: length }, { strokeDasharray: length + ' ' + length, strokeDashoffset: 0 }], { duration: 1600, delay: 250, easing: 'ease-in-out', fill: 'backwards' });
      });
      setTimeout(function () { flow(svg.closest('.explore')); }, 1500);
    });
  }, { threshold: 0.25 });
  maps.forEach(function (svg) {
    Array.prototype.forEach.call(svg.children, function (part, i) { part.style.setProperty('--i', Math.min(i, 14)); });
    svg.classList.add('waiting');
    // Le cadre est surveillé, pas le dessin : sur téléphone, le dessin dépasse et ne serait jamais assez visible
    var frame = svg.closest('.explore-map');
    watch.observe(frame);
    frame.addEventListener('pointerenter', function () {
      if (svg.classList.contains('seen') && !svg.querySelector('.flux')) flow(svg.closest('.explore'));
    });
  });
});

// Scènes animées : chaque dessin se joue trois fois au survol ou au clavier, puis s'arrête.
// Sans souris (téléphone, tablette), il se joue en arrivant à l'écran, puis à chaque appui.
document.addEventListener('DOMContentLoaded', function () {
  if (calm.matches || !('IntersectionObserver' in window)) return;
  var hosts = [];
  document.querySelectorAll('svg.art, .sonar, .boat, .game, .level, .hikes svg, .profile, .steps > li').forEach(function (scene) {
    var host = scene.closest('.card, .skills > li, .langs > div, .ways a, .mailbox, .flights > li, .split, .hikes, .steps > li, .past > li, .firm-head, .part, .head-art, .rows > li, .vista-box') || scene;
    if (hosts.indexOf(host) < 0) hosts.push(host);
  });

  // Le marcheur suit la ligne de crête
  function walk(host) {
    var ridge = host.querySelector('.ridge');
    var walker = host.querySelector('.walker');
    if (!ridge || !walker) return;
    var length = ridge.getTotalLength();
    var frames = [];
    for (var i = 0; i <= 60; i++) {
      var point = ridge.getPointAtLength(length * i / 60);
      frames.push({ transform: 'translate(' + point.x + 'px, ' + (point.y - 2) + 'px)' });
    }
    walker.animate(frames, { duration: 4500, iterations: 3 });
  }

  function play(host) {
    if (host.classList.contains('play')) return;
    host.classList.add('play');
    walk(host);
    var scenes = host.getAnimations({ subtree: true }).filter(function (animation) {
      return animation.effect.getTiming().iterations !== Infinity;
    });
    Promise.all(scenes.map(function (animation) { return animation.finished.catch(function () {}); }))
      .then(function () { host.classList.remove('play'); });
  }

  hosts.forEach(function (host) {
    host.addEventListener('pointerenter', function () { play(host); });
    host.addEventListener('focusin', function () { play(host); });
  });

  if (matchMedia('(hover: none)').matches) {
    var arrive = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        arrive.unobserve(entry.target);
        play(entry.target);
      });
    }, { threshold: 0.4 });
    hosts.forEach(function (host) { arrive.observe(host); });
  }

  // Frise, langues et cartes : elles se dessinent la première fois qu'on les voit
  var first = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      first.unobserve(entry.target);
      entry.target.classList.remove('to-show');
      entry.target.classList.add('shown');
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.steps, .langs, .hikes, .route').forEach(function (block) {
    Array.prototype.forEach.call(block.children, function (part, i) { part.style.setProperty('--i', i); });
    block.classList.add('to-show');
    first.observe(block);
  });
});

// Les chiffres clés défilent de zéro à leur valeur quand on les voit, puis au survol.
// La vraie valeur reste dans la page : sans animation, elle s'affiche directement.
document.addEventListener('DOMContentLoaded', function () {
  if (calm.matches || !('IntersectionObserver' in window)) return;
  function count(node) {
    if (node.counting) return;
    var parts = node.full.match(/^(\D*)(\d[\d\u00a0\u202f ]*(?:,\d+)?)(.*)$/);
    if (!parts) return;
    var decimals = (parts[2].split(',')[1] || '').length;
    var trail = parts[2].match(/[\u00a0\u202f ]*$/)[0];
    var target = parseFloat(parts[2].replace(/[\u00a0\u202f ]/g, '').replace(',', '.'));
    var start;
    node.counting = true;
    function step(now) {
      if (start === undefined) start = now;
      var progress = Math.min(1, (now - start) / 2400);
      var value = target * (1 - Math.pow(1 - progress, 3));
      var shown = value.toFixed(decimals).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
      node.data = parts[1] + shown + trail + parts[3];
      if (progress < 1) requestAnimationFrame(step);
      else { node.data = node.full; node.counting = false; }
    }
    requestAnimationFrame(step);
  }
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      seen.unobserve(entry.target);
      entry.target.numbers.forEach(count);
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.figures, .hikes svg, .profile, .counter').forEach(function (block) {
    var targets = block.matches('.counter') ? [block] : block.querySelectorAll('dd, text');
    block.numbers = [];
    targets.forEach(function (target) {
      var node = target.firstChild;
      if (!node || node.nodeType !== 3 || !/\d/.test(node.data)) return;
      node.full = node.data;
      block.numbers.push(node);
      // Garde la largeur finale, pour que la page ne bouge pas pendant le défilement
      if (target.matches('dd')) target.style.minWidth = target.offsetWidth + 'px';
    });
    seen.observe(block);
    block.addEventListener('pointerenter', function () { block.numbers.forEach(count); });
  });
});
