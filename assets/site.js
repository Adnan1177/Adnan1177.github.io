/* Adnan's portfolio: language switch (Arabic / English).
   The page is written in English; every translatable element carries its Arabic in data-ar
   (and attributes in data-ar-<attribute>). This script runs before the kit's modules, so the
   first paint is already in the chosen language. Choice order: ?lang=, the saved choice, then the
   page's data-lang-default. A switch reloads the page, so every moment and loop mounts in the new
   language from its first frame. */
(function () {
  var root = document.documentElement;
  var ATTRS = ['aria-label', 'alt', 'title', 'content', 'data-diagram', 'data-sent'];
  var WA = '966568066176';
  var WA_TEXT = {
    en: 'Hi Adnan, I saw your portfolio.',
    ar: 'السلام عليكم عدنان، شفت البورتفوليو حقك.'
  };

  function saved() { try { return localStorage.getItem('lang'); } catch (e) { return null; } }
  function save(l) { try { localStorage.setItem('lang', l); } catch (e) { /* private mode */ } }

  var q = new URLSearchParams(location.search).get('lang');
  var lang = (q === 'ar' || q === 'en') ? q : (saved() === 'ar' || saved() === 'en' ? saved() : (root.getAttribute('data-lang-default') || 'ar'));

  function apply(l) {
    root.lang = l;
    root.dir = l === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-ar]').forEach(function (el) {
      if (!el.hasAttribute('data-en')) el.setAttribute('data-en', el.innerHTML);
      el.innerHTML = l === 'ar' ? el.getAttribute('data-ar') : el.getAttribute('data-en');
    });
    ATTRS.forEach(function (a) {
      document.querySelectorAll('[data-ar-' + a + ']').forEach(function (el) {
        var keep = 'data-en-' + a;
        if (!el.hasAttribute(keep)) el.setAttribute(keep, el.getAttribute(a) || '');
        el.setAttribute(a, l === 'ar' ? el.getAttribute('data-ar-' + a) : el.getAttribute(keep));
      });
    });
    document.querySelectorAll('[data-wa]').forEach(function (a) {
      a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(WA_TEXT[l]);
    });
    var t = document.querySelector('[data-lang-toggle]');
    if (t) {
      t.textContent = l === 'ar' ? 'English' : 'العربية';
      t.setAttribute('lang', l === 'ar' ? 'en' : 'ar');
      t.setAttribute('aria-label', l === 'ar' ? 'Switch to English' : 'التبديل إلى العربية');
    }
    requestAnimationFrame(function () { fitLog(); });
  }

  apply(lang);

  /* the nav link of the section on screen is marked as the page scrolls */
  var links = [].slice.call(document.querySelectorAll('.nav__links a[href^="#"]'));
  var spots = links.map(function (a) { return { a: a, el: document.querySelector(a.getAttribute('href')) }; }).filter(function (x) { return x.el; });
  var ticking = false;
  function spy() {
    ticking = false;
    var y = window.innerHeight * 0.4, cur = null;
    spots.forEach(function (x) { var r = x.el.getBoundingClientRect(); if (r.top <= y && r.bottom > y) cur = x.a; });
    links.forEach(function (a) { if (a === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });
  window.addEventListener('resize', spy);
  spy();

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lang-toggle]');
    if (!b) return;
    e.preventDefault();
    save(lang === 'ar' ? 'en' : 'ar');
    var u = new URL(location.href);
    u.searchParams.delete('lang');
    location.replace(u.pathname + (u.search || '') + u.hash);
  });
  // hero log: only the rows that fit whole inside the window show, so the frame never cuts a line in half
  var logWin = document.querySelector('.hero__window');
  var logRows = [].slice.call(document.querySelectorAll('.hw__job'));
  var logPrompt = document.querySelector('.hw__jobs .hw__prompt');
  function fitLog() {
    if (!logWin || !logRows.length) return;
    var all = logRows.concat(logPrompt ? [logPrompt] : []);
    all.forEach(function (el) { el.removeAttribute('data-fit'); });
    var lim = logWin.getBoundingClientRect().bottom - 1;
    for (var i = all.length - 1; i >= 0; i--) {
      if (all[i].getBoundingClientRect().bottom > lim) all[i].setAttribute('data-fit', 'off'); else break;
    }
  }
  var fitTimer;
  function fitSoon() { clearTimeout(fitTimer); fitTimer = setTimeout(fitLog, 120); }
  window.addEventListener('resize', fitSoon);
  window.addEventListener('load', function () { fitLog(); setTimeout(fitLog, 1100); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitLog);
  window.__fitLog = fitLog;
})();
