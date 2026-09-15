/**
 * Unit tests for the ADU rules engine. Run with:  node --test
 *
 * These guard two things: (1) the feasibility logic is right for each lot type,
 * and (2) the HONESTY + VOICE guardrails hold on every output the engine can
 * produce — no definitive verdicts, no guarantees, no banned/AVOID words.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, lookResult, ADU_RULES, ENGINE_REASONS, LANGS, normalizeLang } from '../shared/rules.js';
import { AVOID_WORDS_ES, OVERPROMISE_PHRASES_ES } from './helpers.js';

const VALID_VERDICTS = new Set(['yes', 'conditions', 'look']);

// Outward AVOID list (CLAUDE.md) — these words must never appear in client copy.
const AVOID_WORDS = [
  'industry-leading', 'best-in-class', 'cutting-edge', 'solutions', 'leverage',
  'synergy', 'luxury', 'premium', 'exclusive', 'act now', "don't miss out",
  'limited time',
];

// Honesty guardrail: the FIRM must never promise an approval or a definitive
// outcome it can't control. Note we ban the promissory collocations, NOT the bare
// word "guarantee" — "state law guarantees at least 800 sq ft" is an honest,
// factual statement about the statute and is allowed (and useful).
const OVERPROMISE_PHRASES = [
  'we guarantee', 'we promise', 'guaranteed approval', 'guaranteed permit',
  'guarantee your', 'approval guaranteed', 'definitely buildable',
  'will be approved', "we'll get it approved", 'promise you',
];

const BANNED = [...AVOID_WORDS, ...OVERPROMISE_PHRASES];

function allStrings(r) {
  const out = [r.headline, r.nextStep];
  for (const t of r.types || []) out.push(t.name, t.note);
  for (const c of r.costs || []) out.push(c.name, c.range, c.note);
  for (const n of r.notes || []) out.push(n);
  return out.filter(Boolean);
}

function assertGuardrails(r, label) {
  assert.ok(VALID_VERDICTS.has(r.verdict), `${label}: verdict must be yes|conditions|look, got ${r.verdict}`);
  assert.ok(r.headline && r.headline.length > 0, `${label}: needs a headline`);
  assert.ok(r.nextStep && r.nextStep.length > 0, `${label}: needs a nextStep`);
  const blob = allStrings(r).join(' · ').toLowerCase();
  for (const word of BANNED) {
    assert.ok(!blob.includes(word), `${label}: output contains banned/over-promising term "${word}"`);
  }
  assert.ok(!blob.includes('!'), `${label}: no exclamation marks in outward copy`);
  // The standing honesty disclaimer must ride along on every result.
  assert.ok(
    r.notes.some((n) => n.includes('not a permit')),
    `${label}: every result must carry the "not a permit" disclaimer`
  );
}

test('single-family in LA (high confidence) -> likely buildable', () => {
  const r = evaluate({ county: 'LA', classification: 'single_family', lotSqft: 5200, hasDwelling: true, dataConfidence: 'high' });
  assert.equal(r.verdict, 'yes');
  const names = r.types.map((t) => t.name).join('|');
  assert.match(names, /Detached ADU/);
  assert.match(names, /Junior ADU/);
  assert.ok(r.costs.length >= 1);
  assertGuardrails(r, 'LA SFR');
});

test('single-family in OC (low confidence) -> hedged to conditions', () => {
  const r = evaluate({ county: 'OC', classification: 'single_family', lotSqft: 6000, hasDwelling: true, dataConfidence: 'low' });
  assert.equal(r.verdict, 'conditions', 'OC has no use code, so the verdict must hedge');
  assert.match(r.headline, /Orange County/);
  assertGuardrails(r, 'OC SFR');
});

test('small single-family lot still buildable, with a small-lot note', () => {
  const r = evaluate({ county: 'LA', classification: 'single_family', lotSqft: 1800, hasDwelling: true, dataConfidence: 'high' });
  assert.equal(r.verdict, 'yes');
  assert.ok(r.notes.some((n) => /smaller side/i.test(n)), 'should add the small-lot guidance');
  assertGuardrails(r, 'small SFR');
});

test('multifamily -> conditions with conversion + detached options', () => {
  const r = evaluate({ county: 'LA', classification: 'multi_family', lotSqft: 9000, hasDwelling: true, dataConfidence: 'high', units: 6 });
  assert.equal(r.verdict, 'conditions');
  const names = r.types.map((t) => t.name).join('|');
  assert.match(names, /Convert non-livable space/);
  assert.match(names, /up to 8/i);
  assertGuardrails(r, 'MF');
});

test('commercial -> needs a closer look, never a denial', () => {
  const r = evaluate({ county: 'LA', classification: 'commercial', lotSqft: 12000, hasDwelling: true, dataConfidence: 'high' });
  assert.equal(r.verdict, 'look');
  assert.equal(r.types.length, 0, 'no ADU types asserted for non-residential');
  assertGuardrails(r, 'commercial');
});

test('vacant land -> closer look, encouraging (build home + ADU together)', () => {
  const r = evaluate({ county: 'LA', classification: 'vacant', lotSqft: 5000, hasDwelling: false, dataConfidence: 'high' });
  assert.equal(r.verdict, 'look');
  assert.match(r.headline, /vacant/i);
  assertGuardrails(r, 'vacant');
});

test('hasDwelling=false forces a closer look even if classed residential', () => {
  const r = evaluate({ county: 'LA', classification: 'single_family', lotSqft: 5000, hasDwelling: false, dataConfidence: 'high' });
  assert.equal(r.verdict, 'look');
  assertGuardrails(r, 'no-dwelling');
});

test('unknown classification -> closer look', () => {
  const r = evaluate({ county: 'OC', classification: 'unknown', lotSqft: null, hasDwelling: null, dataConfidence: 'low' });
  assert.equal(r.verdict, 'look');
  assertGuardrails(r, 'unknown');
});

test('empty / garbage input degrades safely to a closer look', () => {
  for (const bad of [undefined, null, {}, { classification: 'weird' }]) {
    const r = evaluate(bad);
    assert.ok(VALID_VERDICTS.has(r.verdict), 'always a valid verdict');
    assert.equal(r.verdict, 'look', 'unrecognized input must fall through to look');
    assertGuardrails(r, `garbage(${JSON.stringify(bad)})`);
  }
});

test('attached-ADU note matches Gov. Code §66314(d)(4) + §66321(b)(3)', () => {
  const r = evaluate({ county: 'LA', classification: 'single_family', lotSqft: 5200, hasDwelling: true, dataConfidence: 'high' });
  const a = r.types.find((t) => t.name === 'Attached ADU');
  assert.ok(a, 'single-family result lists an attached ADU');
  assert.match(a.note, /half your home/i, 'states the 50%-of-home cap');
  assert.match(a.note, /800 sq ft/, 'states the 800 sq ft floor');
  assert.doesNotMatch(a.note, /850|1,000/, '850/1,000 is the flat-cap floor, not the attached floor');
  assert.equal(ADU_RULES.attached.guaranteedMinSqft, 800);
  assert.equal(ADU_RULES.attached.cityCapPctOfPrimary, 50);
});

test('every evaluate() output carries a valid reason', () => {
  const VALID_REASONS = new Set(ENGINE_REASONS);
  const cases = [
    [{ county: 'LA', classification: 'single_family', lotSqft: 5200, hasDwelling: true, dataConfidence: 'high' }, 'evaluated'],
    [{ county: 'LA', classification: 'single_family', lotSqft: 1800, hasDwelling: true, dataConfidence: 'high' }, 'evaluated'],
    [{ county: 'OC', classification: 'single_family', lotSqft: 6000, hasDwelling: true, dataConfidence: 'low' }, 'evaluated'],
    [{ county: 'LA', classification: 'residential_other', lotSqft: 6000, hasDwelling: true, dataConfidence: 'high' }, 'evaluated'],
    [{ county: 'LA', classification: 'multi_family', lotSqft: 9000, hasDwelling: true, dataConfidence: 'high' }, 'evaluated'],
    [{ county: 'LA', classification: 'commercial', lotSqft: 9000, dataConfidence: 'high' }, 'non_residential'],
    [{ county: 'LA', classification: 'other', dataConfidence: 'high' }, 'non_residential'],
    [{ county: 'LA', classification: 'vacant', dataConfidence: 'high' }, 'no_dwelling'],
    [{ county: 'LA', classification: 'single_family', hasDwelling: false, dataConfidence: 'high' }, 'no_dwelling'],
    [{ county: 'LA', classification: 'unknown', dataConfidence: 'high' }, 'unclassified'],
  ];
  for (const [facts, want] of cases) {
    const r = evaluate(facts);
    assert.ok(VALID_REASONS.has(r.reason), `reason present for ${facts.classification}`);
    assert.equal(r.reason, want, `reason for ${JSON.stringify(facts)}`);
  }
  for (const bad of [null, undefined, {}, { classification: 'nonsense' }]) {
    assert.equal(evaluate(bad).reason, 'unclassified', `garbage ${JSON.stringify(bad)} -> unclassified`);
  }
});

test('lookResult: reason defaults to unclassified and passes through', () => {
  assert.equal(lookResult('h').reason, 'unclassified');
  assert.equal(lookResult('h', [], 'outside_coverage').reason, 'outside_coverage');
  assert.equal(lookResult('h', [], 'outside_coverage').verdict, 'look');
});

test('Needs a Closer Look next step no longer asks for the address the visitor just typed', () => {
  const r = evaluate({ county: 'LA', classification: 'commercial', dataConfidence: 'high' });
  assert.equal(
    r.nextStep,
    'Margarita’s team can read this lot by hand, the way we have since 1991. Leave your number and we’ll call you back, in English or Spanish. No pressure either way.'
  );
  assert.doesNotMatch(r.nextStep, /tell us your address/i);
});

/* ===========================================================================
   SPANISH (2026-09-15, audit decision B2). Every Spanish output has to clear the
   same honesty bar as the English one, plus the Spanish AVOID list, "no ¡", and
   "garantiz*" nowhere at all. Structure is asserted too: the tables have to stay
   parallel, so a future edit can't quietly drop a language from one branch.
   =========================================================================== */

// Every branch of evaluate(), as {label, facts, verdict} — reused for both languages.
const ALL_CASES = [
  { label: 'LA SFR', facts: { county: 'LA', classification: 'single_family', lotSqft: 5200, hasDwelling: true, dataConfidence: 'high' }, verdict: 'yes' },
  { label: 'small LA SFR', facts: { county: 'LA', classification: 'single_family', lotSqft: 1800, hasDwelling: true, dataConfidence: 'high' }, verdict: 'yes' },
  { label: 'OC SFR', facts: { county: 'OC', classification: 'single_family', lotSqft: 6000, hasDwelling: true, dataConfidence: 'low' }, verdict: 'conditions' },
  { label: 'residential_other', facts: { county: 'LA', classification: 'residential_other', lotSqft: 6000, hasDwelling: true, dataConfidence: 'high' }, verdict: 'yes' },
  { label: 'multifamily', facts: { county: 'LA', classification: 'multi_family', lotSqft: 9000, hasDwelling: true, dataConfidence: 'high', units: 6 }, verdict: 'conditions' },
  { label: 'commercial', facts: { county: 'LA', classification: 'commercial', lotSqft: 12000, dataConfidence: 'high' }, verdict: 'look' },
  { label: 'other', facts: { county: 'LA', classification: 'other', dataConfidence: 'high' }, verdict: 'look' },
  { label: 'vacant', facts: { county: 'LA', classification: 'vacant', dataConfidence: 'high' }, verdict: 'look' },
  { label: 'no dwelling', facts: { county: 'LA', classification: 'single_family', hasDwelling: false, dataConfidence: 'high' }, verdict: 'look' },
  { label: 'unknown', facts: { county: 'OC', classification: 'unknown', dataConfidence: 'low' }, verdict: 'look' },
];

const BANNED_ES = [...AVOID_WORDS_ES, ...OVERPROMISE_PHRASES_ES];

function assertSpanishGuardrails(r, label) {
  assert.ok(VALID_VERDICTS.has(r.verdict), `${label}: verdict must be yes|conditions|look`);
  assert.equal(r.lang, 'es', `${label}: the result must say it answered in Spanish`);
  assert.ok(r.headline && r.headline.length > 0, `${label}: needs a headline`);
  assert.ok(r.nextStep && r.nextStep.length > 0, `${label}: needs a nextStep`);

  const blob = allStrings(r).join(' · ').toLowerCase();
  for (const word of BANNED_ES) {
    assert.ok(!blob.includes(word), `${label}: Spanish output contains banned term "${word}"`);
  }
  // The English AVOID words are loanwords in Spanish marketing — still banned.
  for (const word of AVOID_WORDS) {
    assert.ok(!blob.includes(word), `${label}: Spanish output contains the English AVOID word "${word}"`);
  }
  assert.ok(!blob.includes('!'), `${label}: no exclamation marks in Spanish copy`);
  assert.ok(!blob.includes('¡'), `${label}: no opening exclamation marks in Spanish copy`);

  // The standing honesty disclaimer, in Spanish, on every single result.
  assert.ok(
    r.notes.some((n) => n.includes('No es un permiso')),
    `${label}: every Spanish result must carry the "No es un permiso" disclaimer`
  );
  assert.ok(
    r.notes.every((n) => !/sq ft\b/i.test(n)),
    `${label}: Spanish notes say "pies cuadrados", never "sq ft"`
  );
}

test('es: every evaluate() branch answers in Spanish and clears the guardrails', () => {
  for (const c of ALL_CASES) {
    const r = evaluate(c.facts, 'es');
    assert.equal(r.verdict, c.verdict, `${c.label}: same verdict in both languages`);
    assertSpanishGuardrails(r, `es ${c.label}`);
  }
  for (const bad of [undefined, null, {}, { classification: 'weird' }]) {
    const r = evaluate(bad, 'es');
    assert.equal(r.verdict, 'look', 'garbage still falls through to look');
    assertSpanishGuardrails(r, `es garbage(${JSON.stringify(bad)})`);
  }
});

test('es: a verdict is always hedged with "probable", never stated flat', () => {
  for (const c of ALL_CASES.filter((x) => x.verdict !== 'look')) {
    const r = evaluate(c.facts, 'es');
    assert.match(r.headline, /probable/i, `es ${c.label}: the headline must hedge with "probable"`);
  }
  // And the English original keeps its own hedge word.
  for (const c of ALL_CASES.filter((x) => x.verdict !== 'look')) {
    assert.match(evaluate(c.facts, 'en').headline, /likely|candidate/i, `en ${c.label}: still hedged`);
  }
});

test('es: the attached-ADU note states half the home and 800 pies cuadrados, not 850/1,000', () => {
  const r = evaluate({ county: 'LA', classification: 'single_family', lotSqft: 5200, hasDwelling: true, dataConfidence: 'high' }, 'es');
  const a = r.types.find((t) => /pegada a la casa/i.test(t.name));
  assert.ok(a, 'the Spanish single-family result lists the attached ADU');
  assert.match(a.note, /mitad del tamaño de su casa/i, 'states the 50%-of-home cap');
  assert.match(a.note, /800 pies cuadrados/, 'states the 800 sq ft floor in Spanish units');
  assert.doesNotMatch(a.note, /850|1,000/, '850/1,000 is the flat-cap floor, not the attached floor');
  assert.doesNotMatch(a.note, /sq ft/i, 'no English units in Spanish copy');
});

test('es: sizes are given in "pies cuadrados" everywhere, never "sq ft"', () => {
  for (const c of ALL_CASES) {
    for (const s of allStrings(evaluate(c.facts, 'es'))) {
      assert.doesNotMatch(s, /\bsq ft\b/i, `es ${c.label}: "${s}"`);
    }
  }
});

test('es: JADU is explained once, in plain words', () => {
  const r = evaluate({ county: 'LA', classification: 'single_family', lotSqft: 5200, hasDwelling: true, dataConfidence: 'high' }, 'es');
  const j = r.types.find((t) => /JADU/.test(t.name));
  assert.ok(j, 'the Spanish result lists the JADU');
  assert.match(j.note, /unidad chica/i, 'the JADU is explained, not just named');
  assert.match(j.note, /500 pies cuadrados/);
});

test('English stays the default and the fallback for an unknown language', () => {
  const base = evaluate({ county: 'LA', classification: 'single_family', lotSqft: 5200, hasDwelling: true, dataConfidence: 'high' });
  for (const lang of [undefined, '', 'en', 'fr', 'zz', null]) {
    const r = evaluate({ county: 'LA', classification: 'single_family', lotSqft: 5200, hasDwelling: true, dataConfidence: 'high' }, lang);
    assert.equal(r.headline, base.headline, `lang=${String(lang)} falls back to English`);
    assert.equal(r.lang, 'en');
  }
  assert.deepEqual([...LANGS], ['en', 'es']);
  assert.equal(normalizeLang('es-MX'), 'es');
  assert.equal(normalizeLang('ES'), 'es');
  assert.equal(normalizeLang('en-US'), 'en');
  assert.equal(normalizeLang(undefined), 'en');
});

test('the two language tables stay parallel — same branches, same shapes', () => {
  for (const c of ALL_CASES) {
    const en = evaluate(c.facts, 'en');
    const es = evaluate(c.facts, 'es');
    assert.equal(en.verdict, es.verdict, `${c.label}: verdict`);
    assert.equal(en.reason, es.reason, `${c.label}: reason`);
    assert.equal(en.types.length, es.types.length, `${c.label}: same number of ADU types`);
    assert.equal(en.costs.length, es.costs.length, `${c.label}: same number of cost chips`);
    assert.equal(en.notes.length, es.notes.length, `${c.label}: same number of notes`);
    for (let i = 0; i < en.types.length; i++) {
      assert.equal(en.types[i].status, es.types[i].status, `${c.label}: type ${i} status`);
      assert.notEqual(en.types[i].note, es.types[i].note, `${c.label}: type ${i} is actually translated`);
    }
    for (let i = 0; i < en.costs.length; i++) {
      assert.equal(en.costs[i].range, es.costs[i].range, `${c.label}: cost ${i} range is the same number in both`);
    }
  }
});

test('lookResult carries the Spanish disclaimer and next step when asked', () => {
  const r = lookResult('Encabezado de prueba.', ['Nota de prueba.'], 'outside_coverage', 'es');
  assert.equal(r.verdict, 'look');
  assert.equal(r.reason, 'outside_coverage');
  assert.equal(r.lang, 'es');
  assert.match(r.nextStep, /equipo de Margarita/);
  assert.ok(r.notes.some((n) => n.includes('No es un permiso')));
  // Default is still English.
  assert.equal(lookResult('h').lang, 'en');
  assert.ok(lookResult('h').notes.some((n) => n.includes('not a permit')));
});
