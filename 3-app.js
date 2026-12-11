/* صيد مصر — app.js
   حاجات صغيرة: تنقل نشط، فلتر الأسعار، تسجيل الـ service worker. */

(function () {
  'use strict';

  /* ---------- فلتر جدول الأسعار ---------- */
  function initPriceFilter() {
    const chips = Array.from(document.querySelectorAll('[data-filter]'));
    const rows = Array.from(document.querySelectorAll('[data-cat]'));
    if (!chips.length || !rows.length) return;

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const val = chip.dataset.filter;
        chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
        rows.forEach((row) => {
          row.hidden = val !== 'all' && row.dataset.cat !== val;
        });
      });
    });
  }

  /* ---------- تنقل نشط ---------- */
  function initNavHighlight() {
    const links = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
    if (!links.length || !('IntersectionObserver' in window)) return;

    const map = new Map();
    links.forEach((a) => {
      const id = a.getAttribute('href').slice(1);
      const sec = document.getElementById(id);
      if (sec) map.set(sec, a);
    });

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((l) => l.style.color = '');
        const a = map.get(entry.target);
        if (a) a.style.color = 'var(--text)';
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    map.forEach((_, sec) => io.observe(sec));
  }

  /* ---------- service worker ---------- */
  function initSW() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost') return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => { /* مفيش مشكلة، الموقع بيفتح عادي */ });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initPriceFilter();
    initNavHighlight();
    initSW();
  });
})();
