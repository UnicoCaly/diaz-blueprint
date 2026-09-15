/**
 * functions/api/check.js: every outcome carries the right `reason`, stays a 200
 * "look"/verdict card with the phone path, and passes the voice guardrails.
 * checkAddress() is tested with stubbed lookups; onRequestPost() end to end with a
 * stubbed fetch. Fixtures are synthetic.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkAddress, onRequestPost, LOOKUP_REASONS } from '../functions/api/check.js';
import { ENGINE_REASONS } from '../shared/rules.js';
import { GeocodeError } from '../shared/geocode.js';
import { ParcelLookupError } from '../shared/parcels.js';
import { assertVoice, withFetch, jsonResponse } from './helpers.js';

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
