/**
 * The Spanish holdback (2026-09-25). Carlos asked for the English half to merge now
 * and for /es/ to wait until Margarita has read the Spanish string sheet, which audit
 * decision B2 requires. These guard the two halves of that: nothing on the English
 * page can reach a page that is not deployed, and none of the plumbing the Spanish
 * page runs on was ripped out — so restoring /es/ is a revert of one commit, and this
 * whole file goes with it.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const INDEX = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const CSS = readFileSync(new URL('../public/styles.css', import.meta.url), 'utf8');
const APP = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
const SITEMAP = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');

test('Spanish is held back cleanly: no link on this page can reach /es/', () => {
  // Carlos, 2026-09-25: merge the English half now, hold /es/ for Margarita's review.
  // Every declaration that promises a Spanish page has to go with it, or the deploy
  // ships a 404 in the header and an hreflang pointing at nothing.
  assert.match(INDEX, /<meta property="og:locale" content="en_US" \/>/);
  assert.ok(!INDEX.includes('og:locale:alternate'), 'no alternate locale while /es/ is held');
  assert.ok(!INDEX.includes('rel="alternate" hreflang'), 'no hreflang alternates while /es/ is held');
  assert.ok(!INDEX.includes('lc-lang-link'), 'the header Español / ES link is gone');
  assert.ok(!/href="\/es\/"/.test(INDEX), 'nothing on the page links to /es/');
  assert.match(INDEX, /<link rel="canonical" href="https:\/\/lotcheck\.diazblueprint\.com\/" \/>/);
  assert.ok(!SITEMAP.includes('/es/'), 'the sitemap does not list a page that is not deployed');
  assert.ok(!existsSync(new URL('../public/es/index.html', import.meta.url)), '/es/ is not in this build');

  // DELIBERATE EXCEPTION, recorded so the next reader does not file it as an
  // oversight: the WebSite JSON-LD keeps "inLanguage": ["en", "es"]. It predates
  // the Spanish page (it is on main), and it is true of THIS page, which carries
  // Spanish in the header, the hero line, the trust block and the FAQ. It promises
  // a bilingual site, not a second URL, so unlike hreflang and og:locale:alternate
  // it does not point at anything that 404s.
  assert.match(INDEX, /"inLanguage": \[\s*"en",\s*"es"\s*\]/);
  assert.match(INDEX, /<span class="dbp-header__espanol" lang="es">/, 'and the page does speak Spanish');
});

test('the i18n plumbing is untouched, so restoring /es/ is a revert', () => {
  assert.match(APP, /const STRINGS = \{/);
  assert.match(APP, /\bes: \{/, 'STRINGS.es is still in the bundle');
  assert.match(APP, /document\.documentElement\.getAttribute\('lang'\)/);
  assert.match(APP, /JSON\.stringify\(\{ address: address, lang: LANG \}\)/);
  assert.match(CSS, /\.lc-lang-link \{/, 'the language-switch CSS waits for the page to come back');
  // These two came out of test/layout.test.js, where they read as levers keeping the
  // phone contact row on one line. The element they style is off the page, so they
  // guard shelved CSS now — which is this file's whole job. Both come back with the
  // switch when the holdback is reverted.
  const MOBILE = CSS.slice(CSS.indexOf('@media (max-width: 760px)'), CSS.indexOf('@media (min-width: 761px)'));
  assert.match(MOBILE, /\.lc-lang-link__long \{ display: none; \}/, 'the long label rule waits too');
  assert.match(MOBILE, /\.lc-lang-link__short \{ display: inline; \}/, 'and so does the short code');
});
