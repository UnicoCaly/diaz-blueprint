/**
 * Static checks on the landing page markup. Run with:  node --test
 *
 * These guard the 2026-09-15 form-first hero and the 2026-09-25 direct hero without
 * a browser: the hero order and what is NOT in it any more, the accessible wiring the
 * move must not break, where the displaced copy landed, the "about two minutes" claim
 * staying gone, the address labels, the JSON-LD staying valid, the Spanish holdback,
 * and the outward-voice rules on the page text.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const INDEX = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const NOT_FOUND = readFileSync(new URL('../public/404.html', import.meta.url), 'utf8');
const CSS = readFileSync(new URL('../public/styles.css', import.meta.url), 'utf8');
const APP = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');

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

// The copy column above the fold: <div class="lc-hero-copy"> up to the block that
// starts the breakdown. Everything in between is what a visitor sees first.
function heroCopyHtml() {
  const hero = heroHtml();
  const start = hero.indexOf('<div class="lc-hero-copy">');
  const end = hero.indexOf('<div class="lc-hero-below">');
  assert.ok(start >= 0 && end > start, 'hero keeps a copy column followed by the breakdown block');
  return hero.slice(start, end);
}

test('the hero is eight elements: question, answer, label, input, button, promise, trust, Spanish', () => {
  const copy = heroCopyHtml();
  const order = [
    ['H1', '<h1 class="lc-h1">'],
    ['sub', 'class="dbp-hero__sub"'],
    ['label', '<label for="address-input">'],
    ['input', 'id="address-input"'],
    ['button', 'id="check-btn"'],
    ['microcopy', 'id="form-microcopy"'],
    ['trust line', 'class="lc-hero-trust"'],
    ['Spanish line', 'class="dbp-hero__espanol"'],
  ];
  let last = -1;
  for (const [label, needle] of order) {
    const at = copy.indexOf(needle);
    assert.ok(at >= 0, `hero must contain the ${label}`);
    assert.equal(copy.indexOf(needle, at + 1), -1, `hero must contain exactly one ${label}`);
    assert.ok(at > last, `${label} is out of order in the hero`);
    last = at;
  }
  // Carlos, 2026-09-25: "too busy and dense... straight to the point." Nothing may
  // be added back between the Spanish line and the end of the copy column.
  const tail = copy.slice(copy.indexOf('</p>', copy.indexOf('class="dbp-hero__espanol"')) + 4);
  assert.equal(tail.replace(/<\/div>/g, '').trim(), '', `hero copy column has extra content: ${tail.trim().slice(0, 80)}`);
});

test('the H1 is the homeowner question, and the stacked product-name title is gone', () => {
  assert.match(INDEX, /<h1 class="lc-h1">Can I build a casita back there\?<\/h1>/);
  assert.equal((stripComments(INDEX).match(/<h1\b/g) || []).length, 1, 'exactly one H1');
  // "casita" is the word the family uses, and it has to be in the first seven words.
  const words = 'Can I build a casita back there?'.split(' ');
  assert.ok(words.slice(0, 7).includes('casita'));
});

test('the retired stacked-title treatment leaves nothing behind in the markup or the CSS', () => {
  for (const [name, text] of [['index.html', INDEX], ['styles.css', CSS]]) {
    assert.ok(!text.includes('lc-h1-stack'), `${name} still references .lc-h1-stack`);
    assert.ok(!text.includes('lc-hero--compact'), `${name} still references .lc-hero--compact`);
  }
  assert.match(CSS, /\.dbp-hero h1\.lc-h1 \{/, 'the question headline is styled');
});

test('what left the hero landed below it, once, and nothing was lost', () => {
  const hero = heroHtml();
  const below = hero.slice(hero.indexOf('<div class="lc-hero-below">'));
  const lede = pageText(below.match(/<p class="dbp-hero__lede">[\s\S]*?<\/p>/)[0]);

  // The pain beat Carlos asked for, one scroll down, where it has room.
  assert.match(lede, /Somebody sketches a casita, somebody prices it, and the money starts moving/);
  // The four things the hero gave up all land here.
  assert.match(lede, /Los Angeles or Orange County/, 'the coverage area');
  assert.match(lede, /The Lot Check/, 'the tool name');
  assert.match(lede, /an ADU — the legal name for a casita —/, 'the casita/ADU gloss');
  assert.match(lede, /most answers come back in a few seconds/, 'the approved hedged time wording');
  // And the honest no survives the move.
  assert.match(lede, /If it isn't, it says that too\./);

  // One lede on the page, and one call line in the hero — .lc-hero-call is also
  // the class on the bottom CTA's own call line, which this change does not touch.
  assert.equal((stripComments(INDEX).match(/class="dbp-hero__lede"/g) || []).length, 1);
  assert.equal((hero.match(/class="lc-hero-call"/g) || []).length, 1);
  assert.match(below, /Prefer to start with a person\? Call <a href="tel:\+13235668096">/);
});

test('the goal chips left the hero for the head of "The reasons rarely change"', () => {
  const html = stripComments(INDEX);
  assert.equal((html.match(/class="lc-goalrow"/g) || []).length, 1, 'exactly one goal row in the markup');
  const heroEnd = html.indexOf('</section>', html.indexOf('<section class="dbp-hero"'));
  assert.ok(html.indexOf('class="lc-goalrow"') > heroEnd, 'the goal row is out of the hero section');
  const reasons = html.indexOf('<h2>The reasons rarely change</h2>');
  const cards = html.indexOf('<div class="dbp-grid lc-grid-4">');
  const chips = html.indexOf('class="lc-goalrow"');
  assert.ok(reasons < chips && chips < cards, 'the chips head the four reason cards');
  // A hero-first checker never scrolls this far, so the result card clones the row.
  assert.match(APP, /cardEl\.querySelector\('\.lc-result-goal'\)/);
  assert.match(APP, /document\.querySelector\('\.dbp-section \.lc-goalrow'\)/);
  assert.match(APP, /goalSlot\.appendChild\(clone\)/);
  assert.match(APP, /wireGoalChips\(goalSlot\)/);
});

test('the header carries the tool name now that the H1 does not', () => {
  assert.match(INDEX, /<span class="dbp-header__product">Lot Check<\/span>/);
  assert.match(CSS, /\.dbp-header__product \{/);
  // It must survive the phone header collapse — that is the traffic it is for.
  const mobile = CSS.slice(CSS.indexOf('@media (max-width: 760px)'), CSS.indexOf('@media (min-width: 761px)'));
  assert.ok(!/\.dbp-header__product[^{]*\{[^}]*display:\s*none/.test(mobile), 'the header product label stays on phones');
});

test('the share titles carry the new H1 plus the geography the H1 gave up', () => {
  const expected = 'Can I build a casita back there? — Free ADU Lot Check, LA & Orange County';
  assert.equal(metaContent(INDEX, 'property', 'og:title'), expected);
  assert.equal(metaContent(INDEX, 'name', 'twitter:title'), expected);
  // <title> and the meta description already carried both terms and are unchanged.
  assert.match(INDEX, /<title>Free ADU Lot Check — Los Angeles &amp; Orange County \| Diaz Blueprint<\/title>/);
  assert.match(metaContent(INDEX, 'name', 'description'), /Los Angeles & Orange County/);
});

test('hero input stays described by the microcopy, which exists once', () => {
  assert.match(INDEX, /id="address-input"[\s\S]*?aria-describedby="form-microcopy"/);
  assert.equal((INDEX.match(/id="form-microcopy"/g) || []).length, 1);
  // The strongest line on the page stays at the button.
  const micro = pageText(INDEX.match(/<p class="lc-microcopy" id="form-microcopy">[\s\S]*?<\/p>/)[0]).trim();
  assert.equal(micro, "Free. No name, no email — just the address. We don't sell your information.");
  const copy = heroCopyHtml();
  assert.ok(copy.indexOf('id="check-btn"') < copy.indexOf('id="form-microcopy"'), 'the promise sits under the button');
});

test('both address inputs are labeled "Your address (street and city)"', () => {
  for (const id of ['address-input', 'address-input-bottom']) {
    const m = INDEX.match(new RegExp(`<label for="${id}">([^<]*)</label>`));
    assert.ok(m, `label for #${id} must exist`);
    assert.equal(m[1], 'Your address (street and city)');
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

test('the hero still signals Spanish, and it is the reviewed sentence plus a phone number', () => {
  // The phone number is a tel: link inside the sentence, so close the gap pageText
  // leaves where the tag was before comparing.
  const line = pageText(INDEX.match(/<p class="dbp-hero__espanol"[^>]*>[\s\S]*?<\/p>/)[0])
    .replace(/\s+([.,])/g, '$1')
    .trim();
  // Word for word the string Carlos's reviewers approved on the branch, with only
  // the phone number appended — a number needs no translation review, and with
  // /es/ held this line is the whole Spanish path.
  assert.equal(line, 'Si su lote no funciona, se lo decimos. La respuesta es gratis. Hablamos Español. 323.566.8096.');
  assert.match(INDEX, /<p class="dbp-hero__espanol" lang="es">/, 'the line is marked as Spanish');
  assert.match(INDEX, /class="dbp-hero__espanol"[^>]*>[\s\S]*?<a href="tel:\+13235668096">/, 'the number is callable');
});

test('"architect-educated" stays exactly where it was — Margarita, never the firm', () => {
  // Carlos, 2026-09-25: the wording stays. It was never hero copy and does not
  // become hero copy; the firm draws plans and is never called architectural.
  assert.equal((INDEX.match(/architect-educated/g) || []).length, 3, 'trust block, FAQ, and the FAQ JSON-LD twin');
  const hero = heroHtml();
  assert.ok(!hero.includes('architect'), 'no credential beside the CTA');
  for (const m of INDEX.matchAll(/architect-educated/g)) {
    const around = INDEX.slice(Math.max(0, m.index - 220), m.index);
    assert.match(around, /Margarita/, 'architect-educated always describes Margarita');
  }
});
