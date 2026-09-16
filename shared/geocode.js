/**
 * Address -> coordinates + county, via the FREE US Census Geocoder (no API key).
 * One call to geographies/onelineaddress returns the matched address, lon/lat,
 * and the county/state. Verified live against the Public_AR_Current benchmark.
 *
 * Outcomes are kept apart so a lookup outage is never blamed on the visitor:
 *   - a match            -> resolves to the normalized geo object
 *   - a true no-match    -> resolves to null (HTTP 200 with empty addressMatches,
 *                           or HTTP 400 rejecting the address text itself)
 *   - an HTTP error, a timeout, a network failure or an unreadable response
 *                        -> rejects with a GeocodeError
 */

const CENSUS_URL =
  'https://geocoding.geo.census.gov/geocoder/geographies/onelineaddress';

/** The geocoder didn't answer usably (HTTP error, timeout, network, bad body). */
export class GeocodeError extends Error {
  /**
   * @param {'http'|'timeout'|'network'|'bad_response'} kind
   * @param {string} message
   * @param {object} [extra]
   */
  constructor(kind, message, extra = {}) {
    super(message);
    this.name = 'GeocodeError';
    this.kind = kind;
    Object.assign(this, extra);
  }
}

/**
 * @param {string} address
 * @param {object} [opts]
 * @param {number} [opts.timeoutMs=8000]
 * @returns {Promise<null | {
 *   matchedAddress: string|null, lon: number, lat: number,
 *   county: string|null, countyFips5: string|null, state: string|null
 * }>}  null = no match. Rejects with GeocodeError when the lookup itself fails.
 */
export async function geocodeAddress(address, opts = {}) {
  const { timeoutMs = 8000 } = opts;
  if (typeof address !== 'string' || address.trim() === '') return null;

  const params = new URLSearchParams({
    address: address.trim(),
    benchmark: 'Public_AR_Current',
    vintage: 'Current_Current',
    format: 'json',
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let data;
  try {
    let resp;
    try {
      resp = await fetch(`${CENSUS_URL}?${params}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json', 'User-Agent': 'dbp-lotcheck/1.0' },
      });
    } catch (err) {
      if (controller.signal.aborted) {
        throw new GeocodeError('timeout', `Census geocoder timed out after ${timeoutMs} ms`);
      }
      throw new GeocodeError('network', 'Census geocoder request failed', { cause: err });
    }
    // The Census API rejects an unusable address itself (empty, over 100 characters)
    // with HTTP 400 + {errors:["Address ..."]}. That is the visitor's input, so it
    // counts as a no-match, not an outage.
    if (resp && resp.status === 400 && (await isAddressRejection(resp))) return null;
    if (!resp || !resp.ok) {
      throw new GeocodeError('http', `Census geocoder HTTP ${resp ? resp.status : 'no response'}`, {
        status: resp ? resp.status : 0,
      });
    }
    try {
      data = await resp.json();
    } catch (err) {
      if (controller.signal.aborted) {
        throw new GeocodeError('timeout', `Census geocoder timed out after ${timeoutMs} ms`);
      }
      throw new GeocodeError('bad_response', 'Census geocoder returned unreadable JSON', { cause: err });
    }
  } finally {
    clearTimeout(timer);
  }

  // No-match returns HTTP 200 with an empty addressMatches array. Anything without
  // that array (e.g. a 200 carrying {errors}) is a service problem, not a miss.
  const matches = data && data.result && data.result.addressMatches;
  if (!Array.isArray(matches)) {
    throw new GeocodeError('bad_response', 'Census geocoder response had no addressMatches');
  }
  if (matches.length === 0) return null;

  // The Census can return the same street in more than one state (verified 2026-09-15:
  // "200 W Broadway, Long Beach" returns Long Beach NY first and Long Beach CA second).
  // Taking matches[0] blindly told a homeowner inside the service area that they were
  // outside it. We only serve LA and Orange County, so prefer a California match.
  const m = matches.find((c) => stateOf(c) === 'CA') || matches[0];
  const lon = Number(m && m.coordinates && m.coordinates.x);
  const lat = Number(m && m.coordinates && m.coordinates.y);
  // A match we cannot use is a malformed service response, not a bad address —
  // returning null here would tell the visitor "we couldn't find that address"
  // for a problem that is entirely ours.
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) {
    throw new GeocodeError('bad_response', 'Census geocoder match had no usable coordinates');
  }

  const counties = m.geographies && m.geographies.Counties;
  const county = Array.isArray(counties) ? counties[0] : null;

  return {
    matchedAddress: m.matchedAddress || null,
    lon,
    lat,
    county: (county && county.NAME) || null, // e.g. "Los Angeles County"
    countyFips5:
      (county && (county.GEOID || (county.STATE && county.COUNTY && county.STATE + county.COUNTY))) || null,
    state: stateOf(m),
  };
}

function stateOf(match) {
  return (
    (match && match.addressComponents && match.addressComponents.state) ||
    (match &&
      match.geographies &&
      match.geographies.States &&
      match.geographies.States[0] &&
      match.geographies.States[0].STUSAB) ||
    null
  );
}

// HTTP 400 whose body names the address as the problem (verified live 2026-09-15:
// a 200-character string -> 400 {"errors":["Address cannot be empty and cannot
// exceed 100 characters"]}). Any other 400 stays an error.
async function isAddressRejection(resp) {
  try {
    const body = await resp.json();
    return Array.isArray(body && body.errors) && body.errors.some((e) => /address/i.test(String(e)));
  } catch {
    return false;
  }
}
