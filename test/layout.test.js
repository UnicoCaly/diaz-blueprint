/**
 * Layout regressions the 2026-09-15 review caught that 106 passing tests did not.
 *
 * Two of them were geometry, which node --test cannot measure: the mobile sticky
 * header silently grew 68px -> 120px when the language switch was added, and the
 * scroll-margin that clears it stayed tuned for 68px, so every check parked the
 * result card 40px behind the header and sliced the "Check a different address"
 * link in half. The rendered proof lives in the browser pass
 * (scratchpad/lc-sept/scripts/qa-geometry.mjs, run against wrangler with GA
 * blocked). What is testable without a browser is the *mechanism* that keeps them
 * from drifting apart again, and that is what this file pins:
 *
 *   1. scroll-margin-top is measured from the real header at runtime, not guessed.
 *   2. Every programmatic scroll to a header-covered target goes through the
 *      helper that re-measures first.
 *   3. The hard-coded per-breakpoint fallbacks (no-JS) still clear their header.
 *   4. The levers that keep the phone contact row on one line are still in place.
 *   5. The address-form flex-basis stays scoped to the address forms.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const CSS = readFileSync(new URL('../public/styles.css', import.meta.url), 'utf8');
const APP = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');

const block = (start, end) => CSS.slice(CSS.indexOf(start), end ? CSS.indexOf(end) : undefined);
const MOBILE = block('@media (max-width: 760px)', '@media (min-width: 761px)');

test('scroll-margin-top tracks the rendered header instead of a hard-coded guess', () => {
  assert.match(
    CSS,
    /#results, #pro-lane \{ scroll-margin-top: var\(--lc-header-offset, \d+px\); \}/,
    'the base rule must read the measured custom property, with a static fallback'
  );
  assert.match(APP, /--lc-header-offset/, 'app.js sets the offset');
  assert.match(
    APP,
    /getBoundingClientRect\(\)\.height/,
    'the offset comes from the header element, not a constant'
  );
  // Re-measured on load and whenever the viewport changes shape.
  assert.match(APP, /window\.addEventListener\('resize', syncHeaderOffset\)/);
  assert.match(APP, /window\.addEventListener\('orientationchange', syncHeaderOffset\)/);
  // A static header (short landscape phones) needs no offset at all.
  assert.match(APP, /position/, 'the sync checks whether the header is actually stuck');
});

test('every programmatic scroll to a header-covered target re-measures first', () => {
  assert.match(APP, /function scrollToTarget\(el\) \{\s*if \(!el\) return;\s*syncHeaderOffset\(\);/);
  // resultsSection is the only header-covered scroll target, and it must not be
  // scrolled to directly any more — that is how the offset went stale.
  assert.ok(
    !/resultsSection\.scrollIntoView/.test(APP),
    'scroll #results through scrollToTarget() so the offset is fresh'
  );
  const targets = APP.match(/scrollToTarget\(resultsSection\)/g) || [];
  assert.equal(targets.length, 2, 'both the loading panel and the result card use it');
  // The fix-it prompt centers the form instead, but still wants a current offset.
  assert.match(APP, /syncHeaderOffset\(\);\n    form\.scrollIntoView/);
});

test('the no-JS scroll-margin fallbacks still clear their own header', () => {
  // Measured 2026-09-15 with GA blocked (see the measurements table in the build
  // notes). If a header rule below changes, these numbers have to move with it.
  // Re-measured 2026-09-25 after the tool name went into the header: the phone
  // header was 70px (the stacked brand is 2px taller than the 44px phone pill).
  // Re-measured again the same day after "Hablamos Español" came back: the phone
  // contact side stacks the phrase under the number, so the header is 82px at
  // 320, 360, 375 and 390. The 761-900 band measures 91px and the base 104px,
  // both under the 104px base fallback.
  const HEADER_PX = { base: 104, mobile: 82 };
  const read = (css) => {
    const m = css.match(/#results, #pro-lane \{ scroll-margin-top: (?:var\(--lc-header-offset, )?(\d+)px/);
    return m ? Number(m[1]) : null;
  };
  const base = read(CSS);
  const mobile = read(MOBILE);
  assert.ok(base !== null && mobile !== null, 'both breakpoints declare a fallback');
  assert.ok(base >= HEADER_PX.base, `base fallback ${base}px must clear a ${HEADER_PX.base}px header`);
  assert.ok(mobile >= HEADER_PX.mobile, `phone fallback ${mobile}px must clear a ${HEADER_PX.mobile}px header`);
});

test('the phone header keeps the contact row on one line', () => {
  // Adding "Español" beside the phone pushed brand + contact past the 320px a
  // 360px phone has to spend, wrapping the sticky header to two rows and costing
  // 52px of every phone viewport. The levers that keep it to one row today are
  // the 26px logo with the brand stacked under it, and the dropped pro link —
  // not the language switch's two labels: that switch is retired. The language
  // control is the "Hablamos Español" / "English" slot stacked under the number
  // (see the last test in this file, and test/es.test.js).
  assert.match(MOBILE, /\.dbp-logo--header \{ height: 2[0-9]px; \}/, 'the phone logo is a smaller one');
  // The pro link is decorative on phones and its old right margin is gone.
  assert.match(MOBILE, /\.lc-pro-link \{ display: none; \}/);

  // 2026-09-25: the tool name moved into the header when it left the H1. Side by
  // side it re-broke the row (128px logo + 87px label + 141px phone pill = 379px,
  // against the 280px a 320px phone has), so on phones the brand stacks under a
  // smaller logo instead of being dropped. Measured one row, 70px, at 320-390.
  assert.match(MOBILE, /\.dbp-header__brand \{ flex-direction: column;/, 'the phone brand stacks');
  assert.match(MOBILE, /\.dbp-logo--header \{ height: 26px; \}/, 'the stacked phone logo is the smaller one');
  assert.match(MOBILE, /\.dbp-header__product \{ font-size: 10\.5px;/, 'and the label is sized for that row');
  assert.ok(
    !/\.dbp-header__product[^{]*\{[^}]*display:\s*none/.test(MOBILE),
    'the tool name must not be hidden on phones — that is the traffic it is for'
  );
  assert.ok(
    !/\.lc-pro-link \{[^}]*margin-right/.test(CSS),
    'the pro link no longer reserves 14px the contact row cannot spare'
  );
});

test('the address-form flex-basis does not restack the handbook form', () => {
  // `.lc-form .lc-labeled` also matches #handbook-form (class "lc-form
  // lc-form--center"), where 240px flipped the email field and its button from
  // stacked to side-by-side at >=768px — an unreviewed change to an English
  // section this branch never set out to touch.
  assert.match(CSS, /\.lc-form \.lc-labeled \{ flex: 1 1 280px; \}/, 'the shared default stays 280px');
  assert.match(
    CSS,
    /#lotcheck-form \.lc-labeled,\n\.lotcheck-form-bottom \.lc-labeled \{ flex: 1 1 240px; \}/,
    'only the two address forms get the narrower basis'
  );
});

test('the result card recovery link is a 44px tap target', () => {
  // .lc-recheck__link is what someone taps after getting the wrong address back.
  // It measured 31.6px tall while .dbp-phone on the same page is 44px (WCAG 2.5.5).
  const rule = CSS.slice(CSS.indexOf('.lc-recheck__link {'));
  assert.match(rule.slice(0, 260), /min-height: 44px/);
  assert.match(rule.slice(0, 260), /display: inline-flex/, 'padding alone would move the card top');
});

test('the restored Spanish phrase stacks instead of re-wrapping the phone header', () => {
  // Measured 2026-09-25 at 320px: the row has 280px, the stacked brand takes 104px
  // and the phone pill 141px, leaving 25px — and "Hablamos Español" is ~80px even
  // at 10.5px. Side by side it would wrap the header to two rows again, which is
  // the exact regression the September review fixed. Stacking the contact side
  // puts the phrase under the number for 12px, and the header measures 82px.
  assert.match(MOBILE, /\.dbp-header__contact \{ flex-direction: column; align-items: flex-end; gap: 0; \}/);
  assert.match(MOBILE, /\.dbp-header__espanol \{ font-size: 10\.5px;/, 'sized for the stacked row');
  // 761-839 wrapped the desktop header the same way (104px -> 159px) until the
  // tablet band shrank the logo. Measured one row, 91px, at 761-900.
  const TABLET = block('@media (min-width: 761px) and (max-width: 900px)', '@media (min-width: 761px) and (max-width: 1080px)');
  assert.match(TABLET, /\.dbp-logo--header \{ height: 36px; \}/);
  assert.match(TABLET, /\.dbp-header__contact \{ gap: 10px; \}/);
});
