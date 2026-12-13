(function () {
  'use strict';
  var WA = 'https://wa.me/905323510731?text=';
  var GA = 'G-G0RM2J1V0X';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Header
  var head = $('.head');
  var onScroll = function () { head.classList.toggle('solid', window.scrollY > 20); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  var burger = $('.burger');
  var setMenu = function (open) {
    head.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    document.documentElement.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', function () { setMenu(!head.classList.contains('open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  // Reveal on scroll
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Forms: build a WhatsApp message from the filled fields
  $$('form[data-wa]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var lines = [form.getAttribute('data-wa')];
      $$('input,select,textarea', form).forEach(function (f) {
        if ((f.type === 'radio' && !f.checked) || !f.value.trim()) return;
        lines.push(f.name + ': ' + f.value.trim());
      });
      track('teklif_formu');
      window.open(WA + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    });
  });

  // Claim tabs
  var tabs = $$('[role="tab"]');
  var select = function (tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  };
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      var next = tabs[(i + d + tabs.length) % tabs.length];
      select(next); next.focus();
    });
  });

  // BES calculator: contributions plus 20% state contribution, no fund return
  var calc = $('#bes-calc');
  if (calc) {
    var tl = function (n) { return Math.round(n).toLocaleString('tr-TR') + ' TL'; };
    var run = function () {
      var m = Math.max(0, Number(calc.elements.aylik.value) || 0);
      var y = Math.max(0, Number(calc.elements.yil.value) || 0);
      var own = m * 12 * y;
      $('#c-own').textContent = tl(own);
      $('#c-state').textContent = tl(own * 0.2);
      $('#c-total').textContent = tl(own * 1.2);
    };
    calc.addEventListener('input', run);
    calc.addEventListener('submit', function (e) { e.preventDefault(); });
    run();
  }

  // Analytics loads only after consent
  var KEY = 'cans-cerez';
  var box = $('.consent');
  var loaded = false;
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function loadGA() {
    if (loaded || /^(localhost|127\.)/.test(location.hostname)) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA;
    document.head.appendChild(s);
  }
  function track(name) { if (loaded) window.gtag('event', name); }
  if (read() === 'evet') loadGA(); else if (!read()) box.hidden = false;
  $$('[data-consent]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-consent');
      try { localStorage.setItem(KEY, v); } catch (e) {}
      box.hidden = true;
      if (v === 'evet') loadGA();
      else if (loaded) location.reload();
    });
  });
  var reopen = $('[data-consent-open]');
  if (reopen) reopen.addEventListener('click', function () { box.hidden = false; });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="https://wa.me"],a[href^="tel:"]');
    if (a) track(a.href.indexOf('tel:') === 0 ? 'telefon_tiklama' : 'whatsapp_tiklama');
  });
})();
