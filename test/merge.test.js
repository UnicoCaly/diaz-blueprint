/**
 * Integration checks for lc-sept-updates (lc-hero-copy + lc-bad-address). Run with:  node --test
 *
 * The form-first hero moved the address form and relabeled both inputs; the
 * bad-address pass inserts its inline fix-it prompt after the input of whichever
 * form was used and composes aria-describedby with the ids already there. These
 * tests make sure the two changes still fit together without a browser.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const INDEX = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8')
  .replace(/<!--[\s\S]*?-->/g, '');
const APP = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
const CSS = readFileSync(new URL('../public/styles.css', import.meta.url), 'utf8');

/** The <form ...>...</form> markup whose opening tag matches `openRe`. */
function formHtml(openRe) {
  const m = INDEX.match(openRe);
  assert.ok(m, `form ${openRe} must exist`);
  const end = INDEX.indexOf('</form>', m.index);
  assert.ok(end > m.index);
  return INDEX.slice(m.index, end);
}

const HERO_FORM = formHtml(/<form id="lotcheck-form"[^>]*>/);
const BOTTOM_FORM = formHtml(/<form [^>]*class="[^"]*\blotcheck-form-bottom\b[^"]*"[^>]*>/);

function addressInput(form) {
  const m = form.match(/<input\b[^>]*\bname="address"[^>]*>/);
  assert.ok(m, 'form keeps an input named address (app.js formInput looks it up by name)');
  const tag = m[0];
  const attr = (name) => {
    const a = tag.match(new RegExp(`\\b${name}="([^"]*)"`));
    return a ? a[1] : null;
  };
  return { tag, id: attr('id'), describedby: attr('aria-describedby') };
}

test('app.js wires exactly the two address forms the page has', () => {
  assert.match(APP, /wireForm\(document\.getElementById\('lotcheck-form'\)\)/);
  assert.match(APP, /querySelectorAll\('\.lotcheck-form-bottom'\)\.forEach\(wireForm\)/);
  assert.equal((INDEX.match(/id="lotcheck-form"/g) || []).length, 1);
  assert.equal((INDEX.match(/\blotcheck-form-bottom\b/g) || []).length, 1);
});

test('both address inputs sit in the .lc-labeled wrapper the inline prompt anchors after', () => {
  for (const form of [HERO_FORM, BOTTOM_FORM]) {
    assert.match(form, /class="lc-form\b/, 'form keeps .lc-form so .lc-form > .lc-form-msg takes its own row');
    const labeled = form.match(/<div class="lc-labeled">([\s\S]*?)<\/div>/);
    assert.ok(labeled, 'input is wrapped in .lc-labeled');
    assert.match(labeled[1], /\bname="address"/);
    assert.match(labeled[1], /<label for="[^"]+">Your property address \(street and city\)<\/label>/);
    // The button comes after the wrapper, so the prompt lands between field and button.
    assert.ok(form.indexOf('</div>') < form.indexOf('<button'), 'button follows the labeled input');
  }
  assert.match(APP, /input\.closest\('\.lc-labeled'\)/);
});

test('hero input keeps a single base describedby id that resolves; prompt ids are unique per form', () => {
  const hero = addressInput(HERO_FORM);
  const bottom = addressInput(BOTTOM_FORM);
  assert.equal(hero.id, 'address-input');
  assert.equal(bottom.id, 'address-input-bottom');
  assert.equal(hero.describedby, 'form-microcopy');
  assert.equal((INDEX.match(/id="form-microcopy"/g) || []).length, 1);
  assert.equal(bottom.describedby, null, 'bottom input has no base describedby to restore');
  // Prompt id is derived from the input id, so the two forms never collide,
  // and neither derived id is already taken on the page.
  assert.match(APP, /msg\.id = \(input\.id \|\| 'address-input'\) \+ '-msg'/);
  for (const id of ['address-input-msg', 'address-input-bottom-msg']) {
    assert.ok(!INDEX.includes(`id="${id}"`), `${id} is free`);
  }
});

test('describedby is composed space-separated with the existing ids and restored on clear', () => {
  // Compose: prompt id first, then whatever was there (form-microcopy on the hero).
  assert.match(APP, /setAttribute\('data-describedby-base', base\)/);
  assert.match(APP, /setAttribute\('aria-describedby', \(msg\.id \+ ' ' \+ base\)\.trim\(\)\)/);
  // Clear: find the input by token match (~=), not an exact attribute match.
  assert.match(APP, /\[aria-describedby~="' \+ msg\.id \+ '"\]/);
  assert.match(APP, /getAttribute\('data-describedby-base'\)/);
  assert.match(APP, /removeAttribute\('aria-invalid'\)/);

  // Mirror the composition to show the token list is what a screen reader expects.
  const compose = (msgId, base) => (msgId + ' ' + (base || '')).trim();
  assert.equal(compose('address-input-msg', 'form-microcopy'), 'address-input-msg form-microcopy');
  assert.equal(compose('address-input-bottom-msg', null), 'address-input-bottom-msg');
});

test('the recheck link still targets the hero input after the hero reorder', () => {
  assert.match(APP, /href="#address-input"/);
  assert.match(INDEX, /id="address-input"/);
  assert.match(APP, /getElementById\('address-input'\)/);
});

test('the miss prompt example follows the new street-and-city label', () => {
  const m = APP.match(/fix_geocode_miss:\s*'([^']*(?:\\'[^']*)*)'/) || APP.match(/fix_geocode_miss:\s*"([^"]*)"/);
  assert.ok(m, 'STRINGS.fix_geocode_miss exists');
  assert.match(m[1], /Add the city, like \d+ [A-Za-z ]+, [A-Z][a-z]+/);
});

test('styles.css keeps both the hero block and the bad-address block after the merge', () => {
  assert.equal((CSS.match(/^\.lc-hero-trust\s*\{/gm) || []).length, 1);
  assert.equal((CSS.match(/^\.lc-form > \.lc-form-msg\s*\{/gm) || []).length, 1);
  assert.equal((CSS.match(/^\.lc-recheck\s*\{/gm) || []).length, 1);
  assert.match(CSS, /\.lc-hero--compact\s*\{/, 'variant B stays available, unapplied');
  assert.ok(!/^(<<<<<<<|=======|>>>>>>>)/m.test(CSS), 'no conflict markers');
  assert.ok(!/^(<<<<<<<|>>>>>>>)/m.test(APP) && !/^(<<<<<<<|>>>>>>>)/m.test(INDEX), 'no conflict markers');
});
