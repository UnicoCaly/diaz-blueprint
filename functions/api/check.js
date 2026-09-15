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
 *
 * BILINGUAL (2026-09-15, audit decision B2): the caller sends `lang` in the body
 * (or ?lang=), 'es' or 'en'. English is the default and the fallback. The lookup
 * -stage copy lives in the LOOKUP_COPY table below; the verdict copy lives in
 * shared/rules.js. Every response echoes the language it answered in.
 */
import { geocodeAddress } from '../../shared/geocode.js';
import { lookupLAParcel, lookupOCParcel } from '../../shared/parcels.js';
import { evaluate, lookResult, normalizeLang } from '../../shared/rules.js';

// The US Census geocoder's own hard limit on the address string it will accept.
export const GEOCODE_MAX_CHARS = 100;

export const LOOKUP_REASONS = Object.freeze([
  'geocode_miss',
  'geocode_error',
  'outside_coverage',
  'parcel_miss',
  'parcel_error',
]);

/* Lookup-stage copy, parallel tables. Same honesty rules as rules.js: an outage is
   never blamed on the visitor's address, and every path still reaches a person. */
const LOOKUP_COPY = {
  en: {
    geocode_error:
      'Our address lookup isn’t answering right now. That’s on our side, not your address. Try again in a minute, or call us and we’ll read the lot by hand.',
    geocode_miss:
      'We couldn’t pin down this address automatically. Adding the city usually fixes it; new builds and small typos can also trip the lookup. It doesn’t mean you can’t build.',
    outside_coverage:
      'This address is outside Los Angeles and Orange Counties, where our Lot Check reads county records automatically. We still serve a wide area — let’s talk it through.',
    parcel_error:
      'We found your address, but the county records service didn’t answer just now. Try again in a minute — or a look by hand is free.',
    parcel_miss:
      'We found your address but couldn’t read the parcel record automatically. That’s common with newer parcels — and a look by hand is free.',
    factLot: 'sq ft lot',
    factLotEstimated: 'sq ft lot (estimated)',
    factUse: 'land use on file',
    use: {
      single_family: 'Single-family',
      multi_family: 'Multi-family',
      residential_other: 'Residential',
      commercial: 'Commercial',
      vacant: 'Vacant',
    },
    locale: 'en-US',
  },
  es: {
    geocode_error:
      'Nuestra búsqueda de direcciones no está respondiendo en este momento. Eso es de nuestro lado, no de su dirección. Intente otra vez en un minuto, o llámenos y revisamos el terreno a mano.',
    geocode_miss:
      'No pudimos ubicar esta dirección automáticamente. Agregar la ciudad casi siempre lo arregla; las casas nuevas y los errores de dedo también confunden la búsqueda. Esto no quiere decir que usted no pueda construir.',
    outside_coverage:
      'Esta dirección queda fuera de los condados de Los Angeles y Orange, que es donde el Lot Check lee los registros del condado automáticamente. Aun así atendemos un área amplia; hablemos.',
    parcel_error:
      'Encontramos su dirección, pero el servicio de registros del condado no respondió en este momento. Intente otra vez en un minuto, o una revisión a mano es gratis.',
    parcel_miss:
      'Encontramos su dirección pero no pudimos leer el registro del lote automáticamente. Eso es común con lotes nuevos, y una revisión a mano es gratis.',
    factLot: 'pies cuadrados de lote',
    factLotEstimated: 'pies cuadrados de lote (estimado)',
    factUse: 'uso del suelo en el registro',
    // Every classification the parcel lookups can produce has a Spanish label, so a
    // Spanish card never falls back to the county's own English use description
    // ("Government Parcel") in the middle of an otherwise Spanish result.
    use: {
      single_family: 'Casa de una familia',
      multi_family: 'Varias unidades',
      residential_other: 'Residencial',
      commercial: 'Comercial',
      vacant: 'Baldío',
      other: 'Otro uso, no residencial',
      unknown: 'Sin clasificar en el registro',
    },
    locale: 'es-MX',
  },
};

function lookupCopy(lang) {
  return LOOKUP_COPY[normalizeLang(lang)] || LOOKUP_COPY.en;
}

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
  // Language: body first, then ?lang= on the request URL. Unknown values -> 'en'.
  let queryLang = '';
  try {
    queryLang = new URL(request.url).searchParams.get('lang') || '';
  } catch {
    queryLang = '';
  }
  const lang = normalizeLang((body && body.lang) || queryLang);

  if (!address) {
    return json(
      { ok: false, lang, message: lang === 'es' ? 'Escriba una dirección, por favor.' : 'Please enter an address.' },
      400
    );
  }

  return json(await checkAddress(address, DEFAULT_DEPS, lang));
}

/**
 * The whole check for one address, as the JSON body /api/check returns. Lookups
 * are injectable so tests can stub them.
 * @param {string} address  already trimmed and clamped
 * @param {{geocodeAddress:Function, lookupLAParcel:Function, lookupOCParcel:Function}} [deps]
 * @param {'en'|'es'} [lang]
 */
export async function checkAddress(address, deps = DEFAULT_DEPS, lang = 'en') {
  const L = normalizeLang(lang);
  const T = lookupCopy(L);

  // 1) Geocode. null = no match; a rejection = the lookup itself failed.
  // The Census geocoder rejects anything over 100 characters outright (HTTP 400,
  // which reads back as a plain miss), and its advice for a miss is "add the city"
  // — exactly the wrong thing to tell someone whose address is already too long.
  // Both inputs carry maxlength="100", so this only catches a pasted or scripted
  // over-long string: geocode the first 100 characters, which is where the street
  // and city live, and keep the visitor's full text for the card and the lead.
  let geo;
  try {
    geo = await deps.geocodeAddress(clean(address, GEOCODE_MAX_CHARS));
  } catch {
    return lookCard(address, '', [T.geocode_error], 'geocode_error', L);
  }
  if (!geo) {
    return lookCard(address, '', [T.geocode_miss], 'geocode_miss', L);
  }

  const county = normalizeCounty(geo); // 'LA' | 'OC' | null
  const countyDisplay = geo.county ? geo.county.replace(/\s*County$/i, '') : '';
  const matched = geo.matchedAddress || address;
  const houseNo = (matched.match(/^\s*(\d+)/) || [])[1] || null; // disambiguates buffered hits

  // 2) Coverage: we read county records automatically only for LA + OC.
  if (geo.state !== 'CA' || !county) {
    return lookCard(matched, countyDisplay, [T.outside_coverage], 'outside_coverage', L);
  }

  // 3) Parcel. null = no record at this point; a rejection = the service failed.
  let parcel;
  try {
    parcel =
      county === 'LA'
        ? await deps.lookupLAParcel(geo.lon, geo.lat, { houseNo })
        : await deps.lookupOCParcel(geo.lon, geo.lat, { houseNo });
  } catch {
    return lookCard(matched, countyDisplay, [T.parcel_error], 'parcel_error', L);
  }

  if (!parcel) {
    return lookCard(matched, countyDisplay, [T.parcel_miss], 'parcel_miss', L);
  }

  // 4) Evaluate. The parcel object already carries the fields the engine needs.
  const r = evaluate(parcel, L);

  // 5) Shape the result card exactly as public/app.js renders it.
  return {
    ok: true,
    lang: L,
    verdict: r.verdict,
    reason: r.reason,
    matchedAddress: parcel.parcelAddress || matched,
    county: countyDisplay,
    headline: r.headline,
    facts: buildFacts(parcel, L),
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

function buildFacts(parcel, lang) {
  const T = lookupCopy(lang);
  const facts = [];
  if (Number.isFinite(parcel.lotSqft)) {
    facts.push({
      num: Math.round(parcel.lotSqft).toLocaleString(T.locale),
      label: parcel.county === 'OC' ? T.factLotEstimated : T.factLot,
    });
  }
  const use = prettyUse(parcel, lang);
  if (use) facts.push({ num: use, label: T.factUse });
  return facts;
}

function prettyUse(parcel, lang) {
  const T = lookupCopy(lang);
  if (parcel.county === 'OC') {
    // OC has no use code; report the residential signal honestly or stay silent.
    return parcel.hasDwelling ? T.use.residential_other : null;
  }
  // In Spanish, prefer our own translated label over the county's raw English
  // use description; fall back to the raw text only when we can't classify.
  if (normalizeLang(lang) === 'es') return T.use[parcel.classification] || parcel.useDesc || null;
  return parcel.useDesc || T.use[parcel.classification] || null;
}

// A "Needs a Closer Look" card: no ADU verdict, just an honest explanation and the
// phone path. The rules engine owns the disclaimer + next-step copy; we pass the
// context-specific headline (notes[0]) and any extra notes through lookResult.
function lookCard(matchedAddress, county, notes, reason, lang = 'en') {
  const r = lookResult(notes[0], notes.slice(1), reason, lang);
  return {
    ok: true,
    lang: r.lang,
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
