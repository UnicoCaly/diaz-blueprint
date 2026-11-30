/**
 * Static checks on the landing page markup. Run with:  node --test
 *
 * These guard the 2026-09-15 form-first hero, restored on 2026-09-25 after Carlos
 * picked it over the question-led one, without a browser: the hero order, the
 * accessible wiring the order must not break, the "about two minutes" claim staying
 * gone, the address labels, the JSON-LD staying valid, the bilingual head, the
 * header chrome the restore keeps (with "Hablamos Español" as the link to /es/),
 * and the outward-voice rules on the page text. The Spanish page has its own file,
 * test/es.test.js, which also holds the two pages to each other.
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

// The copy column: <div class="lc-hero-copy"> up to the blueprint sheet beside it.
// Everything the visitor reads in the hero lives in here, in one block again.
function heroCopyHtml() {
  const hero = heroHtml();
  const start = hero.indexOf('<div class="lc-hero-copy">');
  const end = hero.indexOf('<div class="lc-hero-plan"');
  assert.ok(start >= 0 && end > start, 'hero keeps a copy column beside the blueprint sheet');
  return hero.slice(start, end);
}

test('hero is form-first: H1, sub, form, microcopy, trust line, Spanish line, lede, goal chips', () => {
  // Restored 2026-09-25: Carlos picked this order over the question-led hero, and
  // wants to iterate from it. Everything the visitor reads is one column again —
  // there is no .lc-hero-below block between the copy and the blueprint sheet.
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
  assert.ok(!hero.includes('lc-hero-below'), 'the split copy column is gone');
});

test('the H1 keeps its wording and three-word stack (variant A)', () => {
  assert.match(INDEX, /<h1 class="lc-h1-stack"><span>ADU<\/span> <span>Lot<\/span> <span>Check<\/span><\/h1>/);
  assert.equal((stripComments(INDEX).match(/<h1\b/g) || []).length, 1, 'exactly one H1');
  assert.match(CSS, /\.dbp-hero h1\.lc-h1-stack \{/, 'the stacked title is styled');
  assert.ok(!/\.dbp-hero h1\.lc-h1 \{/.test(CSS), 'the question headline rule retired with the question');
  assert.ok(!INDEX.includes('class="lc-h1"'), 'and nothing in the markup still asks for it');
});

test('variant B compact title is opt-in: styled in CSS, not applied in the markup', () => {
  assert.match(CSS, /\.lc-hero--compact h1\.lc-h1-stack\s*\{/, 'CSS must define the compact title');
  assert.ok(!/class="[^"]*\blc-hero--compact\b/.test(stripComments(INDEX)), 'compact class must not be applied by default');
});

test('the lede and the call line are back in the hero, whole and once each', () => {
  // The 2026-09-25 hero split this into two paragraphs below the form; the hero
  // Carlos picked carries it as one, inside the copy column.
  const copy = heroCopyHtml();
  const paras = [...copy.matchAll(/<p class="dbp-hero__lede">[\s\S]*?<\/p>/g)].map((m) => pageText(m[0]));
  assert.equal(paras.length, 1, 'one lede in the hero');
  const lede = paras[0];
  assert.match(lede, /^\s*Before the plans, before the permits, before a dollar is spent/);
  assert.match(lede, /Los Angeles or Orange County/, 'the coverage area');
  assert.match(lede, /an ADU \(a casita\)/, 'the casita\u2009/\u2009ADU gloss');
  assert.match(lede, /If your lot doesn't work, we'll tell you that too\./, 'the honest no');
  // Nothing was left behind below the form.
  assert.ok(!INDEX.includes('Somebody sketches a casita'), 'the split-hero pain beat is gone');
  assert.ok(!INDEX.includes('Here\'s how it usually goes'), 'and so is its opener');
  // One on the whole page, and it is this one.
  assert.equal((stripComments(INDEX).match(/class="dbp-hero__lede"/g) || []).length, 1);
  assert.equal((copy.match(/class="lc-hero-call"/g) || []).length, 1);
  assert.match(copy, /Prefer to start with a person\? Call us: <a href="tel:\+13235668096">/);
});

test('the goal chips are back in the hero, and the result-card clone retired with them', () => {
  const html = stripComments(INDEX);
  assert.equal((html.match(/class="lc-goalrow"/g) || []).length, 1, 'exactly one goal row in the markup');
  const heroEnd = html.indexOf('</section>', html.indexOf('<section class="dbp-hero"'));
  assert.ok(html.indexOf('class="lc-goalrow"') < heroEnd, 'the goal row is inside the hero section');
  assert.equal((html.match(/class="lc-chipbtn"[^>]*data-goal=/g) || []).length, 5, 'five goal chips');
  assert.match(html, /<h2>The reasons rarely change<\/h2>\s*<p class="dbp-section__lede">/,
    'the section that borrowed the row hands it straight back to its lede');
  // Every chip is reachable from the one row again, so nothing is cloned onto the
  // result card and no stale selector is left looking for a row that moved.
  assert.match(APP, /document\.querySelectorAll\('\.lc-goalrow \.lc-chipbtn'\)/);
  for (const stale of ['lc-result-goal', 'goalSource', 'wireGoalChips', 'syncGoalChips']) {
    assert.ok(!APP.includes(stale), `app.js still references ${stale}`);
  }
  assert.ok(!CSS.includes('lc-result-goal'), 'styles.css still styles the retired slot');
});

test('the header keeps the tool name as chrome, and it survives the phone collapse', () => {
  // It arrived when the tool name left the H1 and stays now that the H1 has it
  // back: it is the name match for traffic that lands mid-page or scrolls past
  // the hero, and the measured phone/tablet header geometry is tuned around it.
  assert.match(INDEX, /<span class="dbp-header__product">Lot Check<\/span>/);
  assert.match(CSS, /\.dbp-header__product \{/);
  // It must survive the phone header collapse — that is the traffic it is for.
  const mobile = CSS.slice(CSS.indexOf('@media (max-width: 760px)'), CSS.indexOf('@media (min-width: 761px)'));
  assert.ok(!/\.dbp-header__product[^{]*\{[^}]*display:\s*none/.test(mobile), 'the header product label stays on phones');
});

test('the share titles are the ones that shipped with this hero', () => {
  assert.equal(metaContent(INDEX, 'property', 'og:title'),
    'Lot Check — the casita projects that fail usually fail at the lot');
  assert.equal(metaContent(INDEX, 'name', 'twitter:title'),
    'Lot Check — is a casita likely on your lot?');
  assert.ok(!INDEX.includes('Can I build a casita back there?'), 'no question-hero copy left in the head');
  // <title> and the meta description carry both search terms; the description is
  // the one that went with this hero, hedged and inside Google's ~155 characters.
  assert.match(INDEX, /<title>Free ADU Lot Check — Los Angeles &amp; Orange County \| Diaz Blueprint<\/title>/);
  const desc = metaContent(INDEX, 'name', 'description');
  assert.equal(desc, 'Free ADU feasibility check for Los Angeles & Orange County. See what your lot likely allows — size, type, cost. Most answers in seconds. Hablamos Español.');
  assert.ok(desc.length <= 160, `meta description is ${desc.length} characters`);
});

test('hero input stays described by the microcopy, which exists once', () => {
  assert.match(INDEX, /id="address-input"[\s\S]*?aria-describedby="form-microcopy"/);
  assert.equal((INDEX.match(/id="form-microcopy"/g) || []).length, 1);
  // The strongest line on the page stays at the button.
  const micro = pageText(INDEX.match(/<p class="lc-microcopy" id="form-microcopy">[\s\S]*?<\/p>/)[0]).trim();
  assert.equal(micro, "Free. Just the address — no name, no email needed to see your result. We don't sell your information.");
  const copy = heroCopyHtml();
  assert.ok(copy.indexOf('id="check-btn"') < copy.indexOf('id="form-microcopy"'), 'the promise sits under the button');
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
  // 9, not 8: the live Google Business Profile showed 5.0 across 9 reviews on 2026-11-30.
  assert.equal(trust, 'Family drafting firm since 1991 · 5.0 stars on Google, 9 reviews');
  // Both halves stay unbreakable, so neither fact splits across a phone line, and the
  // separator lives inside the second span: with it outside, every phone wrap left a
  // hanging "·" at the end of line one. Rendered text is identical either way.
  assert.match(INDEX, /<span class="lc-nowrap">· 5\.0 stars on Google, 9 reviews<\/span>/);
  assert.ok(!/since 1991<\/span> · <span/.test(INDEX), 'no separator stranded between the spans');
  const heroCount = trust.match(/(\d+) reviews/)[1];
  const sectionCount = INDEX.match(/<strong>5\.0 stars on Google, (\d+) reviews\.<\/strong>/);
  assert.ok(sectionCount, 'trust section keeps its review bullet');
  assert.equal(heroCount, sectionCount[1], 'hero and trust section must state the same review count');
  // The pre-ship reminder that used to sit above this line is closed, and what closed
  // it is written down: the date, and the figures the profile showed that day.
  assert.ok(!/CONFIRM BEFORE SHIPPING/.test(INDEX), 'the open pre-ship check is resolved, not left dangling');
  assert.match(
    INDEX,
    /Google review figures, resolved 2026-11-30: the live Google Business Profile showed\s+5\.0 across 9 reviews/,
    'a dated note records what the count was checked against'
  );
  // Still copy, never markup: the count is not fed to search engines as a rating.
  assert.ok(!/aggregateRating|reviewCount|ratingValue/.test(stripComments(INDEX)), 'no rating markup');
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

test('the Open Graph locale pairing is reciprocal, like the hreflang pairing', () => {
  assert.match(INDEX, /<meta property="og:locale" content="en_US" \/>/);
  assert.match(INDEX, /<meta property="og:locale:alternate" content="es_US" \/>/);
});

test('the English page declares the three hreflang alternates, with itself as x-default', () => {
  // The inverse of what the holdback asserted. /es/ is deployed, so this page says so:
  // en and x-default point here, es points at /es/. test/es.test.js holds /es/ to
  // the identical set.
  const HOME = 'https://lotcheck.diazblueprint.com/';
  const alt = {};
  for (const m of stripComments(INDEX).matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)" \/>/g)) {
    assert.ok(!(m[1] in alt), `hreflang="${m[1]}" is declared once`);
    alt[m[1]] = m[2];
  }
  assert.deepEqual(alt, { en: HOME, es: HOME + 'es/', 'x-default': HOME });
  assert.match(INDEX, /<link rel="canonical" href="https:\/\/lotcheck\.diazblueprint\.com\/" \/>/, 'canonical is still the English URL');
  assert.match(INDEX, /^<!DOCTYPE html>\s*\n<html lang="en">/, 'and the document is still English');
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

test('the hero still signals Spanish, and it is the reviewed sentence, unchanged', () => {
  const line = pageText(INDEX.match(/<p class="dbp-hero__espanol"[^>]*>[\s\S]*?<\/p>/)[0]).trim();
  // Word for word the string Carlos's reviewers approved on the branch. The
  // question-hero appended the phone number to it; the restored hero does not,
  // and no new Spanish prose ships before Margarita reads the string sheet.
  assert.equal(line, 'Si su lote no funciona, se lo decimos. La respuesta es gratis. Hablamos Español.');
  assert.match(INDEX, /<p class="dbp-hero__espanol" lang="es">/, 'the line is marked as Spanish');
  // The number a Spanish-dominant visitor needs is one line down, in the call
  // line, and in the sticky header that follows them the whole page.
  assert.match(heroCopyHtml(), /class="lc-hero-call"[\s\S]*?<a href="tel:\+13235668096">/);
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

test('the hero sub is the hedged one-liner, and it answers the title above it', () => {
  const sub = pageText(INDEX.match(/<p class="dbp-hero__sub">[\s\S]*?<\/p>/)[0]).trim();
  assert.equal(sub, 'See if an ADU is likely buildable on your lot. Most answers come back in a few seconds.');
  assert.match(sub, /likely/, 'the feasibility hedge stays in the sub');
  assert.match(sub, /a few seconds/, 'the approved hedged time wording');
  assert.ok(!MINUTES_CLAIM.test(sub), 'and no minutes claim comes back with it');
  const copy = heroCopyHtml();
  assert.ok(copy.indexOf('<h1') < copy.indexOf('dbp-hero__sub'), 'the sub follows the title');
});

test('the header keeps the persistent Spanish signal, and the phrase is now the link to /es/', () => {
  // "Hablamos Español" is the one Spanish signal that follows the visitor down the
  // page, and the approved phrase. Since 2026-11-30 it is also the page's language
  // control: the same words, in the same slot, as a link to /es/ — not a second
  // control beside it. test/es.test.js holds both pages to the "one control" rule.
  const html = stripComments(INDEX);
  const header = html.slice(html.indexOf('<header'), html.indexOf('</header>'));
  assert.match(
    header,
    /<a class="dbp-header__espanol lc-lang-link" href="\/es\/" lang="es" hreflang="es">Hablamos Español<\/a>/,
    'it is in the sticky header, not the hero, marked as Spanish and as a link to the Spanish page'
  );
  assert.equal((header.match(/Hablamos Español/g) || []).length, 1, 'the phrase appears once in the header');
  assert.ok(!/<span class="dbp-header__espanol"/.test(INDEX), 'the plain span it replaced is gone');
  // It cannot ride the contact row at 320px (measured: 25px of slack, ~80px of
  // phrase), so the phone contact block stacks instead of dropping the phrase.
  const mobile = CSS.slice(CSS.indexOf('@media (max-width: 760px)'), CSS.indexOf('@media (min-width: 761px)'));
  assert.match(mobile, /\.dbp-header__contact \{ flex-direction: column;/, 'the phone contact side stacks');
  assert.ok(
    !/\.dbp-header__espanol[^{]*\{[^}]*display:\s*none/.test(CSS),
    'the Spanish phrase is never hidden at any width'
  );
});

test('the address placeholder fits the narrowest phone field', () => {
  // At 320px the field has 244px of inner width and "e.g. 4321 Tweedy Blvd, South
  // Gate" measured 252px in the page font, so it rendered as "...South Gat" — on
  // the one line that teaches the street-and-city format the fix-it prompt asks
  // for. Without the prefix it measures 221px and clears every phone size.
  const inputs = [...INDEX.matchAll(/<input[^>]*name="address"[^>]*>/gs)];
  assert.equal(inputs.length, 2);
  for (const [tag] of inputs) {
    assert.match(tag, /placeholder="4321 Tweedy Blvd, South Gate"/, `placeholder regressed: ${tag.slice(0, 70)}`);
    assert.ok(!/placeholder="e\.g\./.test(tag), 'the e.g. prefix is what did not fit');
  }
  // The label above the field still frames it as an example.
  assert.match(INDEX, /<label for="address-input">Your property address \(street and city\)<\/label>/);
});

test('feature card 1 has its sequencing sentence back', () => {
  // The question-hero opened with "Somebody sketches a casita, somebody prices
  // it" and the card's line was cut as a duplicate of it. The restored hero does
  // not make that image, so the card is the only place it is made — once.
  const text = pageText(INDEX);
  assert.equal((text.match(/Plenty of projects get sketched, priced, and promised before anyone measures/g) || []).length, 1);
  assert.ok(!/somebody prices it/.test(text), 'the hero paragraph that displaced it is gone');
  // The card keeps its own point, which is the measurement.
  assert.match(text, /The yard you see and the yard you can build in are different shapes\./);
});

test('the tablet band still caps the header that sits over the hero', () => {
  // Restoring "Hablamos Español" widened the contact block by 101px and wrapped the
  // sticky header to two rows (104px -> 159px) from 761px to 839px. The 36px logo
  // and the tighter gaps put it back to one row, measured at 761-900. The headline
  // cap that shared this band went with the question H1 it was measured for.
  const tablet = CSS.slice(CSS.indexOf('@media (min-width: 761px) and (max-width: 900px)'));
  assert.match(tablet.slice(0, 400), /\.dbp-logo--header \{ height: 36px; \}/);
  assert.match(tablet.slice(0, 400), /\.dbp-header__brand \{ gap: 8px; \}/);
  const band = CSS.slice(CSS.indexOf('@media (min-width: 761px) and (max-width: 1080px)'));
  assert.ok(!/h1\.lc-h1 \{/.test(band.slice(0, 700)), 'no cap left for a headline that is gone');
});
