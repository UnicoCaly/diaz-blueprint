/* ================================================================
   City landing pages (/adu-plans/<city>/). Four small jobs:
     1. count taps on the phone number,
     2. show one "way through" at a time in the chooser,
     3. hand an address to the Lot Check without putting it in a URL,
     4. send a callback request to the same inbox the Lot Check uses.
   Nothing the visitor types is ever sent to analytics.
   ================================================================ */
(function () {
  'use strict';

  var CITY = document.body.getAttribute('data-city') || '';
  var CITY_NAME = document.body.getAttribute('data-city-name') || '';
  // Must match FORMSPREE_ENDPOINT in app.js (test/cities.test.js holds them together).
  var FORMSPREE_ENDPOINT = 'https://formspree.io/f/xnjkynpz';
  // Must match the key app.js reads on the Lot Check page.
  var HANDOFF_KEY = 'lc_handoff';

  function track(name, params) {
    try {
      if (typeof window.gtag === 'function') {
        var p = { page_city: CITY };
        for (var k in params || {}) p[k] = params[k];
        window.gtag('event', name, p);
      }
    } catch (e) {}
  }

  var LEAD_SOURCE = (function () {
    try {
      var q = new URLSearchParams(location.search);
      var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'];
      var parts = ['page=adu-plans/' + CITY];
      keys.forEach(function (k) { var v = q.get(k); if (v) parts.push(k + '=' + v); });
      if (parts.length === 1 && document.referrer) parts.push('ref=' + document.referrer);
      return parts.join('&').slice(0, 300);
    } catch (e) {
      return 'page=adu-plans/' + CITY;
    }
  })();

  /* ---------- 1. Click to call ---------- */
  document.addEventListener('click', function (e) {
    var tel = e.target.closest && e.target.closest('a[href^="tel:"]');
    if (tel) track('click_to_call', { number: (tel.getAttribute('href') || '').replace('tel:', '') });
  });

  /* ---------- 2. Chooser ---------- */
  var chooser = document.querySelector('.cp-chooser');
  if (chooser) {
    var picks = chooser.querySelectorAll('[data-path]');
    var panels = chooser.querySelectorAll('[data-panel]');
    var show = function (id, announce) {
      picks.forEach(function (b) {
        var on = b.getAttribute('data-path') === id;
        b.classList.toggle('lc-chipbtn--on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      panels.forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== id; });
      if (announce) track('city_path_pick', { path: id });
    };
    chooser.classList.add('cp-chooser--js');
    show('1', false);
    picks.forEach(function (b) {
      b.addEventListener('click', function () { show(b.getAttribute('data-path'), true); });
    });
  }

  /* ---------- 3. Lot Check handoff ----------
     The address goes to the Lot Check through sessionStorage, never the URL, so it
     stays out of analytics, browser history and server logs. If storage is blocked,
     the visitor simply lands on the Lot Check and types it there. */
  document.querySelectorAll('.cp-check-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = form.querySelector('input');
      var address = (input.value || '').trim();
      if (!address) { input.focus(); return; }
      try {
        sessionStorage.setItem(HANDOFF_KEY, JSON.stringify({ address: address.slice(0, 100), from: CITY }));
      } catch (err) {}
      track('lot_check_handoff_start');
      location.href = '/';
    });
  });

  /* ---------- 4. Callback request ---------- */
  var cb = document.getElementById('cp-callback');
  if (cb) {
    cb.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = cb.querySelector('[name="name"]');
      var phone = cb.querySelector('[name="phone"]');
      var note = document.getElementById('cb-note');
      var btn = cb.querySelector('button[type="submit"]');
      if (!name.value.trim()) { name.focus(); return; }
      if (!phone.value.trim()) { phone.focus(); return; }
      btn.disabled = true;
      var fail = function () {
        btn.disabled = false;
        btn.textContent = 'Try again';
        note.className = 'lc-lead-fail';
        note.innerHTML = 'That didn’t go through. Please call us: <a href="tel:+13235668096"><strong>323.566.8096</strong></a>.';
      };
      fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: 'New city page lead — callback' + (CITY_NAME ? ' (' + CITY_NAME + ')' : ''),
          kind: 'callback',
          lang: 'en',
          city: CITY_NAME || CITY,
          name: name.value.trim(),
          phone: phone.value.trim(),
          source: LEAD_SOURCE,
        }),
      })
        .then(function (r) {
          if (!r.ok) return fail();
          track('generate_lead', { lead_type: 'callback' });
          cb.innerHTML = '<p class="cp-callback__done" role="status">Got it. We’ll call you back by the end of the next business day. If it can’t wait, call <a href="tel:+13235668096">323.566.8096</a>.</p>';
        })
        .catch(fail);
    });
  }
})();
