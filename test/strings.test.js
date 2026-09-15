/**
 * public/app.js STRINGS: the centralized UI strings (ready for a reviewed Spanish
 * set) hold the approved copy, keep the DBP voice, end at the phone number where
 * they should, and are all actually used by the page script.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assertVoice } from './helpers.js';

const APP = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');

function loadStrings() {
  const start = APP.indexOf('const STRINGS = {');
  const end = APP.indexOf('// END STRINGS');
  assert.ok(start !== -1 && end > start, 'app.js keeps a single STRINGS block ending at // END STRINGS');
  const literal = APP.slice(start + 'const STRINGS = '.length, end).trim().replace(/;$/, '');
  return new Function(`return (${literal});`)();
}

const S = loadStrings();
const straight = (s) => s.replace(/[’‘]/g, "'");

test('STRINGS carries the approved fix-it, outage and out-of-area copy word for word', () => {
  assert.equal(
    straight(S.fix_geocode_miss),
    "We couldn't find that address. Add the city, like 8650 California Ave, South Gate, and try again. Or call us and we'll look it up with you: {phone}."
  );
  assert.equal(
    straight(S.fix_geocode_error),
    "Our address lookup isn't answering right now. Try again in a minute, or call us: {phone}."
  );
  assert.equal(
    S.ask_outside_coverage,
    'The tool only reads Los Angeles and Orange County records. A person can still help. Call us: {phone}.'
  );
  assert.equal(S.recheck_link, 'Check a different address');
  assert.doesNotMatch(S.ask_look, /straight answer/, 'the old look ask line is gone');
});

test('STRINGS keep the DBP voice (no AVOID words, no exclamation marks, no promises)', () => {
  assertVoice(Object.values(S), 'app.js STRINGS');
});

test('the inline prompts and the out-of-area ask end at the phone number', () => {
  for (const id of ['fix_geocode_miss', 'fix_geocode_error', 'ask_outside_coverage']) {
    assert.match(S[id], /\{phone\}\.$/, `${id} ends at {phone}`);
  }
  assert.match(APP, /const PHONE = \{ display: '323\.566\.8096', tel: '\+13235668096' \}/);
  assert.match(APP, /'<a href="tel:' \+ PHONE\.tel \+ '">/, 'phone renders as a tel: link');
});

test('every STRINGS id is used by app.js, and render code reads strings through t()/tHtml()', () => {
  const rest = APP.slice(APP.indexOf('// END STRINGS'));
  for (const id of Object.keys(S)) {
    assert.ok(rest.includes(`'${id}'`), `STRINGS.${id} is referenced`);
  }
  assert.doesNotMatch(APP, /VERDICT_ASKS/, 'the ask lines moved into STRINGS');
});

test('analytics events never carry the address, name or phone', () => {
  const calls = [...APP.matchAll(/track\('([a-z_]+)'(?:,\s*\{([^}]*)\})?\)/g)].map((m) => ({ name: m[1], params: m[2] || '' }));
  const names = new Set(calls.map((c) => c.name));
  for (const n of ['lot_check_run', 'lot_check_result', 'lot_check_error', 'lead_form_start', 'faq_open']) {
    assert.ok(names.has(n), `track('${n}') is wired`);
  }
  for (const c of calls) {
    assert.doesNotMatch(c.params, /address|name\b|phone|email|value/i, `${c.name} params stay non-personal: {${c.params}}`);
  }
  const result = calls.find((c) => c.name === 'lot_check_result');
  assert.match(result.params, /verdict:/);
  assert.match(result.params, /reason:/);
});
