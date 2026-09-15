/**
 * POST /api/check — the Lot Check feasibility endpoint.
 *
 * Flow: address -> geocode (US Census) -> parcel (LA Assessor / OC OCPW) ->
 * rules engine (CA ADU law) -> a hedged, plain-English result card.
 *
 * Honesty guardrail (see README): no dead ends — a missed address gets an inline
 * fix-it prompt that still ends at the phone number; results are never gated.
 * Every lookup outcome is still a 200 "Needs a Closer Look" card with the phone
 * path (never an error page, never a definitive yes/no), and every card carries a
 * `reason` so the page and analytics can tell outcomes apart:
 *   geocode_miss      the geocoder found no match (the page shows a fix-it prompt)
 *   geocode_error     the geocoder didn't answer (the page shows an outage prompt)
 *   outside_coverage  a real address outside LA / OC
 *   parcel_miss       no parcel record at the matched point
 *   parcel_error      the county parcel service didn't answer
 *   evaluated | non_residential | no_dwelling | unclassified   from shared/rules.js
 */
import { geocodeAddress } from '../../shared/geocode.js';
import { lookupLAParcel, lookupOCParcel } from '../../shared/parcels.js';
import { evaluate, lookResult } from '../../shared/rules.js';

export const LOOKUP_REASONS = Object.freeze([
  'geocode_miss',
  'geocode_error',
  'outside_coverage',
  'parcel_miss',
  'parcel_error',
]);

const DEFAULT_DEPS = { geocodeAddress, lookupLAParcel, lookupOCParcel };

export async function onRequestPost(context) {
  const { request } = context;

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, message: 'Invalid request.' }, 400);
  }

  const address = clean(body && body.address, 200);
  if (!address) return json({ ok: false, message: 'Please enter an address.' }, 400);

  return json(await checkAddress(address));
}

/**
 * The whole check for one address, as the JSON body /api/check returns. Lookups
 * are injectable so tests can stub them.
 * @param {string} address  already trimmed and clamped
 * @param {{geocodeAddress:Function, lookupLAParcel:Function, lookupOCParcel:Function}} [deps]
 */
export async function checkAddress(address, deps = DEFAULT_DEPS) {
  // 1) Geocode. null = no match; a rejection = the lookup itself failed.
  let geo;
  try {
    geo = await deps.geocodeAddress(address);
  } catch {
    return lookCard(
      address,
      '',
      [
        'Our address lookup isn’t answering right now. That’s on our side, not your address. Try again in a minute, or call us and we’ll read the lot by hand.',
      ],
      'geocode_error'
    );
  }
  if (!geo) {
    return lookCard(
      address,
      '',
      [
        'We couldn’t pin down this address automatically. Adding the city usually fixes it; new builds and small typos can also trip the lookup. It doesn’t mean you can’t build.',
      ],
      'geocode_miss'
    );
  }

  const county = normalizeCounty(geo); // 'LA' | 'OC' | null
  const countyDisplay = geo.county ? geo.county.replace(/\s*County$/i, '') : '';
  const matched = geo.matchedAddress || address;
  const houseNo = (matched.match(/^\s*(\d+)/) || [])[1] || null; // disambiguates buffered hits

  // 2) Coverage: we read county records automatically only for LA + OC.
  if (geo.state !== 'CA' || !county) {
    return lookCard(
      matched,
      countyDisplay,
      [
        'This address is outside Los Angeles and Orange Counties, where our Lot Check reads county records automatically. We still serve a wide area — let’s talk it through.',
      ],
      'outside_coverage'
    );
  }

  // 3) Parcel. null = no record at this point; a rejection = the service failed.
  let parcel;
  try {
    parcel =
      county === 'LA'
        ? await deps.lookupLAParcel(geo.lon, geo.lat, { houseNo })
        : await deps.lookupOCParcel(geo.lon, geo.lat, { houseNo });
  } catch {
    return lookCard(
      matched,
      countyDisplay,
      [
        'We found your address, but the county records service didn’t answer just now. Try again in a minute — or a look by hand is free.',
      ],
      'parcel_error'
    );
  }

  if (!parcel) {
    return lookCard(
      matched,
      countyDisplay,
      [
        'We found your address but couldn’t read the parcel record automatically. That’s common with newer parcels — and a look by hand is free.',
      ],
      'parcel_miss'
    );
  }

  // 4) Evaluate. The parcel object already carries the fields the engine needs.
  const r = evaluate(parcel);

  // 5) Shape the result card exactly as public/app.js renders it.
  return {
    ok: true,
    verdict: r.verdict,
    reason: r.reason,
    matchedAddress: parcel.parcelAddress || matched,
    county: countyDisplay,
    headline: r.headline,
    facts: buildFacts(parcel),
    types: r.types,
    costs: r.costs,
    notes: r.notes,
    nextStep: r.nextStep,
  };
}

// LA = FIPS 06037, OC = 06059; fall back to the name if FIPS is missing.
function normalizeCounty(geo) {
  if (geo.countyFips5 === '06037') return 'LA';
  if (geo.countyFips5 === '06059') return 'OC';
  const name = (geo.county || '').toLowerCase();
  if (name.includes('los angeles')) return 'LA';
  if (name.includes('orange')) return 'OC';
  return null;
}

function buildFacts(parcel) {
  const facts = [];
  if (Number.isFinite(parcel.lotSqft)) {
    facts.push({
      num: Math.round(parcel.lotSqft).toLocaleString('en-US'),
      label: parcel.county === 'OC' ? 'sq ft lot (estimated)' : 'sq ft lot',
    });
  }
  const use = prettyUse(parcel);
  if (use) facts.push({ num: use, label: 'land use on file' });
  return facts;
}

const USE_LABELS = {
  single_family: 'Single-family',
  multi_family: 'Multi-family',
  residential_other: 'Residential',
  commercial: 'Commercial',
  vacant: 'Vacant',
};

function prettyUse(parcel) {
  if (parcel.county === 'OC') {
    // OC has no use code; report the residential signal honestly or stay silent.
    return parcel.hasDwelling ? 'Residential' : null;
  }
  return parcel.useDesc || USE_LABELS[parcel.classification] || null;
}

// A "Needs a Closer Look" card: no ADU verdict, just an honest explanation and the
// phone path. The rules engine owns the disclaimer + next-step copy; we pass the
// context-specific headline (notes[0]) and any extra notes through lookResult.
function lookCard(matchedAddress, county, notes, reason) {
  const r = lookResult(notes[0], notes.slice(1), reason);
  return {
    ok: true,
    verdict: 'look',
    reason: r.reason,
    matchedAddress,
    county,
    headline: r.headline,
    facts: [],
    types: [],
    costs: [],
    notes: r.notes,
    nextStep: r.nextStep,
  };
}

function clean(v, max) {
  return String(v == null ? '' : v).trim().slice(0, max);
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
