/**
 * Saad Awan Portfolio - interactions
 * - Mobile nav toggle
 * - Header shadow on scroll
 * - Reveal-on-scroll animations
 * - Theme switcher (saved to localStorage)
 * - Subtle hero parallax / portrait tilt (pointer devices only)
 * - Footer year
 */
(function () {
  'use strict';

  // ---------- Footer year ----------
  var yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // ---------- Header scroll state ----------
  var header = document.getElementById('site-header');
  function handleHeaderScroll() {
    if (!header) return;
    if (window.scrollY > 10) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  // ---------- Mobile nav ----------
  var toggle = document.getElementById('nav-toggle');
  var menu = document.getElementById('nav-menu');

  function closeMenu() {
    if (!toggle || !menu) return;
    menu.classList.remove('open');
    toggle.classList.remove('active');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  }

  function openMenu() {
    if (!toggle || !menu) return;
    menu.classList.add('open');
    toggle.classList.add('active');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var isOpen = menu.classList.contains('open');
      if (isOpen) { closeMenu(); } else { openMenu(); }
    });

    menu.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function () { closeMenu(); });
    });

    document.addEventListener('click', function (e) {
      if (!menu.classList.contains('open')) return;
      var withinHeader = header && header.contains(e.target);
      if (!withinHeader) { closeMenu(); }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        closeMenu();
        toggle.focus();
      }
    });

    var resizeTimer;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        if (window.innerWidth > 768) { closeMenu(); }
      }, 100);
    });
  }

  // ---------- Smooth in-page scrolling with header offset ----------
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      var target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      var headerHeight = header ? header.offsetHeight : 0;
      var top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 10;
      var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      window.scrollTo({
        top: Math.max(top, 0),
        behavior: prefersReduced ? 'auto' : 'smooth'
      });

      history.pushState(null, '', targetId);
    });
  });

  // ---------- Theme switcher ----------
  var THEME_KEY = 'saad-portfolio-theme';
  var themeButtons = Array.prototype.slice.call(document.querySelectorAll('.theme-dot[data-theme-value]'));
  var allowedThemes = ['aurora', 'midnight', 'ocean', 'sunset'];

  function applyTheme(theme, persist) {
    if (allowedThemes.indexOf(theme) === -1) theme = 'aurora';
    document.documentElement.setAttribute('data-theme', theme);
    themeButtons.forEach(function (btn) {
      var isActive = btn.getAttribute('data-theme-value') === theme;
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
    if (persist) {
      try { localStorage.setItem(THEME_KEY, theme); } catch (err) { /* ignore */ }
    }
  }

  // Load saved theme
  (function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (err) { saved = null; }
    if (saved && allowedThemes.indexOf(saved) !== -1) {
      applyTheme(saved, false);
    } else {
      applyTheme(document.documentElement.getAttribute('data-theme') || 'aurora', false);
    }
  })();

  themeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyTheme(btn.getAttribute('data-theme-value'), true);
    });
  });

  // ---------- Reveal on scroll ----------
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function revealImmediately(elements) {
    elements.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // Hero stagger
  var heroItems = Array.prototype.slice.call(document.querySelectorAll('.hero-anim'));
  if (prefersReduced) {
    revealImmediately(heroItems);
  } else {
    heroItems.forEach(function (el, index) {
      setTimeout(function () { el.classList.add('is-visible'); }, 120 + index * 120);
    });
  }

  // Section reveals
  var revealSelectors = [
    '.about-card',
    '.skill-card',
    '.timeline-item',
    '.edu-card',
    '.contact-card',
    '.edu-note',
    '.section-heading'
  ];

  var revealElements = [];
  revealSelectors.forEach(function (selector) {
    document.querySelectorAll(selector).forEach(function (el) {
      if (el.classList.contains('hero-anim')) return;
      el.classList.add('reveal');
      revealElements.push(el);
    });
  });

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealImmediately(revealElements);
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach(function (el) { observer.observe(el); });
  }

  // ---------- Subtle pointer parallax for hero portrait (desktop only) ----------
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (canHover && !prefersReduced) {
    var portrait = document.getElementById('portrait-card');
    var hero = document.querySelector('.hero');
    if (portrait && hero) {
      var raf = null;
      hero.addEventListener('mousemove', function (e) {
        if (raf) return;
        raf = window.requestAnimationFrame(function () {
          raf = null;
          var rect = hero.getBoundingClientRect();
          var x = (e.clientX - rect.left) / rect.width - 0.5;
          var y = (e.clientY - rect.top) / rect.height - 0.5;
          var rotateY = x * 6;
          var rotateX = -y * 6;
          portrait.style.transform = 'perspective(1000px) rotateX(' + rotateX.toFixed(2) + 'deg) rotateY(' + rotateY.toFixed(2) + 'deg) translateY(-4px)';
        });
      });
      hero.addEventListener('mouseleave', function () {
        if (raf) { window.cancelAnimationFrame(raf); raf = null; }
        portrait.style.transform = '';
      });
    }
  }
})();
