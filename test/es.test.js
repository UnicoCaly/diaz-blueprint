/**
 * The Spanish Lot Check (public/es/index.html) — audit decision B2, approved by
 * Carlos 2026-09-15. Static checks, no browser.
 *
 * What these guard: the /es/ page is a real Spanish page (lang, canonical,
 * hreflang both ways, Spanish meta/OG/JSON-LD), English stays the default and
 * nothing redirects by browser language, the business entity is NOT duplicated,
 * both pages carry a language switch that survives the mobile header collapse,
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

test('both pages carry the language switch, and it survives the mobile header collapse', () => {
  assert.match(EN, /<a class="lc-lang-link" href="\/es\/" lang="es" hreflang="es"><span class="lc-lang-link__long">Español<\/span><span class="lc-lang-link__short">ES<\/span><\/a>/);
  assert.match(ES, /<a class="lc-lang-link" href="\/" lang="en" hreflang="en"><span class="lc-lang-link__long">English<\/span><span class="lc-lang-link__short">EN<\/span><\/a>/);

  // The decorative "Hablamos Español" span is gone from both headers: the switch
  // carries the bilingual signal now, and it is the version you can click.
  assert.ok(!/dbp-header__espanol/.test(EN), 'no decorative Spanish span left in the English header');
  assert.ok(!/dbp-header__espanol/.test(ES), 'no decorative Spanish span left in the Spanish header');

  // The 760px block hides the decorative header bits. The switch must not be one of
  // them: it is the only way a Spanish-dominant visitor on a phone finds /es/.
  const mobile = CSS.slice(CSS.indexOf('@media (max-width: 760px)'), CSS.indexOf('@media (min-width: 761px)'));
  assert.ok(
    !/\.lc-lang-link\s*\{[^}]*display:\s*none/.test(mobile),
    'the language switch itself must stay visible on phones'
  );
  // Phones swap the long label for the short code — exactly one is ever visible, and
  // display:none keeps the other out of the accessibility tree, so the accessible
  // name always equals the visible text (WCAG 2.5.3 Label in Name).
  assert.match(mobile, /\.lc-lang-link__long \{ display: none; \}/, 'phones hide the long label');
  assert.match(mobile, /\.lc-lang-link__short \{ display: inline; \}/, 'phones show the short label');
  assert.match(CSS, /\.lc-lang-link__short \{ display: none; \}/, 'the short label is hidden by default');
  assert.match(CSS, /\.lc-lang-link \{[\s\S]*?min-height: 44px;/, 'the switch keeps a 44px tap target');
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
