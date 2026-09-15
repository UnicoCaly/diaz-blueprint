/**
 * DBP Lot Check — ADU feasibility rules engine (pure, unit-testable).
 *
 * California STATEWIDE ADU law, Gov. Code §§66310–66342 (recodified by SB 477;
 * current as of 2026, incl. AB 1154 / SB 1211 / SB 543). State law is a FLOOR —
 * cities may be more permissive, never less. So statewide minimums are stated as
 * guaranteed; anything a city controls is hedged.
 *
 * HONESTY GUARDRAIL (do not remove — see README):
 *   - The verdict is always "likely" / "probable". Never a definitive yes/no — an
 *     automated check can't see easements, fire zones, overlays, HOA rules, or the
 *     counter.
 *   - Anything unusual (commercial, vacant, unknown) falls through to "look"
 *     (Needs a Closer Look) + a human/phone path. Never a denial.
 *   - No dead ends — a missed address gets an inline fix-it prompt that still
 *     ends at the phone number; results are never gated.
 *   - No promised approvals, no guarantees, no invented numbers.
 *
 * BILINGUAL (2026-09-15, audit decision B2): every visitor-facing string lives in
 * a parallel table keyed by language — COPY.en / COPY.es. English is the default
 * and the fallback; Spanish is written, not machine-translated, in usted form.
 * Spanish copy avoids "garantiz*" entirely: the statutory floors are stated as
 * what a city "no puede bloquear", which is both accurate and unmistakably not a
 * promise from the firm.
 *
 * evaluate(facts, lang) -> { verdict, reason, headline, types, costs, notes, nextStep }
 *   in the exact shape public/app.js renders. `facts` is produced by check.js
 *   from county parcel data.
 */

export const ADU_RULES = {
  detached: {
    guaranteedMinSqft: 800, // §66321(b)(3) — city standards can't preclude this
    maxHeightFt: 16, // §66321(b)(4)(A) — a floor on city height limits, not a ceiling (18 ft near major transit, +2 ft roof pitch)
    sideRearSetbackFt: 4, // §66321(b)(3)
    sizeFloorStudioOr1BR: 850, // §66321(b)(2)(A) — a flat max-sqft cap can't go below
    sizeFloor2PlusBR: 1000, // §66321(b)(2)(B)
    commonLocalMaxSqft: 1200, // LOCAL-VARIABLE — common cap, not a state mandate
  },
  attached: {
    guaranteedMinSqft: 800, // §66321(b)(3) — a %-of-home, FAR or coverage cap can't block 800 sqft w/ 4-ft side/rear setbacks
    cityCapPctOfPrimary: 50, // §66314(d)(4) — state max (§66315) and no-ordinance default; floor under it is 800, not 850/1,000 (HCD Brentwood letter 2025-10-15)
  },
  jadu: {
    maxSqft: 500, // §66333
    ownerOccupancyOnlyIfSharedBath: true, // AB 1154, eff. 2026
  },
  conversion: {
    noSetback: true, // §66323(a)(1)
    exemptFromLotLimits: true, // exempt from FAR / coverage / min-lot-size
  },
  multifamily: {
    conversionMinUnits: 1, // §66323(a)(3)
    conversionPctOfUnits: 25,
    detachedMaxExisting: 8, // §66323(a)(4), SB 1211 (was 2)
  },
  approval: { ministerial: true, reviewDays: 60 }, // §66317
};

/** Languages the engine speaks. English is the default and the fallback. */
export const LANGS = Object.freeze(['en', 'es']);

/** Normalize anything ('es-MX', 'ES', undefined) to a supported language code. */
export function normalizeLang(lang) {
  const l = String(lang || '').toLowerCase();
  return l.startsWith('es') ? 'es' : 'en';
}

/* ---------------------------------------------------------------------------
   PARALLEL STRING TABLES. Add a language by adding a key here — no render code
   changes. Spanish register: usted, warm and plain, the way a Lynwood neighbor
   who runs a drafting office would say it. "pies cuadrados", never "sq ft".
   --------------------------------------------------------------------------- */

const COPY = {
  en: {
    disclaimer:
      'This is an automated first look at public county records and California ADU law — not a permit or a final zoning decision. Your city sets the final rules at plan check.',
    types: {
      detached: {
        name: 'Detached ADU',
        status: 'eligible',
        note: 'A standalone unit in the yard. State law guarantees at least 800 sq ft; many cities allow up to about 1,200.',
      },
      attached: {
        name: 'Attached ADU',
        status: 'eligible',
        note: 'Built onto your house. A city can cap it at half your home’s size. But state law won’t let that cap go below 800 sq ft.',
      },
      conversion: {
        name: 'Garage or space conversion',
        status: 'eligible',
        note: 'Convert an existing garage or part of the house. Usually the simplest path — no added setbacks, and no replacement parking required.',
      },
      jadu: {
        name: 'Junior ADU (JADU)',
        status: 'eligible',
        note: 'Up to 500 sq ft inside your home’s walls. Owner-occupancy only applies if it shares a bathroom with the main house.',
      },
      mfConversion: {
        name: 'Convert non-livable space',
        status: 'eligible',
        note: 'State law lets you turn storage, boiler rooms, or garages into at least one unit — up to 25% of your existing units.',
      },
      mfDetached: {
        name: 'Detached ADUs (up to 8)',
        status: 'eligible',
        note: 'On a lot with existing units, you can add up to eight detached ADUs, capped at your current unit count.',
      },
    },
    costs: {
      conversion: { name: 'Garage / space conversion', range: '$100K–$200K', note: 'usually the lowest-cost path' },
      attached: { name: 'Attached ADU', range: '$150K–$300K' },
      detached: { name: 'Detached ADU', range: '$200K–$400K+', note: 'varies most with size and finishes' },
    },
    nextStep: {
      yes:
        'Your next step is a permit-ready plan set — the part we handle, and we’re the firm that gets plans through, even the ones another designer couldn’t finish. Leave your name and number and Margarita’s team will call you back, in English or Spanish.',
      conditions:
        'Your next step is a quick look at the specifics for your lot and city, then a permit-ready plan set. Leave your name and number and Margarita’s team will call you back, in English or Spanish.',
      look:
        'Margarita’s team can read this lot by hand, the way we have since 1991. Leave your number and we’ll call you back, in English or Spanish. No pressure either way.',
    },
    headline: {
      nonResidential:
        'County records show this parcel as non-residential, so the usual residential ADU rules don’t clearly apply. That doesn’t mean nothing can be done here — it means it’s worth a real look.',
      noDwelling:
        'This looks like vacant land with no home on record. ADUs are tied to a primary residence — but you can often build a house and an ADU together, and that’s a plan worth drawing properly.',
      multiFamily:
        'You’re likely looking at a multi-unit property — and California now allows a lot here: converting non-livable space into units, plus up to eight detached ADUs (capped at your current unit count). The right mix takes a real look.',
      unclassified:
        'We couldn’t classify this lot cleanly from the county record. That happens with newer parcels and unusual records — and it doesn’t mean you can’t build.',
      lowConfidence:
        'Your lot looks like a good candidate for an ADU. Orange County’s public records don’t confirm land use the way we’d like, so a quick human check makes the verdict solid.',
      yes:
        'Good news — your lot looks like a strong candidate for an ADU. California’s statewide rules are on your side here.',
    },
    note: {
      nonResidential: 'If this is actually a home and the records are out of date, tell us and we’ll read the lot ourselves.',
      noDwelling: 'If there’s already a home here that the records are missing, let us know and we’ll take a closer look.',
      multiFamily: 'On multifamily lots the conversion and detached allowances can stack, so there’s often more capacity than owners expect.',
      smallLot:
        'Your lot is on the smaller side, so a garage conversion or a junior ADU is often the most realistic path — though state law still protects an 800 sq ft detached unit, if it fits with 4-foot side and rear setbacks.',
      jaduOwnerOccupancy: 'A junior ADU may require you to live on-site only if it shares a bathroom with the main house (2026 rule).',
    },
  },

  es: {
    disclaimer:
      'Esta es una primera revisión automática de los registros públicos del condado y de la ley de ADU de California. No es un permiso ni una decisión final de zonificación. Su ciudad pone las reglas finales cuando revisa los planos.',
    types: {
      detached: {
        name: 'ADU separada',
        status: 'eligible',
        note: 'Una casita independiente en el patio. Por ley del estado, su ciudad no puede bloquear una unidad de al menos 800 pies cuadrados; muchas ciudades permiten hasta unos 1,200.',
      },
      attached: {
        name: 'ADU pegada a la casa',
        status: 'eligible',
        note: 'Construida pegada a su casa. La ciudad puede limitarla a la mitad del tamaño de su casa, pero la ley del estado no deja que ese límite baje de 800 pies cuadrados.',
      },
      conversion: {
        name: 'Conversión del garaje o de un espacio',
        status: 'eligible',
        note: 'Convertir el garaje o una parte de la casa. Casi siempre es el camino más sencillo: no pide separaciones nuevas y no le exigen reponer el estacionamiento.',
      },
      jadu: {
        name: 'JADU (unidad junior)',
        status: 'eligible',
        note: 'Una JADU es una unidad chica, de hasta 500 pies cuadrados, dentro de las paredes de su casa. Le piden vivir en la propiedad solo si comparte el baño con la casa principal.',
      },
      mfConversion: {
        name: 'Convertir espacio no habitable',
        status: 'eligible',
        note: 'La ley del estado deja convertir bodegas, cuartos de máquinas o garajes en por lo menos una unidad, hasta el 25% de las unidades que ya tiene.',
      },
      mfDetached: {
        name: 'ADU separadas (hasta 8)',
        status: 'eligible',
        note: 'En un lote con unidades existentes puede agregar hasta ocho ADU separadas, sin pasar del número de unidades que tiene hoy.',
      },
    },
    costs: {
      conversion: { name: 'Conversión de garaje o espacio', range: '$100K–$200K', note: 'casi siempre el camino más económico' },
      attached: { name: 'ADU pegada a la casa', range: '$150K–$300K' },
      detached: { name: 'ADU separada', range: '$200K–$400K+', note: 'lo que más lo mueve es el tamaño y los acabados' },
    },
    nextStep: {
      yes:
        'Su siguiente paso es un juego de planos listo para permiso. Esa es la parte que nosotros hacemos, y somos la oficina que saca los planos adelante, hasta los que otro dibujante no pudo terminar. Deje su nombre y su teléfono y el equipo de Margarita le llama, en español o en inglés.',
      conditions:
        'Su siguiente paso es revisar los detalles de su terreno y de su ciudad, y después un juego de planos listo para permiso. Deje su nombre y su teléfono y el equipo de Margarita le llama, en español o en inglés.',
      look:
        'El equipo de Margarita puede revisar este terreno a mano, como lo hacemos desde 1991. Deje su teléfono y le llamamos, en español o en inglés. Sin compromiso.',
    },
    headline: {
      nonResidential:
        'Los registros del condado muestran esta propiedad como no residencial, así que las reglas normales de ADU para casas no aplican con claridad. Eso no quiere decir que aquí no se pueda hacer nada; quiere decir que vale la pena revisarlo en persona.',
      noDwelling:
        'Esto se ve como terreno baldío, sin casa en el registro. Una ADU va unida a una casa principal, pero muchas veces se puede construir la casa y la casita juntas, y ese es un plano que vale la pena dibujar bien.',
      multiFamily:
        'Es probable que esta sea una propiedad de varias unidades, y California ahora permite bastante aquí: convertir espacios que no son habitables en unidades, más hasta ocho ADU separadas, sin pasar del número de unidades que ya tiene. La combinación correcta necesita una revisión de verdad.',
      unclassified:
        'No pudimos clasificar este terreno con claridad en el registro del condado. Eso pasa con lotes nuevos y con registros poco comunes, y no quiere decir que usted no pueda construir.',
      lowConfidence:
        'Es probable que su terreno sirva para una ADU. Los registros públicos del condado de Orange no confirman el uso del suelo como quisiéramos, así que una revisión rápida por una persona deja el resultado firme.',
      yes:
        'Buenas noticias: es probable que su terreno sirva para una ADU. Se ve como un candidato fuerte, y las reglas del estado de California están de su lado aquí.',
    },
    note: {
      nonResidential: 'Si en realidad esto es una casa y el registro está atrasado, díganos y nosotros revisamos el terreno.',
      noDwelling: 'Si aquí ya hay una casa y el registro no la tiene, avísenos y lo revisamos de cerca.',
      multiFamily: 'En propiedades de varias unidades, lo de la conversión y lo de las ADU separadas se puede juntar, así que muchas veces hay más capacidad de la que los dueños esperan.',
      smallLot:
        'Su terreno es de los chicos, así que convertir el garaje o hacer una JADU casi siempre es el camino más realista. Aun así, la ley del estado protege una unidad separada de 800 pies cuadrados, si cabe con 4 pies de separación a los lados y atrás.',
      jaduOwnerOccupancy: 'Con una JADU le pueden exigir que usted viva en la propiedad, pero solo si comparte el baño con la casa principal (regla de 2026).',
    },
  },
};

/** The string table for a language, with English as the fallback. */
export function copyFor(lang) {
  return COPY[normalizeLang(lang)] || COPY.en;
}

/**
 * Why a card came out the way it did — for analytics and for the front end, which
 * treats some outcomes differently (see check.js for the lookup-side reasons).
 * Engine reasons: 'evaluated' (a real verdict from parcel facts), 'non_residential',
 * 'no_dwelling', 'unclassified'.
 */
export const ENGINE_REASONS = Object.freeze(['evaluated', 'non_residential', 'no_dwelling', 'unclassified']);

function result(verdict, { headline, types = [], costs = [], notes = [], nextStep, reason = 'evaluated', lang = 'en' }) {
  return {
    verdict,
    reason,
    lang: normalizeLang(lang),
    headline,
    types,
    costs,
    notes: [...notes, copyFor(lang).disclaimer],
    nextStep,
  };
}

/**
 * Build a "Needs a Closer Look" result with a context-specific headline. Exported
 * so the orchestrator can produce geocode/coverage/parcel-miss cards that share
 * the engine's disclaimer and phone-path copy. (Keeps all copy in one place.)
 * The caller supplies an already-localized headline/notes; `lang` picks the
 * matching disclaimer and next-step copy.
 */
export function lookResult(headline, extraNotes = [], reason = 'unclassified', lang = 'en') {
  return result('look', { headline, notes: extraNotes, nextStep: copyFor(lang).nextStep.look, reason, lang });
}

/**
 * @param {object} facts
 * @param {'LA'|'OC'|null} facts.county
 * @param {'single_family'|'multi_family'|'residential_other'|'commercial'|'vacant'|'other'|'unknown'} facts.classification
 * @param {number|null} facts.lotSqft
 * @param {boolean|null} facts.hasDwelling
 * @param {'high'|'low'} facts.dataConfidence   // OC has no use code -> 'low'
 * @param {number|null} [facts.units]
 * @param {'en'|'es'} [lang]  visitor's language; anything unknown falls back to English
 */
export function evaluate(facts, lang = 'en') {
  const f = facts || {};
  const L = normalizeLang(lang);
  const C = copyFor(L);
  const cls = f.classification || 'unknown';
  const lotSqft = Number.isFinite(f.lotSqft) ? f.lotSqft : null;
  const lowConfidence = f.dataConfidence === 'low';

  // --- Non-residential: out of the residential ADU lane. Hand to a human. ---
  if (cls === 'commercial' || cls === 'other') {
    return lookResult(C.headline.nonResidential, [C.note.nonResidential], 'non_residential', L);
  }

  // --- Vacant / no primary dwelling: ADUs are tied to a primary residence. ---
  if (cls === 'vacant' || f.hasDwelling === false) {
    return lookResult(C.headline.noDwelling, [C.note.noDwelling], 'no_dwelling', L);
  }

  // --- Multifamily: a lot is possible, but the mix needs a real look. ---
  if (cls === 'multi_family') {
    return result('conditions', {
      headline: C.headline.multiFamily,
      types: [C.types.mfConversion, C.types.mfDetached],
      costs: [C.costs.conversion, C.costs.detached],
      notes: [C.note.multiFamily],
      nextStep: C.nextStep.conditions,
      lang: L,
    });
  }

  // --- Unknown / unclassifiable residential: hedge to a human look. ---
  if (cls !== 'single_family' && cls !== 'residential_other') {
    return lookResult(C.headline.unclassified, [], 'unclassified', L);
  }

  // --- Single-family residential: the strong case. ---
  const types = [C.types.detached, C.types.attached, C.types.conversion, C.types.jadu];
  const costs = [C.costs.conversion, C.costs.attached, C.costs.detached];
  const notes = [];

  if (lotSqft != null && lotSqft < 2500) notes.push(C.note.smallLot);
  notes.push(C.note.jaduOwnerOccupancy);

  if (lowConfidence) {
    // Orange County: residential by the bedroom signal, but no use code to confirm.
    return result('conditions', {
      headline: C.headline.lowConfidence,
      types,
      costs,
      notes,
      nextStep: C.nextStep.conditions,
      lang: L,
    });
  }

  return result('yes', {
    headline: C.headline.yes,
    types,
    costs,
    notes,
    nextStep: C.nextStep.yes,
    lang: L,
  });
}
