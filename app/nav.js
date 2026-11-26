// nav.js — small behaviours for the whole site: the topic menu starts
// folded on narrow screens (wide screens show it through CSS alone),
// picking a topic folds it again, and the footer link scrolls home.
// No content lives here and nothing is fetched over the network.

(function () {
  'use strict';

  var menu = document.querySelector('.rail-menu');
  var narrow = window.matchMedia('(max-width: 760px)');

  function foldForWidth() {
    if (menu) menu.open = !narrow.matches;
  }
  foldForWidth();
  if (typeof narrow.addEventListener === 'function') {
    narrow.addEventListener('change', foldForWidth);
  }

  if (menu) {
    menu.addEventListener('click', function (event) {
      var link = event.target.closest('a');
      if (link && narrow.matches) menu.open = false;
    });
  }

  var home = document.querySelector('[data-top-link]');
  if (home) {
    home.addEventListener('click', function (event) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
