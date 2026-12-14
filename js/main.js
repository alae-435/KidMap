/* ==========================================================================
   KidMap — main.js
   Header state, scroll progress, mobile menu, scroll spy, reveal animations,
   back-to-top, hero pointer parallax.
   ========================================================================== */
(function () {
  'use strict';

  var header = document.getElementById('siteHeader');
  var progress = document.getElementById('scrollProgress');
  var navToggle = document.getElementById('navToggle');
  var mobileMenu = document.getElementById('mobileMenu');
  var backToTop = document.getElementById('backToTop');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header state + scroll progress ---------- */
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    header.classList.toggle('is-scrolled', y > 16);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? y / max : 0;
    progress.style.transform = 'scaleX(' + ratio + ')';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  function openMenu() {
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  navToggle.addEventListener('click', function () {
    if (navToggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
    } else {
      openMenu();
    }
  });
  Array.prototype.forEach.call(mobileMenu.querySelectorAll('a'), function (a) {
    a.addEventListener('click', closeMenu);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeMenu(); }
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 1080) { closeMenu(); }
  });

  /* ---------- Scroll spy (active nav link) ---------- */
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.nav__link[data-spylink]')
  );
  var spySections = Array.prototype.slice.call(
    document.querySelectorAll('[data-spy]')
  );

  function setActive(id) {
    navLinks.forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('data-spylink') === id);
    });
  }

  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { setActive(entry.target.id); }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    spySections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Scroll-triggered reveal ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var steps = document.getElementById('stepsTrack');

  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });

    if (steps) {
      var sio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            steps.classList.add('in');
            sio.disconnect();
          }
        });
      }, { threshold: 0.25 });
      sio.observe(steps);
    }
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
    if (steps) { steps.classList.add('in'); }
  }

  /* ---------- Back to top ---------- */
  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });


  /* ---------- Hero panel: subtle pointer tilt (desktop, motion allowed) ---------- */
  var panel = document.getElementById('visualPanel');
  var hero = document.getElementById('hero');
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  if (panel && hero && finePointer && !reduceMotion) {
    var targetX = 0, targetY = 0, curX = 0, curY = 0, raf = null;

    function tick() {
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;
      panel.style.transform =
        'perspective(1100px) rotateX(' + (-curY * 1.6).toFixed(2) +
        'deg) rotateY(' + (curX * 2.2).toFixed(2) + 'deg)';
      if (Math.abs(targetX - curX) > 0.001 || Math.abs(targetY - curY) > 0.001) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = null;
      }
    }

    hero.addEventListener('pointermove', function (e) {
      var rect = hero.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!raf) { raf = requestAnimationFrame(tick); }
    });
    hero.addEventListener('pointerleave', function () {
      targetX = 0;
      targetY = 0;
      if (!raf) { raf = requestAnimationFrame(tick); }
    });
  }
})();