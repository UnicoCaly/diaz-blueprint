/**
 * Static checks on the landing page markup. Run with:  node --test
 *
 * These guard the 2026-09-15 form-first hero and copy changes without a browser:
 * the hero order (form right under the sub), the accessible wiring the move must
 * not break, the "about two minutes" claim staying gone, the address labels, the
 * JSON-LD staying valid, and the outward-voice rules on the page text.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const INDEX = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const NOT_FOUND = readFileSync(new URL('../public/404.html', import.meta.url), 'utf8');
const CSS = readFileSync(new URL('../public/styles.css', import.meta.url), 'utf8');

const stripComments = (html) => html.replace(/<!--[\s\S]*?-->/g, '');
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ');

/** Visible-ish text: no comments, scripts, styles or tags. */
function pageText(html) {
  return decode(
    stripComments(html)
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  ).replace(/\s+/g, ' ');
}

/** The hero section's markup (comments removed). */
function heroHtml() {
  const html = stripComments(INDEX);
  const start = html.indexOf('<section class="dbp-hero"');
  const end = html.indexOf('</section>', start);
  assert.ok(start >= 0 && end > start, 'hero section must exist');
  return html.slice(start, end);
}

function metaContent(html, attr, name) {
  const re = new RegExp(`<meta\\s+${attr}="${name}"\\s+content="([^"]*)"`);
  const m = html.match(re);
  assert.ok(m, `meta ${attr}="${name}" must exist`);
  return decode(m[1]);
}

// A duration claim in minutes ("about two minutes", "2 minutes", "2-minute").
const MINUTES_CLAIM = /\b(?:one|two|three|five|ten|a couple of|\d+)[\s-]*min(?:ute)?s?\b/i;

test('hero is form-first: H1, sub, form, microcopy, trust line, Spanish line, lede, goal chips', () => {
  const hero = heroHtml();
  const order = [
    ['H1', '<h1 class="lc-h1-stack"'],
    ['sub', 'class="dbp-hero__sub"'],
    ['form', '<form id="lotcheck-form"'],
    ['microcopy', 'id="form-microcopy"'],
    ['trust line', 'class="lc-hero-trust"'],
    ['Spanish line', 'class="dbp-hero__espanol"'],
    ['lede', 'class="dbp-hero__lede"'],
    ['goal chips', 'class="lc-goalrow"'],
  ];
  let last = -1;
  for (const [label, needle] of order) {
    const at = hero.indexOf(needle);
    assert.ok(at >= 0, `hero must contain the ${label}`);
    assert.equal(hero.indexOf(needle, at + 1), -1, `hero must contain exactly one ${label}`);
    assert.ok(at > last, `${label} is out of order in the hero`);
    last = at;
  }
});

test('the H1 keeps its wording and three-word stack (variant A)', () => {
  assert.match(INDEX, /<h1 class="lc-h1-stack"><span>ADU<\/span> <span>Lot<\/span> <span>Check<\/span><\/h1>/);
  assert.equal((stripComments(INDEX).match(/<h1\b/g) || []).length, 1, 'exactly one H1');
});

test('variant B compact title is opt-in: styled in CSS, not applied in the markup', () => {
  assert.match(CSS, /\.lc-hero--compact h1\.lc-h1-stack\s*\{/, 'CSS must define the compact title');
  assert.ok(!/class="[^"]*\blc-hero--compact\b/.test(stripComments(INDEX)), 'compact class must not be applied by default');
});

test('hero input stays described by the microcopy, which exists once', () => {
  assert.match(INDEX, /id="address-input"[\s\S]*?aria-describedby="form-microcopy"/);
  assert.equal((INDEX.match(/id="form-microcopy"/g) || []).length, 1);
  assert.match(heroHtml(), /no name, no email needed to see your result/);
});

test('both address inputs are labeled "Your property address (street and city)"', () => {
  for (const id of ['address-input', 'address-input-bottom']) {
    const m = INDEX.match(new RegExp(`<label for="${id}">([^<]*)</label>`));
    assert.ok(m, `label for #${id} must exist`);
    assert.equal(m[1], 'Your property address (street and city)');
    assert.match(INDEX, new RegExp(`<input[\\s\\S]*?id="${id}"`), `#${id} must exist`);
  }
});

test('trust line is plain fact and its review count matches the trust section', () => {
  const hero = heroHtml();
  const trust = pageText(hero.match(/<p class="lc-hero-trust">[\s\S]*?<\/p>/)[0]).trim();
  assert.equal(trust, 'Family drafting firm since 1991 · 5.0 stars on Google, 8 reviews');
  const heroCount = trust.match(/(\d+) reviews/)[1];
  const sectionCount = INDEX.match(/<strong>5\.0 stars on Google, (\d+) reviews\.<\/strong>/);
  assert.ok(sectionCount, 'trust section keeps its review bullet');
  assert.equal(heroCount, sectionCount[1], 'hero and trust section must state the same review count');
  assert.match(INDEX, /CONFIRM BEFORE SHIPPING: the Google review count/, 'keep the confirm-before-shipping note');
});

test('no "about two minutes" style time claims remain on index or 404', () => {
  for (const [name, html] of [['index.html', INDEX], ['404.html', NOT_FOUND]]) {
    const m = html.match(MINUTES_CLAIM);
    assert.equal(m, null, `${name} still makes a minutes claim: "${m && m[0]}"`);
  }
});

test('speed wording stays hedged (never an unhedged "in seconds" promise)', () => {
  const texts = [
    pageText(INDEX),
    metaContent(INDEX, 'name', 'description'),
    metaContent(INDEX, 'property', 'og:description'),
    metaContent(INDEX, 'name', 'twitter:description'),
    pageText(NOT_FOUND),
  ].join(' \n ');
  for (const m of texts.matchAll(/[^.]*\bseconds\b[^.]*\./gi)) {
    assert.match(m[0], /\b(most|usually)\b/i, `unhedged speed claim: "${m[0].trim()}"`);
  }
});

test('meta description leaves room for the Spanish line in the snippet', () => {
  // Google truncates around 155-160, and "Hablamos Español." is last in the
  // sentence order — at exactly 160 it was the first thing cut, and it is the
  // one positioning claim in a description that is otherwise a feature list.
  const d = metaContent(INDEX, 'name', 'description');
  assert.ok(d.length <= 155, `meta description is ${d.length} chars`);
  assert.ok(/Hablamos Español[.]$/.test(d), 'the bilingual signal is the line that must survive');
});

test('both address inputs cap at the 100 characters the geocoder accepts', () => {
  // The Census API answers anything longer with a 400 that reads back as a plain
  // miss, so the page told the visitor to add the city — advice that makes an
  // already-too-long address worse.
  const inputs = [...INDEX.matchAll(/<input[^>]*name="address"[^>]*>/gs)];
  assert.equal(inputs.length, 2, 'hero form and bottom CTA');
  for (const [tag] of inputs) {
    assert.match(tag, /maxlength="100"/, `address input has no maxlength: ${tag.slice(0, 60)}`);
  }
});

test('the Open Graph locale pairing has no alternate while /es/ is held', () => {
  assert.match(INDEX, /<meta property="og:locale" content="en_US" \/>/);
  assert.ok(!INDEX.includes('og:locale:alternate'), 'no alternate locale while /es/ is held');
});

test('JSON-LD blocks still parse and keep the business and FAQ entities', () => {
  const blocks = [...INDEX.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  assert.equal(blocks.length, 2);
  const types = JSON.stringify(blocks);
  assert.match(types, /"ProfessionalService"/);
  assert.match(types, /"FAQPage"/);
  assert.ok(!MINUTES_CLAIM.test(types), 'JSON-LD must not carry a minutes claim');
});

test('heading levels never skip (h1 then h2, h3 under an h2)', () => {
  const levels = [...stripComments(INDEX).matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
  assert.equal(levels[0], 1, 'first heading is the H1');
  for (let i = 1; i < levels.length; i++) {
    assert.ok(levels[i] <= levels[i - 1] + 1, `heading jumps from h${levels[i - 1]} to h${levels[i]}`);
  }
});

test('skip link and in-page anchors still resolve', () => {
  assert.match(INDEX, /<a class="skip-link" href="#main">/);
  for (const [, id] of INDEX.matchAll(/href="#([\w-]+)"/g)) {
    assert.match(INDEX, new RegExp(`id="${id}"`), `anchor #${id} has no target`);
  }
});

test('page copy passes the outward voice rules', () => {
  const AVOID = [
    'industry-leading', 'best-in-class', 'cutting-edge', 'solutions', 'leverage', 'synergy',
    'luxury', 'premium', 'exclusive', 'act now', "don't miss out", 'limited time', 'seamless',
    'elevated', 'eco-conscious', 'architectural', 'licensed',
  ];
  for (const [name, html] of [['index.html', INDEX], ['404.html', NOT_FOUND]]) {
    const text = pageText(html).toLowerCase();
    for (const w of AVOID) assert.ok(!text.includes(w), `${name} uses AVOID word "${w}"`);
    assert.ok(!text.includes('!'), `${name}: no exclamation marks in page text`);
    assert.ok(text.includes('323.566.8096'), `${name}: carries the phone number`);
  }
});
