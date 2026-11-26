// nav.js — the site's only navigation behaviour: the mobile menu toggle
// and the "back to top" footer link. The desktop nav is plain links; this
// file adds behaviour only, never content, and fetches nothing.

(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('nav.main');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  var top = document.querySelector('[data-back-to-top]');
  if (top) {
    top.addEventListener('click', function (event) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
