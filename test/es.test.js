/**
 * The Spanish Lot Check (public/es/index.html) — audit decision B2, approved by
 * Carlos 2026-09-15. Static checks, no browser.
 *
 * What these guard: the /es/ page is a real Spanish page (lang, canonical,
 * hreflang both ways, Spanish meta/OG/JSON-LD), English stays the default and
 * nothing redirects by browser language, the business entity is NOT duplicated,
 * each page's header carries exactly one language control (the phrase "Hablamos
 * Español" on /, "English" on /es/ — decision of 2026-11-30) at every width,
 * the hero keeps the form-first order, the Spanish copy passes the DBP voice and
 * honesty rules, sizes are in "pies cuadrados", and the sitemap lists both URLs
 * with xhtml alternates.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assertVoiceEs, AVOID_WORDS } from './helpers.js';

const ES = readFileSync(new URL('../public/es/index.html', import.meta.url), 'utf8');
const EN = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const CSS = readFileSync(new URL('../public/styles.css', import.meta.url), 'utf8');
const SITEMAP = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');

const HOME = 'https://lotcheck.diazblueprint.com/';
const ES_URL = 'https://lotcheck.diazblueprint.com/es/';

const stripComments = (html) => html.replace(/<!--[\s\S]*?-->/g, '');
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&hellip;/g, '…');

function pageText(html) {
  return decode(
    stripComments(html)
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  ).replace(/\s+/g, ' ');
}

function metaContent(html, attr, name) {
  const m = html.match(new RegExp(`<meta\\s+${attr}="${name}"\\s+content="([^"]*)"`));
  assert.ok(m, `meta ${attr}="${name}" must exist`);
  return decode(m[1]);
}

/** The sticky header's markup, comments removed. */
function headerHtml(html) {
  const h = stripComments(html);
  const start = h.indexOf('<header class="dbp-header">');
  const end = h.indexOf('</header>', start);
  assert.ok(start >= 0 && end > start, 'the page has a header');
  return h.slice(start, end);
}

function alternates(html) {
  const out = {};
  for (const m of html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)) out[m[1]] = m[2];
  return out;
}

const MINUTES_CLAIM = /\b(?:un|una|dos|tres|cinco|diez|\d+)\s*minutos?\b/i;

test('/es/ is a Spanish document with its own canonical', () => {
  assert.match(ES, /^<!DOCTYPE html>\s*\n<html lang="es">/);
  assert.match(ES, new RegExp(`<link rel="canonical" href="${ES_URL}" />`));
  assert.equal((ES.match(/<link rel="canonical"/g) || []).length, 1);
});

test('hreflang pairs both pages, with English as x-default', () => {
  for (const [name, html] of [['/', EN], ['/es/', ES]]) {
    const alt = alternates(html);
    assert.equal(alt.en, HOME, `${name}: hreflang=en points at the English page`);
    assert.equal(alt.es, ES_URL, `${name}: hreflang=es points at /es/`);
    assert.equal(alt['x-default'], HOME, `${name}: x-default is English`);
    assert.equal(Object.keys(alt).length, 3, `${name}: exactly three alternates`);
    assert.equal(
      (stripComments(html).match(/<link rel="alternate" hreflang="/g) || []).length,
      3,
      `${name}: no alternate is declared twice`
    );
  }
  // The same set on both pages, and each page's own language points at its own canonical.
  assert.deepEqual(alternates(ES), alternates(EN), 'both pages declare the identical set');
  assert.match(EN, new RegExp(`<link rel="canonical" href="${alternates(EN).en}" />`), '/ is its own hreflang=en');
  assert.match(ES, new RegExp(`<link rel="canonical" href="${alternates(ES).es}" />`), '/es/ is its own hreflang=es');
});

test('og:locale and og:locale:alternate mirror each other across the two pages', () => {
  assert.equal(metaContent(EN, 'property', 'og:locale'), 'en_US');
  assert.equal(metaContent(EN, 'property', 'og:locale:alternate'), 'es_US');
  assert.equal(metaContent(ES, 'property', 'og:locale'), 'es_US');
  assert.equal(metaContent(ES, 'property', 'og:locale:alternate'), 'en_US');
  for (const [name, html] of [['/', EN], ['/es/', ES]]) {
    assert.equal((html.match(/property="og:locale"/g) || []).length, 1, `${name}: one og:locale`);
    assert.equal((html.match(/property="og:locale:alternate"/g) || []).length, 1, `${name}: one og:locale:alternate`);
  }
});

test('nothing redirects by browser language — the visitor chooses', () => {
  for (const [name, html] of [['/', EN], ['/es/', ES]]) {
    const scripts = (html.match(/<script>[\s\S]*?<\/script>/g) || []).join(' ');
    assert.doesNotMatch(scripts, /navigator\.language/, `${name}: no browser-language sniffing`);
    assert.doesNotMatch(scripts, /location\.replace/, `${name}: no auto-redirect`);
    assert.doesNotMatch(html, /http-equiv="refresh"/i, `${name}: no meta refresh`);
  }
});

test('the header has ONE language control per page: the phrase on /, "English" on /es/', () => {
  // Decision of 2026-11-30. On / the approved phrase "Hablamos Español" is itself the
  // link to /es/; on /es/ the same slot holds "English", the link back. The earlier
  // Español / ES switch is not restored beside it — one control, not two.
  const en = headerHtml(EN);
  const es = headerHtml(ES);
  assert.match(en, /<a class="dbp-header__espanol lc-lang-link" href="\/es\/" lang="es" hreflang="es">Hablamos Español<\/a>/);
  assert.match(es, /<a class="dbp-header__espanol lc-lang-link" href="\/" lang="en" hreflang="en">English<\/a>/);

  for (const [name, header] of [['/', en], ['/es/', es]]) {
    assert.equal((header.match(/dbp-header__espanol/g) || []).length, 1, `${name}: one element in the language slot`);
    assert.equal((header.match(/\bhreflang="/g) || []).length, 1, `${name}: one language link in the header`);
    assert.equal((header.match(/lc-lang-link/g) || []).length, 1, `${name}: no second language control`);
    assert.ok(!/lc-lang-link__(?:long|short)/.test(header), `${name}: the Español / ES switch stays retired`);
    // The same slot on both pages: the last thing in the contact block, right after
    // the number it sits under on phones.
    assert.match(
      header,
      /<a class="dbp-phone" href="tel:\+13235668096">323\.566\.8096<\/a>\s*<a class="dbp-header__espanol lc-lang-link"[^>]*>[^<]+<\/a>\s*<\/div>/,
      `${name}: the control follows the phone number and closes the contact block`
    );
  }
  // A page that is already in Spanish does not announce it in its own header.
  assert.ok(!es.includes('Hablamos Español'), 'the /es/ header slot is the link back, not the phrase');
  // And nothing else on either page is a second way to switch language.
  assert.equal((stripComments(EN).match(/href="\/es\/"/g) || []).length, 1, 'one link to /es/ on the English page');
  assert.equal((stripComments(ES).match(/href="\/"/g) || []).length, 1, 'one link back to / on the Spanish page');
});

test('the language control is visible at every width and takes no room of its own', () => {
  // Visible at every width: neither the slot nor the control is ever display:none.
  assert.ok(!/\.dbp-header__espanol[^{]*\{[^}]*display:\s*none/.test(CSS), 'the slot is never hidden');
  assert.ok(!/\.lc-lang-link[^{]*\{[^}]*display:\s*none/.test(CSS), 'the control is never hidden');
  assert.ok(!CSS.includes('lc-lang-link__'), 'the two-label switch CSS retired with the switch');

  // The slot's rules size and place it (ds.css, plus the phone stack), so an <a> there
  // lays out exactly as the <span> did and the header heights test/layout.test.js
  // pins stay true. The control rule may style, but must not take space.
  const rule = CSS.match(/\n\.lc-lang-link \{([^}]*)\}/);
  assert.ok(rule, 'styles.css keeps a .lc-lang-link rule');
  for (const prop of ['font-size', 'font-weight', 'min-height', 'height', 'display', 'padding', 'margin']) {
    assert.ok(!new RegExp(`(?:^|[\\s;])${prop}\\s*:`).test(rule[1]), `.lc-lang-link must not set ${prop}`);
  }
  assert.match(rule[1], /text-decoration: underline/, 'underlined, so it reads as a control and not a slogan');

  // The tap area is an absolutely positioned pseudo-element: bigger target, no layout.
  assert.match(CSS, /\n\.lc-lang-link::after \{ content: ""; position: absolute; top: -12px; right: -6px; bottom: -12px; left: -6px; \}/);
  const mobile = CSS.slice(CSS.indexOf('@media (max-width: 760px)'), CSS.indexOf('@media (min-width: 761px)'));
  assert.match(mobile, /\.dbp-header__contact \{ flex-direction: column;/, 'phones stack it under the number');
  assert.match(mobile, /\.dbp-header__espanol \{ font-size: 10\.5px;/, 'at the size the 82px header was measured with');
  // On phones it sits directly under the phone pill, so the tap area may grow down
  // and sideways but never up over the number.
  assert.match(mobile, /\.lc-lang-link::after \{ top: 0; right: -8px; bottom: -12px; left: -16px; \}/);
});

test('/es/ carries the header product label, exactly as / does', () => {
  for (const [name, html] of [['/', EN], ['/es/', ES]]) {
    const header = headerHtml(html);
    assert.equal((header.match(/<span class="dbp-header__product">Lot Check<\/span>/g) || []).length, 1, `${name}: the tool name is header chrome`);
    // In the brand block, after the founding year, on both pages.
    assert.match(
      header,
      /<span class="dbp-header__est">[^<]+<\/span>\s*<span class="dbp-header__product">Lot Check<\/span>\s*<\/div>/,
      `${name}: the label closes the brand block`
    );
  }
  assert.match(headerHtml(ES), /<span class="dbp-header__est">Desde 1991<\/span>/);
});

test('/es/ loads the shared assets by absolute path', () => {
  for (const href of ['/ds.css', '/styles.css', '/app.js', '/favicon.ico', '/assets/dbp-logo-white.png']) {
    assert.ok(ES.includes(`"${href}"`), `/es/ must reference ${href} absolutely`);
  }
  // No relative asset path could resolve inside /es/.
  for (const m of ES.matchAll(/(?:src|href)="(?!https?:|tel:|mailto:|#|\/)([^"]+)"/g)) {
    assert.fail(`relative asset path on /es/: ${m[1]}`);
  }
});

test('/es/ keeps the form-first hero order', () => {
  const html = stripComments(ES);
  const hero = html.slice(html.indexOf('<section class="dbp-hero"'), html.indexOf('</section>', html.indexOf('<section class="dbp-hero"')));
  const order = [
    ['H1', '<h1 class="lc-h1-stack"'],
    ['sub', 'class="dbp-hero__sub"'],
    ['form', '<form id="lotcheck-form"'],
    ['microcopy', 'id="form-microcopy"'],
    ['trust line', 'class="lc-hero-trust"'],
    ['honest line', 'class="dbp-hero__espanol"'],
    ['lede', 'class="dbp-hero__lede"'],
    ['goal chips', 'class="lc-goalrow"'],
  ];
  let last = -1;
  for (const [label, needle] of order) {
    const at = hero.indexOf(needle);
    assert.ok(at >= 0, `/es/ hero must contain the ${label}`);
    assert.ok(at > last, `${label} is out of order in the /es/ hero`);
    last = at;
  }
  assert.match(ES, /id="address-input"[\s\S]*?aria-describedby="form-microcopy"/);
});

test('/es/ address labels and button use the approved Spanish', () => {
  for (const id of ['address-input', 'address-input-bottom']) {
    const m = ES.match(new RegExp(`<label for="${id}">([^<]*)</label>`));
    assert.ok(m, `label for #${id} must exist`);
    assert.equal(m[1], 'Dirección de su propiedad (calle y ciudad)');
  }
  assert.equal((ES.match(/Revisar mi lote — gratis/g) || []).length, 2, 'both submit buttons');
});

test('/es/ meta, OG and Twitter are Spanish and point at /es/', () => {
  assert.match(ES, /<title>Lot Check: revisión gratis de su terreno para una ADU \| Diaz Blueprint<\/title>/);
  const d = metaContent(ES, 'name', 'description');
  assert.ok(d.length <= 160, `meta description is ${d.length} chars`);
  assert.match(d, /Revisión gratis/);
  assert.equal(metaContent(ES, 'property', 'og:url'), ES_URL);
  assert.equal(metaContent(ES, 'property', 'og:locale'), 'es_US');
  assert.equal(metaContent(ES, 'property', 'og:locale:alternate'), 'en_US');
  for (const [attr, name] of [['property', 'og:description'], ['name', 'twitter:description'], ['name', 'twitter:title']]) {
    assert.match(metaContent(ES, attr, name), /[áéíóúñ¿]/, `${name} must be Spanish`);
  }
});

test('/es/ JSON-LD parses, is inLanguage es, and does not create a second business', () => {
  const blocks = [...ES.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  assert.equal(blocks.length, 2);
  const [graph, faq] = blocks;

  const business = graph['@graph'].find((n) => n['@type'] === 'ProfessionalService');
  assert.equal(business['@id'], 'https://www.diazblueprint.com/#business', 'the SAME business node id as English');
  assert.ok(!business.description, 'no competing description under the shared @id');
  assert.ok(!business.slogan, 'no competing slogan under the shared @id');

  const page = graph['@graph'].find((n) => n['@type'] === 'WebPage');
  assert.equal(page['@id'], ES_URL + '#webpage');
  assert.equal(page.inLanguage, 'es');
  assert.equal(page.isPartOf['@id'], HOME + '#website');
  assert.equal(page.publisher['@id'], business['@id']);

  assert.equal(faq['@type'], 'FAQPage');
  assert.equal(faq.inLanguage, 'es');
  assert.equal(faq['@id'], ES_URL + '#faq');
  assert.equal(faq.mainEntity.length, 7);
  for (const q of faq.mainEntity) {
    assert.match(q.name, /^¿/, `Spanish FAQ question opens with ¿: ${q.name}`);
    assert.ok(!q.acceptedAnswer.text.includes('!'), 'no exclamation marks in the FAQ answers');
  }
  // The business identity is stated once on this page, not twice.
  assert.equal((JSON.stringify(blocks).match(/"ProfessionalService"/g) || []).length, 1);
});

test('/es/ makes no minutes claim and keeps every "segundos" claim hedged', () => {
  const texts = [
    pageText(ES),
    metaContent(ES, 'name', 'description'),
    metaContent(ES, 'property', 'og:description'),
    metaContent(ES, 'name', 'twitter:description'),
  ].join(' \n ');
  const m = texts.match(MINUTES_CLAIM);
  assert.equal(m, null, `/es/ still makes a minutes claim: "${m && m[0]}"`);
  for (const s of texts.matchAll(/[^.]*\bsegundos\b[^.]*\./gi)) {
    assert.match(s[0], /casi siempre|casi todas|la mayoría/i, `unhedged Spanish speed claim: "${s[0].trim()}"`);
  }
});

test('/es/ copy passes the Spanish voice and honesty rules', () => {
  const text = pageText(ES);
  assertVoiceEs([text], '/es/ page copy');
  // The English AVOID list applies as loanwords too. "arquitecto" is allowed (the
  // page answers "¿Necesito un arquitecto?"), "arquitectónico" is not — that is
  // covered by AVOID_WORDS_ES inside assertVoiceEs.
  const lower = text.toLowerCase().replace(/arquitect\w*/g, '');
  for (const w of AVOID_WORDS) {
    assert.ok(!lower.includes(w), `/es/ uses AVOID word "${w}"`);
  }
  assert.ok(text.includes('323.566.8096'), '/es/ carries the phone number');
  assert.match(text, /probable/i, 'feasibility stays hedged on the page');
  assert.ok(!/\bsq ft\b/i.test(text), '/es/ says "pies cuadrados", never "sq ft"');
  assert.match(text, /pies cuadrados/);
  assert.match(text, /Desde 1991\. Para tu familia\./, 'the Spanish anchor tagline stays as it is');
});

test('/es/ names the product and explains JADU once, in Spanish', () => {
  const text = pageText(ES);
  assert.match(text, /Lot Check/, 'the product name stays "Lot Check"');
  assert.match(text, /revisión gratis de su terreno/i, 'with a Spanish descriptor');
  assert.match(text, /JADU \(una unidad junior dentro de su casa\)/, 'JADU is explained once, on first use');
  assert.match(text, /una casita/, '"casita" stays the warm synonym for ADU');
});

test('/es/ heading levels never skip, and its anchors resolve', () => {
  const levels = [...stripComments(ES).matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
  assert.equal(levels[0], 1);
  assert.equal((stripComments(ES).match(/<h1\b/g) || []).length, 1, 'exactly one H1');
  for (let i = 1; i < levels.length; i++) {
    assert.ok(levels[i] <= levels[i - 1] + 1, `heading jumps from h${levels[i - 1]} to h${levels[i]}`);
  }
  for (const [, id] of ES.matchAll(/href="#([\w-]+)"/g)) {
    assert.match(ES, new RegExp(`id="${id}"`), `anchor #${id} has no target on /es/`);
  }
});

test('the sitemap lists both URLs with xhtml alternates', () => {
  assert.match(SITEMAP, /xmlns:xhtml="http:\/\/www\.w3\.org\/1999\/xhtml"/);
  for (const loc of [HOME, ES_URL]) {
    assert.ok(SITEMAP.includes(`<loc>${loc}</loc>`), `sitemap lists ${loc}`);
  }
  for (const hreflang of ['en', 'es', 'x-default']) {
    assert.equal(
      (SITEMAP.match(new RegExp(`hreflang="${hreflang}"`, 'g')) || []).length,
      2,
      `both <url> entries declare hreflang="${hreflang}"`
    );
  }
  // Two entries, each carrying the same three alternates the pages declare in their
  // own <head>, and each dated the day /es/ shipped.
  // The city pages (/adu-plans/…) are English only and carry no alternates; they have
  // their own checks in test/cities.test.js, so they are left out of this count.
  const urls = [...SITEMAP.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]).filter((u) => u.includes('xhtml:link'));
  assert.equal(urls.length, 2, 'exactly the two bilingual pages');
  for (const entry of urls) {
    const alt = {};
    for (const m of entry.matchAll(/<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)" \/>/g)) alt[m[1]] = m[2];
    assert.deepEqual(alt, alternates(EN), 'the sitemap alternates match the hreflang set in the pages');
    assert.match(entry, /<lastmod>2026-11-30<\/lastmod>/, 'lastmod is the /es/ launch date');
  }
});

test('everything app.js looks up in the page is on both pages, the same number of times', () => {
  // One script serves both pages, so a hook that exists on / and not on /es/ is a
  // feature that silently does nothing in Spanish. No test renders either page, so
  // this is the static stand-in: every id, class and attribute app.js queries must
  // be on both pages equally — unless app.js builds that element itself.
  const APP = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
  const code = APP.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|\n)\s*\/\/[^\n]*/g, '$1');
  const en = stripComments(EN);
  const es = stripComments(ES);
  const classCount = (html, cls) =>
    [...html.matchAll(/\sclass="([^"]*)"/g)].filter((m) => m[1].split(/\s+/).includes(cls)).length;
  // Attributes are counted inside tags only — "the legal name for a casita" is prose.
  const attrCount = (html, attr) =>
    [...html.matchAll(/<[a-zA-Z][^>]*>/g)].filter((m) => new RegExp(`\\s${attr}(?:=|\\s|/?>)`).test(m[0])).length;
  const kebab = (s) => s.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());

  const ids = new Set([...code.matchAll(/getElementById\('([^']+)'\)/g)].map((m) => m[1]));
  assert.ok(ids.size >= 15, 'the lookup scan still finds app.js\'s ids');
  for (const id of ids) {
    const a = (en.match(new RegExp(`\\sid="${id}"`, 'g')) || []).length;
    const b = (es.match(new RegExp(`\\sid="${id}"`, 'g')) || []).length;
    if (code.includes(`id="${id}"`)) {
      // Built by app.js on the result card: it must not already be in either page.
      assert.equal(a + b, 0, `#${id} is rendered by app.js and must not pre-exist in the markup`);
    } else {
      assert.equal(a, 1, `#${id} must exist exactly once on /`);
      assert.equal(b, 1, `#${id} must exist exactly once on /es/`);
    }
  }

  const classes = new Set();
  const attrs = new Set();
  for (const [, sel] of code.matchAll(/(?:querySelectorAll|querySelector|closest|matches)\('([^']+)'\)/g)) {
    for (const [, cls] of sel.matchAll(/\.([\w-]+)/g)) classes.add(cls);
    for (const [, attr] of sel.matchAll(/\[([\w-]+)/g)) attrs.add(attr);
  }
  for (const [, key] of code.matchAll(/\.dataset\.(\w+)/g)) attrs.add('data-' + kebab(key));
  assert.ok(classes.has('lc-goalrow') && attrs.has('data-owner') && attrs.has('data-plan-label'), 'the selector scan still works');

  for (const cls of classes) {
    const a = classCount(en, cls);
    const b = classCount(es, cls);
    assert.equal(b, a, `.${cls}: ${a} on / but ${b} on /es/`);
    const builtByApp = new RegExp(`class(?:Name)?\\s*=\\s*['"][^'"]*\\b${cls}\\b`).test(code);
    if (!builtByApp) assert.ok(a > 0, `.${cls} is queried by app.js but is on neither page`);
  }
  for (const attr of attrs) {
    const a = attrCount(en, attr);
    const b = attrCount(es, attr);
    assert.equal(b, a, `[${attr}]: ${a} on / but ${b} on /es/`);
    if (!code.includes(`${attr}="`)) assert.ok(a > 0, `[${attr}] is read by app.js but is on neither page`);
  }

  // The values app.js sends on as machine keys are identical; only display copy differs.
  const values = (html, attr) => [...html.matchAll(new RegExp(`\\s${attr}="([^"]*)"`, 'g'))].map((m) => m[1]);
  for (const attr of ['data-goal', 'data-owner', 'data-volume']) {
    assert.deepEqual(values(es, attr), values(en, attr), `${attr} keys must not be translated`);
  }
  assert.deepEqual(values(en, 'data-goal'), ['family', 'kids', 'rental', 'office', 'legacy']);
  // Form controls are read by name (leadForm.name, handbookForm.email, proForm.company…).
  const controls = (html) => [...html.matchAll(/<(?:input|select|textarea)\b[^>]*?\sname="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(controls(es), controls(en), 'same form controls, same names, same order');
  assert.deepEqual(controls(en), ['address', 'email', 'name', 'phone', 'company', 'address']);
});

test('/ and /es/ are one page structurally: same sections, same ids, same order', () => {
  const en = stripComments(EN);
  const es = stripComments(ES);
  const shells = (html) => [...html.matchAll(/<section\b([^>]*)>/g)].map((m) => m[1].trim());
  assert.equal(shells(en).length, 12);
  assert.deepEqual(shells(es), shells(en), 'the twelve sections, in the same order, with the same classes and ids');
  const ids = (html) => [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids(es), ids(en), 'every id, in document order');
  // The same links out, the same number of click-to-call links, the same assets.
  const hrefs = (html) => [...html.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)].map((m) => m[1]);
  const notTheSwitch = (h) => h !== '/' && h !== '/es/';
  assert.deepEqual(hrefs(es).filter(notTheSwitch), hrefs(en).filter(notTheSwitch), 'identical links apart from the language control');
  assert.equal(hrefs(en).filter((h) => h === 'tel:+13235668096').length, 8);
  const assets = (html) => [...html.matchAll(/<(?:img|script)\b[^>]*?\ssrc="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(assets(es), assets(en), 'identical images and scripts');
  // The hero trust line is built the same way on both pages: two unbreakable halves,
  // with the separator inside the second so a phone wrap never strands it.
  assert.match(es, /<p class="lc-hero-trust"><span class="lc-nowrap">Oficina de dibujo familiar desde 1991<\/span> <span class="lc-nowrap">· 5\.0 estrellas en Google, \d+ reseñas<\/span><\/p>/);
  assert.match(en, /<p class="lc-hero-trust"><span class="lc-nowrap">Family drafting firm since 1991<\/span> <span class="lc-nowrap">· 5\.0 stars on Google, \d+ reviews<\/span><\/p>/);
  assert.ok(!/<\/span> · <span/.test(es), 'no separator stranded between the spans on /es/');
});

test('the two pages agree on every JSON-LD node they share, and neither one rates the business', () => {
  const graph = (html) => {
    const out = {};
    for (const [, raw] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      const block = JSON.parse(raw);
      for (const node of block['@graph'] || [block]) out[node['@id']] = node;
    }
    return out;
  };
  const en = graph(EN);
  const es = graph(ES);
  const shared = Object.keys(es).filter((id) => id in en).sort();
  assert.deepEqual(shared, ['https://lotcheck.diazblueprint.com/#website', 'https://www.diazblueprint.com/#business']);
  // /es/ may say less about a shared node than / does, but never something different:
  // the same @id with two values is two entities arguing.
  for (const id of shared) {
    for (const [key, value] of Object.entries(es[id])) {
      assert.deepEqual(value, en[id][key], `${id}: "${key}" must say the same thing on both pages`);
    }
  }
  assert.deepEqual(en['https://lotcheck.diazblueprint.com/#website'].inLanguage, ['en', 'es'], 'one site, two languages');
  for (const [name, html] of [['/', EN], ['/es/', ES]]) {
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
    assert.equal((ld.match(/"@id": "https:\/\/www\.diazblueprint\.com\/#business"\s*,/g) || []).length, 1, `${name}: the business is defined once`);
    for (const type of ['ProfessionalService', 'LocalBusiness', 'Organization']) {
      const n = (ld.match(new RegExp(`"@type": "${type}"`, 'g')) || []).length;
      assert.equal(n, type === 'ProfessionalService' ? 1 : 0, `${name}: exactly one business node, no second one under another type`);
    }
    assert.ok(!/aggregateRating|"review"|ratingValue|reviewCount/.test(ld), `${name}: no rating markup (self-serving review policy)`);
  }
});

test('the Google review count is one number in all four places, and the pre-ship check is closed', () => {
  // Hero trust line and trust section, on each page. The live Google Business Profile
  // showed 5.0 across 9 reviews on 2026-11-30; the pages said 8 until then.
  const counts = [
    ...[...stripComments(EN).matchAll(/5\.0 stars on Google, (\d+) reviews/g)].map((m) => m[1]),
    ...[...stripComments(ES).matchAll(/5\.0 estrellas en Google, (\d+) reseñas/g)].map((m) => m[1]),
  ];
  assert.deepEqual(counts, ['9', '9', '9', '9'], 'two mentions per page, all the same number');
  // No other review count hides anywhere in either page's copy.
  for (const [name, html] of [['/', EN], ['/es/', ES]]) {
    const stray = pageText(html).match(/\b\d+\s+(?:Google\s+)?(?:reviews|reseñas)\b/gi) || [];
    assert.deepEqual([...new Set(stray.map((s) => s.match(/\d+/)[0]))], ['9'], `${name}: every review count in the copy is 9`);
    assert.ok(!/CONFIRM BEFORE SHIPPING|CONFIRMAR ANTES DE PUBLICAR/.test(html), `${name}: the open pre-ship check is resolved`);
    assert.match(
      html,
      /Google review figures, resolved 2026-11-30: the live Google Business Profile showed\s+5\.0 across 9 reviews/,
      `${name}: a dated note records what the count was checked against`
    );
  }
});

test('translated Google reviews are marked as translations, and the claim about them is true', () => {
  // The English page tags the one genuinely-Spanish review with lang="es". On /es/
  // the other two are translations, and presenting them as the reviewer's own
  // words is the one honesty problem a Spanish reader would catch. The English
  // "one word in common" also only works across two languages — in Spanish
  // "honesto" and "honradez" are different words.
  for (const quote of ['Profesional, a tiempo y honesto', 'Lleve su proyecto hasta la meta']) {
    const i = ES.indexOf(quote);
    assert.ok(i > -1, `missing quote: ${quote}`);
    const around = ES.slice(i, i + 400);
    assert.match(around, /traducida del inglés/, `${quote}: not marked as a translation`);
  }
  assert.ok(
    !/una palabra en común/.test(ES),
    'the cross-language "one word in common" claim cannot be made inside one language'
  );
  // The genuinely-Spanish review keeps its lang tag.
  assert.match(ES, /<span lang="es">"Seriedad y honradez profesional\."<\/span>/);
});

test('/es/ JSON-LD defines every node it points at', () => {
  const blocks = [...ES.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const ids = new Set();
  const collect = (node) => {
    if (Array.isArray(node)) return node.forEach(collect);
    if (!node || typeof node !== 'object') return;
    if (node['@type'] && node['@id']) ids.add(node['@id']);
    Object.values(node).forEach(collect);
  };
  blocks.forEach(collect);
  const refs = [...JSON.stringify(blocks).matchAll(/"(?:isPartOf|about|publisher)":\s*\{\s*"@id":\s*"([^"]+)"/g)].map((m) => m[1]);
  assert.ok(refs.length > 0);
  for (const ref of refs) {
    assert.ok(ids.has(ref), `/es/ points at ${ref} but nothing on the page defines it`);
  }
});

test('/es/ placeholders show the full street-and-city example', () => {
  // At 1366 and 1440 the longer Spanish button squeezes the hero field to 267px,
  // and "ej. 4321 Tweedy Blvd, South Gate" rendered as "…South Gat" — cutting
  // precisely the city, which is the thing the "(calle y ciudad)" label teaches.
  const inputs = [...ES.matchAll(/<input[^>]*name="address"[^>]*>/gs)];
  assert.equal(inputs.length, 2);
  for (const [tag] of inputs) {
    assert.match(tag, /placeholder="4321 Tweedy Blvd, South Gate"/, 'no "ej." prefix, full example intact');
    assert.match(tag, /maxlength="100"/);
  }
});

test('the Spanish page keeps the reviewed wording out of the machine-translation tells', () => {
  const text = ES.replace(/<!--[\s\S]*?-->/g, '');
  const banned = [
    ['en claro', 'calque of "plainly" — use "sin rodeos" / "en palabras sencillas"'],
    ['trabajable', 'calque of "workable"'],
    ['Por 35 años', 'calque of "For 35 years" — use en / durante / desde hace'],
    ['renta pareja', '"pareja" reads as couple/partner'],
    ['Hechos para pasar', '"hechos" parses first as the noun'],
    ['no le vamos a decir que sí', 'unrecoverable; the page says "no vamos a fingir"'],
    ['toda la transacción', '"transacción" is cold and financial here'],
    ['ronda por ronda', 'the collocation is "ronda tras ronda"'],
  ];
  for (const [phrase, why] of banned) {
    assert.ok(!text.includes(phrase), `/es/ still contains "${phrase}" — ${why}`);
  }
});
