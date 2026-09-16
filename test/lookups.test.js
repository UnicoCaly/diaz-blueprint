/**
 * shared/geocode.js and shared/parcels.js with a stubbed fetch: a true no-match
 * resolves null, a service failure rejects with a typed error, and a success keeps
 * the same shape as before. Fixtures are synthetic; nothing leaves the machine.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { geocodeAddress, GeocodeError } from '../shared/geocode.js';
import { lookupLAParcel, lookupOCParcel, ParcelLookupError } from '../shared/parcels.js';
import { withFetch, jsonResponse, hangUntilAborted } from './helpers.js';

const CENSUS_MATCH = {
  result: {
    addressMatches: [
      {
        matchedAddress: '123 EXAMPLE ST, SOUTH GATE, CA, 90280',
        coordinates: { x: -118.21, y: 33.95 },
        addressComponents: { state: 'CA' },
        geographies: {
          Counties: [{ NAME: 'Los Angeles County', GEOID: '06037', STATE: '06', COUNTY: '037' }],
          States: [{ STUSAB: 'CA' }],
        },
      },
    ],
  },
};
const CENSUS_NO_MATCH = { result: { input: { address: { address: '123 Main' } }, addressMatches: [] } };

// ---------------- geocode ----------------

test('geocode: a match resolves to the normalized geo object (success shape unchanged)', async () => {
  const calls = await withFetch(() => jsonResponse(CENSUS_MATCH), async () => {
    const geo = await geocodeAddress('123 Example St, South Gate');
    assert.deepEqual(geo, {
      matchedAddress: '123 EXAMPLE ST, SOUTH GATE, CA, 90280',
      lon: -118.21,
      lat: 33.95,
      county: 'Los Angeles County',
      countyFips5: '06037',
      state: 'CA',
    });
  });
  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /geocoding\.geo\.census\.gov/);
  assert.match(calls[0].url, /address=123\+Example\+St/);
});

// Verified live 2026-09-15: "200 W Broadway, Long Beach" returns Long Beach NY first
// and Long Beach CA second. Taking matches[0] told a homeowner inside the service area
// that they were outside it.
const CENSUS_TWO_STATES = {
  result: {
    addressMatches: [
      {
        matchedAddress: '200 W BROADWAY, LONG BEACH, NY, 11561',
        coordinates: { x: -73.65, y: 40.58 },
        addressComponents: { state: 'NY' },
        geographies: {
          Counties: [{ NAME: 'Nassau County', GEOID: '36059', STATE: '36', COUNTY: '059' }],
          States: [{ STUSAB: 'NY' }],
        },
      },
      {
        matchedAddress: '200 W BROADWAY, LONG BEACH, CA, 90802',
        coordinates: { x: -118.19, y: 33.77 },
        addressComponents: { state: 'CA' },
        geographies: {
          Counties: [{ NAME: 'Los Angeles County', GEOID: '06037', STATE: '06', COUNTY: '037' }],
          States: [{ STUSAB: 'CA' }],
        },
      },
    ],
  },
};

test('geocode: with matches in two states, the California one wins', async () => {
  await withFetch(() => jsonResponse(CENSUS_TWO_STATES), async () => {
    const geo = await geocodeAddress('200 W Broadway, Long Beach');
    assert.equal(geo.state, 'CA');
    assert.equal(geo.county, 'Los Angeles County');
    assert.equal(geo.matchedAddress, '200 W BROADWAY, LONG BEACH, CA, 90802');
  });
});

test('geocode: with no California match, the first match is still used', async () => {
  const onlyNY = { result: { addressMatches: [CENSUS_TWO_STATES.result.addressMatches[0]] } };
  await withFetch(() => jsonResponse(onlyNY), async () => {
    const geo = await geocodeAddress('200 W Broadway, Long Beach');
    assert.equal(geo.state, 'NY');
    assert.equal(geo.county, 'Nassau County');
  });
});

test('geocode: an empty addressMatches array is a true miss -> null', async () => {
  await withFetch(() => jsonResponse(CENSUS_NO_MATCH), async () => {
    assert.equal(await geocodeAddress('123 Main'), null);
  });
});

test('geocode: HTTP 400 rejecting the address text is a miss -> null', async () => {
  const body = { errors: ['Address cannot be empty and cannot exceed 100 characters'], status: '400' };
  await withFetch(() => jsonResponse(body, 400), async () => {
    assert.equal(await geocodeAddress('a'.repeat(150)), null);
  });
});

test('geocode: blank input is a miss without calling the service', async () => {
  const calls = await withFetch(() => jsonResponse(CENSUS_MATCH), async () => {
    assert.equal(await geocodeAddress('   '), null);
    assert.equal(await geocodeAddress(undefined), null);
  });
  assert.equal(calls.length, 0);
});

test('geocode: HTTP 5xx rejects with GeocodeError(http)', async () => {
  await withFetch(() => new Response('upstream down', { status: 503 }), async () => {
    await assert.rejects(geocodeAddress('123 Example St, South Gate'), (err) => {
      assert.ok(err instanceof GeocodeError);
      assert.equal(err.kind, 'http');
      assert.equal(err.status, 503);
      return true;
    });
  });
});

test('geocode: a 400 that is not about the address rejects (it is our problem, not a miss)', async () => {
  await withFetch(() => jsonResponse({ errors: ['Invalid benchmark'], status: '400' }, 400), async () => {
    await assert.rejects(geocodeAddress('123 Example St'), (err) => err instanceof GeocodeError && err.kind === 'http');
  });
});

test('geocode: a network failure rejects with GeocodeError(network)', async () => {
  await withFetch(() => { throw new TypeError('fetch failed'); }, async () => {
    await assert.rejects(geocodeAddress('123 Example St'), (err) => err instanceof GeocodeError && err.kind === 'network');
  });
});

test('geocode: the timeout still applies and rejects with GeocodeError(timeout)', async () => {
  await withFetch(hangUntilAborted, async () => {
    const started = Date.now();
    await assert.rejects(geocodeAddress('123 Example St', { timeoutMs: 30 }), (err) => err instanceof GeocodeError && err.kind === 'timeout');
    assert.ok(Date.now() - started < 2000, 'gave up at the timeout, not later');
  });
});

test('geocode: unreadable JSON or a body without addressMatches rejects (bad_response)', async () => {
  await withFetch(() => new Response('<html>maintenance</html>', { status: 200 }), async () => {
    await assert.rejects(geocodeAddress('123 Example St'), (err) => err instanceof GeocodeError && err.kind === 'bad_response');
  });
  await withFetch(() => jsonResponse({ errors: ['something'] }), async () => {
    await assert.rejects(geocodeAddress('123 Example St'), (err) => err instanceof GeocodeError && err.kind === 'bad_response');
  });
});

// ---------------- parcels ----------------

const LA_FEATURE = {
  attributes: {
    AIN: '0000000000',
    SitusHouseNo: '123',
    SitusFullAddress: '123 EXAMPLE ST SOUTH GATE CA 90280',
    UseCode: '0100',
    UseCode_2: '01',
    UseType: 'Residential',
    UseDescription: 'Single Family Residence',
    Units1: 1,
    'Shape.STArea()': 5200,
  },
};

test('LA parcel: an exact-point hit resolves to the parcel (success shape unchanged)', async () => {
  const calls = await withFetch(() => jsonResponse({ features: [LA_FEATURE] }), async () => {
    const p = await lookupLAParcel(-118.21, 33.95, { houseNo: '123' });
    assert.deepEqual(p, {
      county: 'LA',
      classification: 'single_family',
      lotSqft: 5200,
      hasDwelling: true,
      dataConfidence: 'high',
      units: 1,
      useType: 'Residential',
      useDesc: 'Single Family Residence',
      parcelAddress: '123 EXAMPLE ST SOUTH GATE CA 90280',
    });
  });
  assert.equal(calls.length, 1, 'no buffer query when the exact point hits');
});

test('LA parcel: nothing at the point or in the buffer is a true miss -> null', async () => {
  const calls = await withFetch(() => jsonResponse({ features: [] }), async () => {
    assert.equal(await lookupLAParcel(-118.21, 33.95), null);
  });
  assert.equal(calls.length, 2, 'exact point, then the buffer');
  assert.doesNotMatch(calls[0].url, /distance=/);
  assert.match(calls[1].url, /distance=14/);
});

test('LA parcel: the buffer still picks the house-number match', async () => {
  const other = { attributes: { ...LA_FEATURE.attributes, SitusHouseNo: '125', SitusFullAddress: '125 EXAMPLE ST' } };
  await withFetch(
    [() => jsonResponse({ features: [] }), () => jsonResponse({ features: [other, LA_FEATURE] })],
    async () => {
      const p = await lookupLAParcel(-118.21, 33.95, { houseNo: '123' });
      assert.equal(p.parcelAddress, '123 EXAMPLE ST SOUTH GATE CA 90280');
    }
  );
});

test('LA parcel: HTTP 5xx rejects with ParcelLookupError(http)', async () => {
  await withFetch(() => new Response('bad gateway', { status: 502 }), async () => {
    await assert.rejects(lookupLAParcel(-118.21, 33.95), (err) => {
      assert.ok(err instanceof ParcelLookupError);
      assert.equal(err.kind, 'http');
      assert.equal(err.status, 502);
      return true;
    });
  });
});

test('LA parcel: ArcGIS 200 + {error} rejects with ParcelLookupError(service_error)', async () => {
  await withFetch(() => jsonResponse({ error: { code: 500, message: 'Unable to complete operation.' } }), async () => {
    await assert.rejects(lookupLAParcel(-118.21, 33.95), (err) => err instanceof ParcelLookupError && err.kind === 'service_error');
  });
});

test('LA parcel: a failed exact query still falls back to the buffer (success preserved)', async () => {
  await withFetch(
    [() => new Response('oops', { status: 500 }), () => jsonResponse({ features: [LA_FEATURE] })],
    async () => {
      const p = await lookupLAParcel(-118.21, 33.95, { houseNo: '123' });
      assert.equal(p.classification, 'single_family');
    }
  );
});

test('LA parcel: a failed exact query + an empty buffer is a miss -> null', async () => {
  await withFetch(
    [() => new Response('oops', { status: 500 }), () => jsonResponse({ features: [] })],
    async () => {
      assert.equal(await lookupLAParcel(-118.21, 33.95), null);
    }
  );
});

test('LA parcel: the timeout still applies and rejects with ParcelLookupError(timeout)', async () => {
  await withFetch(hangUntilAborted, async () => {
    await assert.rejects(lookupLAParcel(-118.21, 33.95, { timeoutMs: 25 }), (err) => err instanceof ParcelLookupError && err.kind === 'timeout');
  });
});

test('LA parcel: a network failure rejects with ParcelLookupError(network)', async () => {
  await withFetch(() => { throw new TypeError('fetch failed'); }, async () => {
    await assert.rejects(lookupLAParcel(-118.21, 33.95), (err) => err instanceof ParcelLookupError && err.kind === 'network');
  });
});

test('parcels: invalid coordinates are a miss without calling the service', async () => {
  const calls = await withFetch(() => jsonResponse({ features: [LA_FEATURE] }), async () => {
    assert.equal(await lookupLAParcel(NaN, 33.9), null);
    assert.equal(await lookupOCParcel(-117.9, undefined), null);
  });
  assert.equal(calls.length, 0);
});

test('OC parcel: success, miss and error are told apart', async () => {
  const ring = [[0, 0], [60, 0], [60, 100], [0, 100], [0, 0]]; // 6,000 sq ft
  const ocFeature = { attributes: { SITE_ADDRESS: '123 EXAMPLE AVE', NBR_BEDROOMS: 3, YEAR_BUILT: '1955' }, geometry: { rings: [ring] } };
  await withFetch(() => jsonResponse({ features: [ocFeature] }), async () => {
    const p = await lookupOCParcel(-117.9, 33.8, { houseNo: '123' });
    assert.equal(p.county, 'OC');
    assert.equal(p.classification, 'single_family');
    assert.equal(p.lotSqft, 6000);
    assert.equal(p.dataConfidence, 'low');
  });
  await withFetch(() => jsonResponse({ features: [] }), async () => {
    assert.equal(await lookupOCParcel(-117.9, 33.8), null);
  });
  await withFetch(() => new Response('down', { status: 503 }), async () => {
    await assert.rejects(lookupOCParcel(-117.9, 33.8), (err) => err instanceof ParcelLookupError);
  });
});

test('geocode: a match with unusable coordinates is a service problem, not a miss', async () => {
  // Returning null here would surface as geocode_miss — "We couldn't find that
  // address" — for a malformed response that has nothing to do with the address.
  const match = (coords) =>
    jsonResponse({ result: { addressMatches: [{ matchedAddress: '123 EXAMPLE ST', coordinates: coords, geographies: {} }] } });
  for (const coords of [undefined, {}, { x: 'abc', y: 'def' }, { x: 'n/a', y: 33.9 }]) {
    await withFetch(() => match(coords), async () => {
      await assert.rejects(
        geocodeAddress('123 Example St'),
        (err) => err instanceof GeocodeError && err.kind === 'bad_response'
      );
    });
  }
});
