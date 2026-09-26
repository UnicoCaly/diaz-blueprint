/**
 * functions/api/check.js: every outcome carries the right `reason`, stays a 200
 * "look"/verdict card with the phone path, and passes the voice guardrails.
 * checkAddress() is tested with stubbed lookups; onRequestPost() end to end with a
 * stubbed fetch. Fixtures are synthetic.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkAddress, onRequestPost, LOOKUP_REASONS, GEOCODE_MAX_CHARS } from '../functions/api/check.js';
import { ENGINE_REASONS } from '../shared/rules.js';
import { GeocodeError } from '../shared/geocode.js';
import { ParcelLookupError } from '../shared/parcels.js';
import { assertVoice, assertVoiceEs, withFetch, jsonResponse } from './helpers.js';

const LOOK_NEXT_STEP =
  'Margarita’s team can read this lot by hand, the way we have since 1991. Leave your number and we’ll call you back, in English or Spanish. No pressure either way.';

const GEO_LA = { matchedAddress: '123 EXAMPLE ST, SOUTH GATE, CA, 90280', lon: -118.21, lat: 33.95, county: 'Los Angeles County', countyFips5: '06037', state: 'CA' };
const GEO_OC = { matchedAddress: '123 EXAMPLE AVE, ANAHEIM, CA, 92805', lon: -117.9, lat: 33.83, county: 'Orange County', countyFips5: '06059', state: 'CA' };
const GEO_SF = { matchedAddress: '1 DR CARLTON B GOODLETT PL, SAN FRANCISCO, CA, 94102', lon: -122.42, lat: 37.78, county: 'San Francisco County', countyFips5: '06075', state: 'CA' };
const GEO_NV = { matchedAddress: '1 EXAMPLE WAY, LAS VEGAS, NV, 89101', lon: -115.1, lat: 36.17, county: 'Clark County', countyFips5: '32003', state: 'NV' };

const SFR_LA = { county: 'LA', classification: 'single_family', lotSqft: 5200, hasDwelling: true, dataConfidence: 'high', units: 1, useType: 'Residential', useDesc: 'Single Family Residence', parcelAddress: '123 EXAMPLE ST SOUTH GATE CA 90280' };

function deps({ geo, la, oc } = {}) {
  const calls = { la: 0, oc: 0 };
  const run = (v) => (typeof v === 'function' ? v() : v);
  return {
    calls,
    geocodeAddress: async () => run(geo),
    lookupLAParcel: async () => { calls.la++; return run(la); },
    lookupOCParcel: async () => { calls.oc++; return run(oc); },
  };
}

function assertCard(body, { verdict, reason }, label) {
  assert.equal(body.ok, true, `${label}: ok`);
  assert.equal(body.verdict, verdict, `${label}: verdict`);
  assert.equal(body.reason, reason, `${label}: reason`);
  assert.ok(body.headline, `${label}: headline`);
  assert.ok(body.nextStep, `${label}: nextStep`);
  assert.ok(body.notes.some((n) => n.includes('not a permit')), `${label}: carries the "not a permit" disclaimer`);
  if (verdict === 'look') assert.equal(body.nextStep, LOOK_NEXT_STEP, `${label}: look next step copy`);
  assertVoice([body.headline, body.nextStep, ...body.notes], label);
}

test('reason: geocoder no-match -> geocode_miss (look card, input address kept)', async () => {
  const d = deps({ geo: null });
  const body = await checkAddress('123 Main', d);
  assertCard(body, { verdict: 'look', reason: 'geocode_miss' }, 'geocode_miss');
  assert.equal(body.matchedAddress, '123 Main');
  assert.equal(d.calls.la + d.calls.oc, 0, 'no parcel lookup after a miss');
});

test('reason: geocoder failure -> geocode_error, never blamed on the address', async () => {
  for (const err of [new GeocodeError('timeout', 't'), new GeocodeError('http', 'h', { status: 503 }), new Error('anything')]) {
    const body = await checkAddress('123 Example St, South Gate', deps({ geo: () => { throw err; } }));
    assertCard(body, { verdict: 'look', reason: 'geocode_error' }, `geocode_error(${err.message})`);
    assert.match(body.headline, /not your address/);
  }
});

test('reason: outside LA/OC -> outside_coverage (other CA county and other state)', async () => {
  for (const geo of [GEO_SF, GEO_NV]) {
    const d = deps({ geo });
    const body = await checkAddress('x', d);
    assertCard(body, { verdict: 'look', reason: 'outside_coverage' }, `outside_coverage(${geo.state})`);
    assert.equal(body.matchedAddress, geo.matchedAddress);
    assert.equal(d.calls.la + d.calls.oc, 0);
  }
});

test('reason: no parcel record -> parcel_miss', async () => {
  const body = await checkAddress('x', deps({ geo: GEO_LA, la: null }));
  assertCard(body, { verdict: 'look', reason: 'parcel_miss' }, 'parcel_miss');
  assert.equal(body.county, 'Los Angeles');
});

test('reason: parcel service failure -> parcel_error', async () => {
  const d = deps({ geo: GEO_OC, oc: () => { throw new ParcelLookupError('timeout', 't'); } });
  const body = await checkAddress('x', d);
  assertCard(body, { verdict: 'look', reason: 'parcel_error' }, 'parcel_error');
  assert.equal(d.calls.oc, 1, 'Orange County addresses go to the OC lookup');
  assert.equal(d.calls.la, 0);
});

test('reason: engine outcomes are forwarded (evaluated, non_residential, no_dwelling, unclassified)', async () => {
  const cases = [
    [SFR_LA, 'yes', 'evaluated'],
    [{ ...SFR_LA, classification: 'multi_family' }, 'conditions', 'evaluated'],
    [{ ...SFR_LA, classification: 'commercial', useType: 'Commercial', useDesc: 'Office Building' }, 'look', 'non_residential'],
    [{ ...SFR_LA, classification: 'vacant', hasDwelling: false }, 'look', 'no_dwelling'],
    [{ ...SFR_LA, classification: 'unknown' }, 'look', 'unclassified'],
  ];
  for (const [parcel, verdict, reason] of cases) {
    const body = await checkAddress('x', deps({ geo: GEO_LA, la: parcel }));
    assertCard(body, { verdict, reason }, `${parcel.classification}`);
    assert.equal(body.matchedAddress, parcel.parcelAddress);
  }
});

test('the reason constants cover all nine outcomes', () => {
  const all = new Set([...LOOKUP_REASONS, ...ENGINE_REASONS]);
  assert.equal(all.size, 9);
  for (const r of ['geocode_miss', 'geocode_error', 'outside_coverage', 'parcel_miss', 'parcel_error', 'evaluated', 'non_residential', 'no_dwelling', 'unclassified']) {
    assert.ok(all.has(r), r);
  }
});

// ---------------- onRequestPost, end to end with a stubbed fetch ----------------

function post(body) {
  return onRequestPost({
    request: new Request('http://localhost/api/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  });
}

test('POST /api/check: Census no-match -> 200 geocode_miss', async () => {
  await withFetch(() => jsonResponse({ result: { addressMatches: [] } }), async () => {
    const res = await post({ address: '123 Main' });
    assert.equal(res.status, 200);
    assertCard(await res.json(), { verdict: 'look', reason: 'geocode_miss' }, 'POST miss');
  });
});

test('POST /api/check: Census down -> 200 geocode_error', async () => {
  await withFetch(() => { throw new TypeError('fetch failed'); }, async () => {
    const res = await post({ address: '123 Example St, South Gate' });
    assert.equal(res.status, 200);
    assertCard(await res.json(), { verdict: 'look', reason: 'geocode_error' }, 'POST outage');
  });
});

test('POST /api/check: Census match + Assessor 503 -> 200 parcel_error', async () => {
  const census = {
    result: { addressMatches: [{ matchedAddress: GEO_LA.matchedAddress, coordinates: { x: GEO_LA.lon, y: GEO_LA.lat }, addressComponents: { state: 'CA' }, geographies: { Counties: [{ NAME: 'Los Angeles County', GEOID: '06037' }] } }] },
  };
  await withFetch(
    (url) => (url.includes('census.gov') ? jsonResponse(census) : new Response('down', { status: 503 })),
    async (calls) => {
      const res = await post({ address: '123 Example St, South Gate' });
      assertCard(await res.json(), { verdict: 'look', reason: 'parcel_error' }, 'POST parcel outage');
      assert.equal(calls.filter((c) => c.url.includes('lacounty.gov')).length, 2, 'exact + buffer attempts');
    }
  );
});

test('POST /api/check: bad requests stay 400 without calling any lookup', async () => {
  const calls = await withFetch(() => jsonResponse({}), async () => {
    assert.equal((await post('not json')).status, 400);
    assert.equal((await post({ address: '   ' })).status, 400);
    assert.equal((await post({})).status, 400);
    assert.equal((await post('null')).status, 400);
  });
  assert.equal(calls.length, 0);
});

/* ===========================================================================
   SPANISH (2026-09-15, audit decision B2). The endpoint answers in the language
   the page asked for, English is the default, and every Spanish path clears the
   Spanish voice guardrails. Lookup-stage copy lives in check.js; verdict copy
   comes from shared/rules.js.
   =========================================================================== */

const LOOK_NEXT_STEP_ES =
  'El equipo de Margarita puede revisar este terreno a mano, como lo hacemos desde 1991. Deje su teléfono y le llamamos, en español o en inglés. Sin compromiso.';

function assertCardEs(body, { verdict, reason }, label) {
  assert.equal(body.ok, true, `${label}: ok`);
  assert.equal(body.lang, 'es', `${label}: answers in Spanish`);
  assert.equal(body.verdict, verdict, `${label}: verdict`);
  assert.equal(body.reason, reason, `${label}: reason`);
  assert.ok(body.headline, `${label}: headline`);
  assert.ok(body.notes.some((n) => n.includes('No es un permiso')), `${label}: Spanish disclaimer`);
  if (verdict === 'look') assert.equal(body.nextStep, LOOK_NEXT_STEP_ES, `${label}: Spanish look next step`);
  assertVoiceEs([body.headline, body.nextStep, ...body.notes, ...body.facts.map((f) => f.label)], label);
}

test('es: every lookup-stage reason comes back in Spanish', async () => {
  const cases = [
    ['geocode_miss', deps({ geo: null })],
    ['geocode_error', deps({ geo: () => { throw new GeocodeError('timeout', 't'); } })],
    ['outside_coverage', deps({ geo: GEO_SF })],
    ['parcel_miss', deps({ geo: GEO_LA, la: null })],
    ['parcel_error', deps({ geo: GEO_LA, la: () => { throw new ParcelLookupError('timeout', 't'); } })],
  ];
  for (const [reason, d] of cases) {
    const body = await checkAddress('123 Example St, South Gate', d, 'es');
    assertCardEs(body, { verdict: 'look', reason }, `es ${reason}`);
    assert.doesNotMatch(body.headline, /[a-z] the [a-z]/i, `es ${reason}: no English left in the headline`);
  }
});

test('es: an outage is still never blamed on the visitor’s address', async () => {
  const body = await checkAddress('x', deps({ geo: () => { throw new GeocodeError('http', 'h', { status: 503 }) } }), 'es');
  assert.match(body.headline, /no está respondiendo/);
  assert.match(body.headline, /no de su dirección/);
});

test('es: a full verdict card carries Spanish facts labels and pies cuadrados', async () => {
  const body = await checkAddress('x', deps({ geo: GEO_LA, la: SFR_LA }), 'es');
  assertCardEs(body, { verdict: 'yes', reason: 'evaluated' }, 'es SFR');
  const labels = body.facts.map((f) => f.label);
  assert.ok(labels.includes('pies cuadrados de lote'), `facts label in Spanish, got ${JSON.stringify(labels)}`);
  assert.ok(labels.includes('uso del suelo en el registro'));
  assert.ok(body.facts.some((f) => f.num === '5,200'), 'the number formats the LA way in es-MX');
  assert.ok(body.facts.some((f) => f.num === 'Casa de una familia'), 'land use is translated, not the raw county string');
  for (const s of [...body.types.map((t) => t.note), ...body.notes]) {
    assert.doesNotMatch(s, /\bsq ft\b/i, `no English units: "${s}"`);
  }
});

test('es: OC low-confidence hedges in Spanish and marks the lot size estimated', async () => {
  const oc = { ...SFR_LA, county: 'OC', dataConfidence: 'low', useDesc: null, classification: 'single_family' };
  const body = await checkAddress('x', deps({ geo: GEO_OC, oc }), 'es');
  assertCardEs(body, { verdict: 'conditions', reason: 'evaluated' }, 'es OC');
  assert.match(body.headline, /probable/i);
  assert.ok(body.facts.some((f) => f.label === 'pies cuadrados de lote (estimado)'));
  assert.ok(body.facts.some((f) => f.num === 'Residencial'));
});

test('English stays the default: no lang, an unknown lang, and en all match', async () => {
  const base = await checkAddress('x', deps({ geo: GEO_LA, la: SFR_LA }));
  assert.equal(base.lang, 'en');
  for (const lang of ['en', 'fr', '', undefined, null]) {
    const body = await checkAddress('x', deps({ geo: GEO_LA, la: SFR_LA }), lang);
    assert.equal(body.lang, 'en', `lang=${String(lang)} falls back to English`);
    assert.equal(body.headline, base.headline);
  }
  const es = await checkAddress('x', deps({ geo: GEO_LA, la: SFR_LA }), 'es-MX');
  assert.equal(es.lang, 'es', 'es-MX normalizes to es');
});

test('POST /api/check: lang rides in the body or the query string', async () => {
  await withFetch(() => jsonResponse({ result: { addressMatches: [] } }), async () => {
    const fromBody = await (await post({ address: '123 Main', lang: 'es' })).json();
    assertCardEs(fromBody, { verdict: 'look', reason: 'geocode_miss' }, 'POST es body');

    const res = await onRequestPost({
      request: new Request('http://localhost/api/check?lang=es', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address: '123 Main' }),
      }),
    });
    assertCardEs(await res.json(), { verdict: 'look', reason: 'geocode_miss' }, 'POST es query');

    const en = await (await post({ address: '123 Main' })).json();
    assert.equal(en.lang, 'en');
  });
});

test('POST /api/check: the 400 for a missing address is answered in the asked language', async () => {
  const calls = await withFetch(() => jsonResponse({}), async () => {
    const es = await post({ address: '  ', lang: 'es' });
    assert.equal(es.status, 400);
    const body = await es.json();
    assert.equal(body.ok, false);
    assert.equal(body.lang, 'es');
    assert.equal(body.message, 'Escriba una dirección, por favor.');
    const en = await (await post({ address: '  ' })).json();
    assert.equal(en.message, 'Please enter an address.');
  });
  assert.equal(calls.length, 0, 'a bad request still calls no lookup');
});

test('es: a Spanish card never falls back to the county’s English use description', async () => {
  const cases = [
    ['other', 'Otro uso, no residencial'],
    ['unknown', 'Sin clasificar en el registro'],
    ['commercial', 'Comercial'],
    ['vacant', 'Baldío'],
    ['multi_family', 'Varias unidades'],
    ['single_family', 'Casa de una familia'],
  ];
  for (const [classification, label] of cases) {
    const parcel = { ...SFR_LA, classification, useDesc: 'Government Parcel', hasDwelling: classification !== 'vacant' };
    const body = await checkAddress('x', deps({ geo: GEO_LA, la: parcel }), 'es');
    const use = body.facts.find((f) => f.label === 'uso del suelo en el registro');
    if (body.facts.length) {
      assert.ok(use, `${classification}: a land-use fact is shown`);
      assert.equal(use.num, label, `${classification}: translated land use`);
      assert.notEqual(use.num, 'Government Parcel');
    }
  }
  // English still prefers the county's own wording, which is more specific.
  const en = await checkAddress('x', deps({ geo: GEO_LA, la: { ...SFR_LA, classification: 'other', useDesc: 'Government Parcel' } }), 'en');
  assert.ok(en.facts.some((f) => f.num === 'Government Parcel'));
});

test('the geocoder never sees more than the 100 characters it accepts', async () => {
  // The Census API answers anything longer with HTTP 400 {"errors":["Address
  // cannot be empty and cannot exceed 100 characters"]}, which reads back as a
  // plain miss — so the page told the visitor to "add the city", making an
  // already-too-long address worse. Both inputs carry maxlength="100"; this is
  // the backstop for a paste or a scripted call.
  const long = '8650 California Ave, Apartment Number Four Hundred And Twenty One, South Gate, California 90280, United States of America';
  assert.ok(long.length > GEOCODE_MAX_CHARS, 'fixture is actually over the limit');

  let sawAddress = null;
  const d = deps({ geo: GEO_LA, la: SFR_LA });
  const out = await checkAddress(long, {
    ...d,
    geocodeAddress: async (a) => {
      sawAddress = a;
      return GEO_LA;
    },
  });
  assert.ok(sawAddress.length <= GEOCODE_MAX_CHARS, `sent ${sawAddress.length} chars to the geocoder`);
  assert.equal(sawAddress, long.slice(0, GEOCODE_MAX_CHARS));
  // Street and city — the part that makes a match — survive the clamp.
  assert.ok(sawAddress.includes('8650 California Ave'));
  assert.equal(out.reason, 'evaluated', 'a long address still gets a real answer');
});
