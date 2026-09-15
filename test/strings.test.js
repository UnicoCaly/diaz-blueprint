/**
 * public/app.js STRINGS: the parallel English/Spanish UI tables hold the approved
 * copy, keep the DBP voice in both registers, end at the phone number where they
 * should, stay parallel (same ids), and are all actually used by the page script.
 * Also guards the bilingual plumbing: LANG from <html lang>, lang on the
 * /api/check body, lang on the lead payload, "[ES]" on the Spanish subject line,
 * and a lang parameter on every GA event.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assertVoice, assertVoiceEs } from './helpers.js';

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

/** Every leaf string in a table (values may be strings, arrays or flat objects). */
function flatten(table) {
  const out = [];
  const walk = (v) => {
    if (typeof v === 'string') out.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(table);
  return out;
}

test('STRINGS is keyed by language, English first, with Spanish beside it', () => {
  assert.deepEqual(Object.keys(S), ['en', 'es'], 'exactly two language tables, English first');
});

test('the two language tables are parallel — same ids, same shapes', () => {
  const en = Object.keys(S.en).sort();
  const es = Object.keys(S.es).sort();
  assert.deepEqual(es, en, 'every English id has a Spanish one and vice versa');
  for (const id of en) {
    const a = S.en[id];
    const b = S.es[id];
    assert.equal(Array.isArray(a), Array.isArray(b), `${id}: same shape in both languages`);
    if (Array.isArray(a)) assert.equal(a.length, b.length, `${id}: same number of entries`);
    else if (a && typeof a === 'object') assert.deepEqual(Object.keys(b).sort(), Object.keys(a).sort(), `${id}: same sub-keys`);
    else assert.notEqual(a, b, `${id}: the Spanish string is actually translated`);
  }
});

test('STRINGS.en carries the approved fix-it, outage and out-of-area copy word for word', () => {
  assert.equal(
    straight(S.en.fix_geocode_miss),
    "We couldn't find that address. Add the city, like 8650 California Ave, South Gate, and try again. Or call us and we'll look it up with you: {phone}."
  );
  assert.equal(
    straight(S.en.fix_geocode_error),
    "Our address lookup isn't answering right now. Try again in a minute, or call us: {phone}."
  );
  assert.equal(
    S.en.ask_outside_coverage,
    'The tool only reads Los Angeles and Orange County records. A person can still help. Call us: {phone}.'
  );
  assert.equal(S.en.recheck_link, 'Check a different address');
  assert.doesNotMatch(S.en.ask_look, /straight answer/, 'the old look ask line is gone');
});

test('STRINGS.es carries the reviewed Spanish fix-it, outage and out-of-area copy', () => {
  assert.equal(
    S.es.fix_geocode_miss,
    'No encontramos esa dirección. Agregue la ciudad, como 8650 California Ave, South Gate, y pruebe otra vez. O llámenos y la buscamos con usted: {phone}.'
  );
  assert.equal(
    S.es.ask_outside_coverage,
    'La herramienta solo lee los registros de los condados de Los Angeles y Orange. Una persona todavía le puede ayudar. Llámenos: {phone}.'
  );
  assert.equal(S.es.recheck_link, 'Revisar otra dirección');
  assert.equal(S.es.verdict_yes, 'Probablemente se puede construir');
  assert.equal(S.es.verdict_conditions, 'Probablemente se puede — con condiciones');
  assert.equal(S.es.verdict_look, 'Necesita una revisión más de cerca');
});

test('Spanish verdict labels stay hedged, and the asks keep the honest framing', () => {
  for (const id of ['verdict_yes', 'verdict_conditions']) {
    assert.match(S.es[id], /probable/i, `${id} must hedge`);
  }
  assert.match(S.es.ask_yes, /probable/i, 'the "yes" ask stays hedged in Spanish');
  assert.match(S.es.lead_thanks, /respuesta honesta es no/, 'the Spanish thank-you keeps the honest no');
});

test('STRINGS keep the DBP voice in both languages', () => {
  assertVoice(flatten(S.en), 'app.js STRINGS.en');
  assertVoiceEs(flatten(S.es), 'app.js STRINGS.es');
  // The English AVOID list applies to the Spanish table too (loanwords).
  assertVoice(flatten(S.es).map((s) => s.replace(/arquitect\w*/gi, '')), 'app.js STRINGS.es (English AVOID list)');
});

test('the inline prompts and the out-of-area ask end at the phone number, both languages', () => {
  for (const lang of ['en', 'es']) {
    for (const id of ['fix_geocode_miss', 'fix_geocode_error', 'ask_outside_coverage']) {
      assert.match(S[lang][id], /\{phone\}\.$/, `${lang}.${id} ends at {phone}`);
    }
  }
  assert.match(APP, /const PHONE = \{ display: '323\.566\.8096', tel: '\+13235668096' \}/);
  assert.match(APP, /'<a href="tel:' \+ PHONE\.tel \+ '">/, 'phone renders as a tel: link');
});

test('every STRINGS id is used by app.js, and render code reads strings through t()/tHtml()', () => {
  const rest = APP.slice(APP.indexOf('// END STRINGS'));
  for (const id of Object.keys(S.en)) {
    assert.ok(rest.includes(`'${id}'`), `STRINGS.${id} is referenced`);
  }
  assert.doesNotMatch(APP, /VERDICT_ASKS/, 'the ask lines moved into STRINGS');
  // No stray English left hard-coded in the render path (comments excluded).
  const render = APP.slice(APP.indexOf('function render(data)'), APP.indexOf('function wireResultCard'))
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/(^|\n)\s*\/\/[^\n]*/g, '$1');
  for (const leak of ['Your next step', 'What likely fits', 'Worth knowing', 'Ready now', 'Phone number']) {
    assert.ok(!render.includes(leak), `render() must not hard-code "${leak}"`);
  }
});

test('the page language comes from <html lang> and nothing redirects on it', () => {
  assert.match(APP, /document\.documentElement\.getAttribute\('lang'\)/, 'LANG is read from <html lang>');
  assert.match(APP, /indexOf\('es'\) === 0 \? 'es' : 'en'/, 'anything that is not Spanish is English');
  assert.doesNotMatch(APP, /navigator\.language/, 'never switch language by browser setting');
  assert.doesNotMatch(APP, /location\.replace\(['"]\/es/, 'never auto-redirect to /es/');
});

test('the check request, the lead payload and the lead subject all carry the language', () => {
  assert.match(APP, /JSON\.stringify\(\{ address: address, lang: LANG \}\)/, '/api/check receives lang');
  assert.match(APP, /Object\.assign\(\{ _subject: leadSubject\(payload\.kind\), lang: LANG \}/, 'the Formspree payload carries lang');
  assert.match(APP, /LANG === 'es' \? '\[ES\] ' \+ base : base/, 'Spanish leads get an [ES] subject prefix');
});

test('analytics: every event carries lang, and none carries the address, name or phone', () => {
  assert.match(
    APP,
    /window\.gtag\('event', name, Object\.assign\(\{ lang: LANG \}, params \|\| \{\}\)\)/,
    'track() adds lang to every GA4 event'
  );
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
