/* Diaz Blueprint — Lot Check frontend
   Feasibility: POSTs to /api/check (Cloudflare Pages Function, live county data).
   Leads (callback / handbook / pro): POST to Formspree via submitLead() — set
   FORMSPREE_ENDPOINT below. Until it's set, submitLead resolves ok:false so the
   page honestly routes to the phone instead of faking a captured lead.
   Qualification is never a gate: goal chips sit by the hero form, the owner
   question fills the loading wait, timeline is asked on the result card. All
   answers are optional and ride along with the lead payload.
   No dead ends — a missed address gets an inline fix-it prompt that still ends
   at the phone number; results are never gated. /api/check sends a `reason`;
   geocode_miss / geocode_error show the prompt at the form that was used, every
   other reason renders the result card.

   BILINGUAL (2026-09-15, audit decision B2): one script serves / and /es/. LANG
   comes from <html lang>, is sent to /api/check, rides along with every lead and
   every GA event, and picks the STRINGS table below. English is the default and
   the fallback for any id a language is missing. */

(function () {
  const resultsSection = document.getElementById('results');
  const loadingEl = document.getElementById('results-loading');
  const loadingStep = document.getElementById('loading-step');
  const loadingQ = document.getElementById('loading-q');
  const cardEl = document.getElementById('results-card');

  // The page's language decides every string, the /api/check request, the lead
  // payload and the GA lang parameter. Anything that isn't Spanish is English.
  const LANG = (function () {
    const l = (document.documentElement.getAttribute('lang') || 'en').toLowerCase();
    return l.indexOf('es') === 0 ? 'es' : 'en';
  })();

  /* ---------- Sticky-header offset for scrolled-to targets ----------
     scroll-margin-top on #results / #pro-lane has to clear the sticky header, and
     the header's height is not a constant: it changes with width, with zoom, with
     the visitor's font size, and it changed under us when the language switch was
     added (68px -> 120px on phones), which left the top 40px of the result card —
     including the "Check a different address" link — sliced in half behind the
     header. Measure the header instead of guessing. styles.css keeps hard-coded
     per-breakpoint fallbacks for the no-JS case. */
  const HEADER_CLEARANCE = 12; // breathing room between header and card top
  function syncHeaderOffset() {
    const hdr = document.querySelector('.dbp-header');
    if (!hdr) return;
    let stuck = true;
    try {
      const pos = window.getComputedStyle(hdr).position;
      stuck = pos === 'sticky' || pos === 'fixed';
    } catch (e) {}
    const h = stuck ? Math.ceil(hdr.getBoundingClientRect().height) : 0;
    document.documentElement.style.setProperty('--lc-header-offset', h + HEADER_CLEARANCE + 'px');
  }
  syncHeaderOffset();
  window.addEventListener('resize', syncHeaderOffset);
  window.addEventListener('orientationchange', syncHeaderOffset);

  // Every programmatic scroll to a header-covered target goes through this.
  function scrollToTarget(el) {
    if (!el) return;
    syncHeaderOffset();
    el.scrollIntoView({ behavior: SCROLL, block: 'start' });
  }

  /* ---------- UI strings — parallel tables, English is the fallback ----------
     Every string the visitor reads during or after a check lives here; render
     code reads them through t() / tHtml() only. {phone} becomes the tel: link
     (tHtml only). DBP voice both ways: no exclamation marks (and no "¡"), no
     superlatives, feasibility is always "likely" / "probable", never
     "garantizado", and every path ends at the phone number. Spanish is usted
     throughout, written and reviewed — not machine-translated. */
  const PHONE = { display: '323.566.8096', tel: '+13235668096' };
  const STRINGS = {
    en: {
      // Result-card chrome.
      verdict_label: 'YOUR LOT CHECK RESULT',
      verdict_yes: 'Likely Buildable',
      verdict_conditions: 'Likely Buildable — with conditions',
      verdict_look: 'Needs a Closer Look',
      county_fmt: '{county} County',
      recheck_link: 'Check a different address',
      sec_facts: 'Your lot, from county records',
      sec_types: 'What likely fits',
      sec_costs: 'Ballpark cost to build',
      sec_notes: 'Worth knowing',
      sec_next: 'Your next step',
      next_step_fallback: 'Call us and we’ll walk you through it — no pressure either way.',
      result_disclaimer:
        'The Lot Check is a feasibility estimate based on public county records and California state ADU law — not a permit or a zoning determination. Final requirements are set by your city during plan check.',
      // Loading. (The "Reading your lot…" heading is static page copy, per page.)
      loading_steps: [
        'Finding your parcel',
        'Reading lot size and land use',
        'Applying California ADU rules',
        'Putting your results in plain English',
      ],
      sr_loading: 'Reading your lot — results will appear below.',
      sr_result: 'Result ready: {title}.',
      sr_result_addr: 'Result ready: {title} for {address}.',
      owner_ack: 'Got it. Your answer will speak to that.',
      // Goal-tailored next-step lines (result card). Keys match the hero chips.
      goal_lines: {
        family: 'You said this is for family. If the lot holds it, we’ll talk about what keeps a parent close but comfortable — the kind of plan we’ve drawn since 1991.',
        kids: 'You said it’s for your grown kids. If the lot holds it, we’ll talk about a place that lets them stay in the neighborhood — close to family, with their own front door.',
        rental: 'You said rental income. We won’t promise a rent number — nobody honest can. We can tell you what’s likely buildable and what it likely costs; the rest is your math.',
        office: 'You said office or studio. Smaller footprints clear lot problems more often — worth an honest look at what your setbacks leave you.',
        legacy: 'You said it’s for the next generation. Drawn right and permitted, one property can carry two generations — worth doing on paper, the legal way.',
      },
      // Owner-status additions to the lead microcopy.
      owner_notes: {
        helping: 'Bring them into the call — we’ll talk with whoever the decision belongs to, in English or Spanish.',
        looking: 'Checking before you buy is the right order. We can read the lot before you’re locked in.',
      },
      // Verdict-tailored lead-ask line, directly above the call-back form.
      ask_yes: 'Your lot looks likely. The next step is a human read of the details — free, on the phone, before you spend anything.',
      ask_conditions: 'Conditions are where 35 years earns its keep. Ask us what your version of workable looks like — the call is free either way.',
      ask_look: 'An automated check can only go so far with this lot. A person can read it — free. And if the answer is no, you’ll have it before you’ve spent a dollar.',
      ask_outside_coverage: 'The tool only reads Los Angeles and Orange County records. A person can still help. Call us: {phone}.',
      // Inline prompts at the address form (no result card).
      // The worked example is the field's own placeholder address, so the page
      // teaches one format — and a visitor who copies it literally gets a normal
      // residential result, not the City Hall "Needs a Closer Look" card.
      fix_geocode_miss: 'We couldn’t find that address. Add the city, like 4321 Tweedy Blvd, South Gate, and try again. Or call us and we’ll look it up with you: {phone}.',
      // Also the message when /api/check itself fails, so it names no cause it
      // can't know — and it keeps the reassurance the API's own card carries.
      fix_geocode_error: 'Something on our side isn’t answering right now — that’s us, not your address. Try again in a minute, or call us: {phone}.',
      // Qualification chips on the result card.
      timeline_label: 'When would you want to start?',
      timeline_now: 'Ready now',
      timeline_year: 'Within a year',
      timeline_exploring: 'Just exploring',
      exploring_note: 'Exploring is fine. The handbook further down this page is made for that — and the number works whenever you’re ready.',
      callfor_label: 'Who should we call?',
      callfor_me: 'Call me — it’s my house',
      callfor_family: 'Call my son or daughter — they help me with these things',
      callfor_child: 'I’m the son or daughter — call me',
      callfor_note_family: 'We’ll tell them you asked us to look at the lot.',
      callfor_note_child: 'Good of you to help. We can talk with you, your parents, or both — in English or Spanish.',
      // Call-back form.
      cta_call: 'Call us: 323.566.8096',
      lead_name: 'Name',
      lead_phone: 'Phone number',
      lead_name_theirs: 'Their name',
      lead_phone_theirs: 'Their phone number',
      lead_name_yours: 'Your name',
      lead_phone_yours: 'Your phone number',
      lead_submit: 'Ask for the Honest Read — Free',
      lead_microcopy: 'Margarita’s team calls you back about this lot — in English or Spanish. If it doesn’t work, we’ll tell you that too. No list, no spam.',
      lead_fail: 'We couldn’t save your number just now, and we won’t pretend we did. Call us instead: {phone} — a real person answers, in English or Spanish.',
      lead_thanks: 'Got it. A real person will call you back — English or Spanish. If the honest answer is no, that’s the answer you’ll get. If it’s easier, call us Mon–Fri, 9–5: {phone}.',
      try_again: 'Try Again',
      // Handbook + pro lane.
      handbook_thanks_lead: 'Your handbook —',
      handbook_thanks_link: 'download it here',
      handbook_thanks_tail: 'That was the whole transaction.',
      handbook_fail: 'That didn’t save just now — call or text {phone} and we’ll get you the handbook another way.',
      pro_thanks: 'Got it — we’ll call you back to talk projects and pricing. If it’s faster, the line is {phone}.',
      pro_fail: 'We couldn’t save that just now, and we won’t pretend we did. Call {phone} and say you build — a real person answers.',
    },

    es: {
      verdict_label: 'SU RESULTADO DEL LOT CHECK',
      verdict_yes: 'Probablemente se puede construir',
      verdict_conditions: 'Probablemente se puede — con condiciones',
      verdict_look: 'Necesita una revisión más de cerca',
      county_fmt: 'Condado de {county}',
      recheck_link: 'Revisar otra dirección',
      sec_facts: 'Su lote, según los registros del condado',
      sec_types: 'Lo que es probable que quepa',
      sec_costs: 'Costo aproximado de construcción',
      sec_notes: 'Vale la pena saber',
      sec_next: 'Su siguiente paso',
      next_step_fallback: 'Llámenos y lo vemos con usted. Sin compromiso.',
      result_disclaimer:
        'El Lot Check es un cálculo de factibilidad basado en los registros públicos del condado y en la ley estatal de ADU de California. No es un permiso ni una decisión de zonificación. Su ciudad pone los requisitos finales cuando revisa los planos.',
      loading_steps: [
        'Buscando su lote',
        'Leyendo el tamaño del lote y el uso del suelo',
        'Aplicando las reglas de ADU de California',
        'Poniendo su resultado en palabras claras',
      ],
      sr_loading: 'Estamos leyendo su terreno. El resultado aparece abajo.',
      sr_result: 'Resultado listo: {title}.',
      sr_result_addr: 'Resultado listo: {title} para {address}.',
      owner_ack: 'Entendido. Lo tomamos en cuenta en su resultado.',
      goal_lines: {
        family: 'Usted dijo que es para la familia. Si el terreno lo permite, hablamos de lo que mantiene a su mamá o a su papá cerca y con su propio espacio, el tipo de plano que dibujamos desde 1991.',
        kids: 'Usted dijo que es para sus hijos ya grandes. Si el terreno lo permite, hablamos de un lugar que les deje quedarse en el barrio, cerca de la familia y con su propia puerta.',
        rental: 'Usted dijo renta. No le vamos a prometer una cantidad de renta; nadie honesto puede. Lo que sí podemos decirle es qué es probable que se pueda construir y cuánto cuesta más o menos. Lo demás son sus números.',
        office: 'Usted dijo oficina o estudio. Entre más chico el espacio, más seguido cabe sin pelearse con el lote, así que vale la pena ver con honestidad qué le dejan sus separaciones.',
        legacy: 'Usted dijo que es para la siguiente generación. Bien dibujada y con permiso, una sola propiedad puede sostener a dos generaciones. Vale la pena hacerlo en papel, por la vía legal.',
      },
      owner_notes: {
        helping: 'Inclúyalos en la llamada. Hablamos con quien le toque decidir, en español o en inglés.',
        looking: 'Revisar antes de comprar es el orden correcto. Podemos leer el terreno antes de que usted se comprometa.',
      },
      ask_yes: 'Es probable que su terreno sirva. El siguiente paso es que una persona lea los detalles, gratis, por teléfono, antes de que usted gaste nada.',
      ask_conditions: 'Las condiciones son donde se notan los 35 años. Pregúntenos qué sí se puede hacer en su lote. La llamada es gratis de todos modos.',
      ask_look: 'Una revisión automática solo llega hasta cierto punto con este terreno. Una persona sí lo puede leer, gratis. Y si la respuesta es no, la va a tener antes de gastar un dólar.',
      ask_outside_coverage: 'La herramienta solo lee los registros de los condados de Los Angeles y Orange. Una persona todavía le puede ayudar. Llámenos: {phone}.',
      fix_geocode_miss: 'No encontramos esa dirección. Agregue la ciudad, así: 4321 Tweedy Blvd, South Gate, y pruebe otra vez. O llámenos y la buscamos con usted: {phone}.',
      fix_geocode_error: 'Algo de nuestro lado no está respondiendo en este momento — es cosa nuestra, no de su dirección. Pruebe otra vez en un minuto, o llámenos: {phone}.',
      timeline_label: '¿Cuándo le gustaría empezar?',
      timeline_now: 'Listo ahora',
      timeline_year: 'Dentro de un año',
      timeline_exploring: 'Solo estoy viendo',
      exploring_note: 'Estar viendo está bien. El manual que está más abajo en esta página es justo para eso, y aquí estamos para cuando usted esté listo.',
      callfor_label: '¿A quién le llamamos?',
      callfor_me: 'Llámeme a mí — es mi casa',
      callfor_family: 'Llame a mi hijo o hija — ellos me ayudan con esto',
      callfor_child: 'Yo soy el hijo o la hija — llámeme a mí',
      callfor_note_family: 'Le decimos que usted nos pidió revisar el terreno.',
      callfor_note_child: 'Qué bueno que les ayuda. Podemos hablar con usted, con sus papás, o con los dos, en español o en inglés.',
      cta_call: 'Llámenos: 323.566.8096',
      lead_name: 'Nombre',
      lead_phone: 'Teléfono',
      lead_name_theirs: 'Nombre de esa persona',
      lead_phone_theirs: 'Teléfono de esa persona',
      lead_name_yours: 'Su nombre',
      lead_phone_yours: 'Su teléfono',
      lead_submit: 'Pedir la revisión honesta — gratis',
      lead_microcopy: 'El equipo de Margarita le llama sobre este terreno, en español o en inglés. Si no se puede, también se lo decimos. Sin listas y sin correo que usted no pidió.',
      lead_fail: 'No pudimos guardar su teléfono en este momento, y no vamos a fingir que sí. Mejor llámenos: {phone}. Contesta una persona, en español o en inglés.',
      lead_thanks: 'Listo. Una persona le va a llamar, en español o en inglés. Si la respuesta honesta es no, esa es la respuesta que va a recibir. Si le queda más fácil, llámenos de lunes a viernes, de 9 a 5: {phone}.',
      try_again: 'Intentar otra vez',
      handbook_thanks_lead: 'Su manual —',
      handbook_thanks_link: 'descárguelo aquí',
      handbook_thanks_tail: 'Ese fue todo el trato. El manual está en inglés; si prefiere que se lo expliquemos en español, llámenos al {phone}.',
      handbook_fail: 'Eso no se guardó en este momento. Llame o mande un mensaje al {phone} y le hacemos llegar el manual de otra forma.',
      pro_thanks: 'Listo. Le llamamos para hablar de proyectos y precios. Si le queda más rápido, la línea es {phone}.',
      pro_fail: 'No pudimos guardar eso en este momento, y no vamos a fingir que sí. Llame al {phone} y diga que usted construye. Contesta una persona.',
    },
  };
  // END STRINGS

  function t(id) {
    const table = STRINGS[LANG] || STRINGS.en;
    if (Object.prototype.hasOwnProperty.call(table, id)) return table[id];
    return Object.prototype.hasOwnProperty.call(STRINGS.en, id) ? STRINGS.en[id] : '';
  }
  // Escaped string with {phone} swapped for the tel: link, plus optional {vars}.
  function tHtml(id, vars) {
    let out = esc(t(id));
    if (vars) {
      Object.keys(vars).forEach((k) => {
        out = out.split('{' + k + '}').join(esc(vars[k]));
      });
    }
    return out.replace(/\{phone\}/g, '<a href="tel:' + PHONE.tel + '"><strong>' + PHONE.display + '</strong></a>');
  }
  // Plain (unescaped-output) fill for text nodes and aria-live strings.
  function tFill(id, vars) {
    let out = String(t(id));
    Object.keys(vars || {}).forEach((k) => {
      out = out.split('{' + k + '}').join(vars[k]);
    });
    return out.replace(/\{phone\}/g, PHONE.display);
  }
  function tMap(id, key) {
    const m = t(id) || {};
    return m[key] || '';
  }

  const VERDICT_CLS = {
    yes: 'dbp-verdict--yes',
    conditions: 'dbp-verdict--conditions',
    look: 'dbp-verdict--look',
  };
  const VERDICT_TITLE_ID = { yes: 'verdict_yes', conditions: 'verdict_conditions', look: 'verdict_look' };

  let stepTimer = null;
  let checking = false;
  const SCROLL = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  const srStatus = document.getElementById('sr-status');

  // Qualification state — all optional, captured without gating anything.
  const qual = { goal: '', owner: '', timeline: '', callfor: 'me' };

  // Capture where this visit came from (UTM tags / referrer) once, for lead
  // attribution. Stored with the lead so we can tell which channel converts.
  const LEAD_SOURCE = (function () {
    try {
      const p = new URLSearchParams(location.search);
      const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'];
      const parts = [];
      keys.forEach((k) => { const v = p.get(k); if (v) parts.push(k + '=' + v); });
      if (!parts.length && document.referrer) parts.push('ref=' + document.referrer);
      return parts.join('&').slice(0, 300);
    } catch (e) {
      return '';
    }
  })();

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // Analytics — GA4 events. Every event carries the page language so the Spanish
  // path can be read separately in GA4. Guarded so a missing/blocked gtag never
  // throws, and never carries anything the visitor typed.
  function track(name, params) {
    try {
      if (typeof window.gtag === 'function') window.gtag('event', name, Object.assign({ lang: LANG }, params || {}));
    } catch (e) {}
  }

  /* ---------- Lead capture via Formspree ----------
     Create a form at formspree.io and paste its endpoint below — it looks like
     https://formspree.io/f/abcdwxyz . One form handles all three lead kinds; the
     _subject line tells them apart in the inbox, and Spanish leads are prefixed
     "[ES]" so Margarita knows to call in Spanish. Until the real ID is pasted,
     submitLead resolves ok:false and the page tells the visitor to call. */
  const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xnjkynpz';
  const LEAD_SUBJECTS = {
    callback: 'New Lot Check lead — callback',
    handbook: 'New ADU Handbook download',
    pro: 'New contractor / investor lead',
  };
  function leadSubject(kind) {
    const base = LEAD_SUBJECTS[kind] || LEAD_SUBJECTS.callback;
    return LANG === 'es' ? '[ES] ' + base : base;
  }
  function submitLead(payload) {
    if (!FORMSPREE_ENDPOINT || FORMSPREE_ENDPOINT.indexOf('REPLACE_WITH_FORM_ID') !== -1) {
      return Promise.resolve({ ok: false }); // not configured — never fake a capture
    }
    const body = Object.assign({ _subject: leadSubject(payload.kind), lang: LANG }, payload);
    return fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    })
      .then((r) => {
        if (r.ok) track('generate_lead', { lead_type: payload.kind });
        return { ok: r.ok };
      })
      .catch(() => ({ ok: false }));
  }

  /* ---------- Goal chips: one tap, relabels the site-plan casita ----------
     The row left the hero on 2026-09-25 and now heads "The reasons rarely change".
     A visitor who checks straight from the hero may never scroll that far, so
     render() clones the row onto the result card when no goal has been picked —
     otherwise the goal stops reaching the lead for exactly the visitors the
     form-first hero was built to create. Both copies read and write one piece of
     state (qual.goal) and are redrawn together. */
  const planLabel = document.getElementById('plan-casita-label');
  // The page's own goal row, and the only source the result card clones from. A page
  // that keeps the row somewhere else (the Spanish page still has it inside the hero)
  // resolves this to null, and the card then renders no slot at all rather than an
  // empty div with margins on it.
  const goalSource = document.querySelector('.dbp-section .lc-goalrow');

  function goalChips() {
    return document.querySelectorAll('.lc-goalrow .lc-chipbtn');
  }

  function syncGoalChips() {
    let planText = 'CASITA';
    goalChips().forEach((b) => {
      const on = !!qual.goal && b.dataset.goal === qual.goal;
      b.classList.toggle('lc-chipbtn--on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on && b.dataset.planLabel) planText = b.dataset.planLabel;
    });
    if (planLabel) {
      planLabel.textContent = planText;
      planLabel.classList.toggle('plan-label--small', planText.length > 8);
    }
  }

  function wireGoalChips(root) {
    root.querySelectorAll('.lc-goalrow .lc-chipbtn').forEach((btn) => {
      btn.addEventListener('click', function () {
        // Tapping the chip that is already on clears the answer.
        qual.goal = btn.classList.contains('lc-chipbtn--on') ? '' : (btn.dataset.goal || '');
        syncGoalChips();
      });
    });
  }
  wireGoalChips(document);

  /* ---------- Loading-wait owner question (optional, never delays results) ---------- */
  function showOwnerQuestion() {
    if (!loadingQ) return;
    if (qual.owner) { loadingQ.hidden = true; return; }
    loadingQ.hidden = false;
  }
  if (loadingQ) {
    loadingQ.querySelectorAll('[data-owner]').forEach((btn) => {
      btn.addEventListener('click', function () {
        qual.owner = btn.dataset.owner;
        loadingQ.innerHTML = '<p class="lc-loading-q__label" tabindex="-1">' + esc(t('owner_ack')) + '</p>';
        const msg = loadingQ.querySelector('p');
        if (msg) msg.focus({ preventScroll: true });
      });
    });
    const skip = document.getElementById('owner-skip');
    if (skip) skip.addEventListener('click', function () { loadingQ.hidden = true; });
  }

  function startLoading() {
    resultsSection.hidden = false;
    cardEl.hidden = true;
    loadingEl.hidden = false;
    const steps = t('loading_steps');
    let i = 0;
    loadingStep.textContent = steps[0];
    if (srStatus) srStatus.textContent = t('sr_loading');
    stepTimer = setInterval(() => {
      i = Math.min(i + 1, steps.length - 1);
      loadingStep.textContent = steps[i];
    }, 2200);
    showOwnerQuestion();
    scrollToTarget(resultsSection);
  }

  function stopLoading() {
    clearInterval(stepTimer);
    loadingEl.hidden = true;
  }

  function typeChip(item) {
    const cls = item.status === 'eligible' ? ' dbp-chip--eligible' : item.status === 'maybe' ? ' dbp-chip--maybe' : '';
    return (
      '<div class="dbp-chip' + cls + '">' +
      '<span class="dbp-chip__name">' + esc(item.name) + '</span>' +
      '<span class="dbp-chip__note">' + esc(item.note) + '</span>' +
      '</div>'
    );
  }

  function render(data) {
    const verdict = VERDICT_CLS[data.verdict] ? data.verdict : 'look';
    const vCls = VERDICT_CLS[verdict];
    const vTitle = t(VERDICT_TITLE_ID[verdict]);

    // Per-card qualification state resets so a second check never submits
    // answers the fresh card doesn't show.
    qual.timeline = '';
    qual.callfor = 'me';
    if (qual.ownerInferred) { qual.owner = ''; qual.ownerInferred = false; }

    let html = '<div class="dbp-result">';

    html +=
      '<p class="lc-recheck"><a class="lc-recheck__link" href="#address-input">' + esc(t('recheck_link')) + '</a></p>';

    html +=
      '<div class="dbp-verdict ' + vCls + '">' +
      '<div class="dbp-verdict__label">' + esc(t('verdict_label')) + '</div>' +
      '<h2 class="dbp-verdict__title" tabindex="-1">' + esc(vTitle) + '</h2>' +
      (data.matchedAddress
        ? '<p class="dbp-verdict__sub">' + esc(data.matchedAddress) +
          (data.county ? ' · ' + esc(tFill('county_fmt', { county: data.county })) : '') + '</p>'
        : '') +
      '</div>';

    html += '<div class="dbp-result__body">';

    if (data.headline) {
      html += '<div class="lc-result-section"><p>' + esc(data.headline) + '</p></div>';
    }

    if (data.facts && data.facts.length) {
      html +=
        '<div class="lc-result-section"><h3>' + esc(t('sec_facts')) + '</h3><div class="lc-facts">' +
        data.facts.map(f =>
          '<span class="dbp-stat"><span class="dbp-stat__num">' + esc(f.num) + '</span>' +
          '<span class="dbp-stat__label">' + esc(f.label) + '</span></span>'
        ).join('') +
        '</div></div>';
    }

    if (data.types && data.types.length) {
      html +=
        '<div class="lc-result-section"><h3>' + esc(t('sec_types')) + '</h3><div class="dbp-grid">' +
        data.types.map(typeChip).join('') +
        '</div></div>';
    }

    if (data.costs && data.costs.length) {
      html +=
        '<div class="lc-result-section"><h3>' + esc(t('sec_costs')) + '</h3><div class="dbp-grid">' +
        data.costs.map(c =>
          '<div class="dbp-chip"><span class="dbp-chip__name">' + esc(c.name) + '</span>' +
          '<span class="dbp-chip__note">' + esc(c.range) + (c.note ? ' · ' + esc(c.note) : '') + '</span></div>'
        ).join('') +
        '</div></div>';
    }

    if (data.notes && data.notes.length) {
      html +=
        '<div class="lc-result-section"><h3>' + esc(t('sec_notes')) + '</h3><ul class="dbp-bullets">' +
        data.notes.map(n => '<li>' + esc(n) + '</li>').join('') +
        '</ul></div>';
    }

    // ----- Your next step: API line + goal line + verdict-tailored ask -----
    const goalLine = tMap('goal_lines', qual.goal);
    const askId = data.verdict === 'yes' ? 'ask_yes'
      : data.verdict === 'conditions' ? 'ask_conditions'
      : data.reason === 'outside_coverage' ? 'ask_outside_coverage'
      : 'ask_look';
    const ownerNote = tMap('owner_notes', qual.owner);

    html +=
      '<div class="lc-result-next"><h3>' + esc(t('sec_next')) + '</h3>' +
      '<p>' + esc(data.nextStep || t('next_step_fallback')) + '</p>' +
      (goalLine ? '<p class="lc-goal-line">' + esc(goalLine) + '</p>' : '') +
      '<p class="lc-verdict-ask">' + tHtml(askId) + '</p>' +

      // Filled after innerHTML with a clone of the page's own goal row, so the
      // chip copy lives in the markup once, in whichever language the page is.
      // No source on this page means no slot — an empty .lc-result-goal would be a
      // stray 18px gap in the card.
      (!qual.goal && goalSource ? '<div class="lc-result-goal"></div>' : '') +

      '<div class="lc-timeline" role="group" aria-label="' + esc(t('timeline_label')) + '">' +
      '<span class="lc-timeline__label">' + esc(t('timeline_label')) + '</span>' +
      '<button type="button" class="lc-chipbtn" aria-pressed="false" data-timeline="now">' + esc(t('timeline_now')) + '</button>' +
      '<button type="button" class="lc-chipbtn" aria-pressed="false" data-timeline="year">' + esc(t('timeline_year')) + '</button>' +
      '<button type="button" class="lc-chipbtn" aria-pressed="false" data-timeline="exploring">' + esc(t('timeline_exploring')) + '</button>' +
      '</div>' +
      '<p class="lc-exploring-note" id="exploring-note" hidden>' + esc(t('exploring_note')) + '</p>' +

      '<div class="lc-callfor" role="group" aria-label="' + esc(t('callfor_label')) + '">' +
      '<span class="lc-timeline__label">' + esc(t('callfor_label')) + '</span>' +
      '<button type="button" class="lc-chipbtn lc-chipbtn--on" aria-pressed="true" data-callfor="me">' + esc(t('callfor_me')) + '</button>' +
      '<button type="button" class="lc-chipbtn" aria-pressed="false" data-callfor="family">' + esc(t('callfor_family')) + '</button>' +
      '<button type="button" class="lc-chipbtn" aria-pressed="false" data-callfor="child">' + esc(t('callfor_child')) + '</button>' +
      '</div>' +
      '<p class="lc-callfor-note" id="callfor-note" hidden></p>' +

      '<div class="lc-cta-row">' +
      '<a class="dbp-phone" href="tel:' + PHONE.tel + '">' + esc(t('cta_call')) + '</a>' +
      '</div>' +
      '<form class="lc-lead-form" id="lead-form">' +
      '<div class="lc-labeled"><label for="lead-name" id="lead-name-label">' + esc(t('lead_name')) + '</label>' +
      '<input id="lead-name" class="dbp-input" type="text" name="name" autocomplete="name" required /></div>' +
      '<div class="lc-labeled"><label for="lead-phone" id="lead-phone-label">' + esc(t('lead_phone')) + '</label>' +
      '<input id="lead-phone" class="dbp-input" type="tel" name="phone" autocomplete="tel" required /></div>' +
      '<button class="dbp-btn dbp-btn--dark dbp-btn--sm" type="submit">' + esc(t('lead_submit')) + '</button>' +
      '</form>' +
      '<p class="lc-lead-fail" id="lead-fail" role="alert" hidden>' + tHtml('lead_fail') + '</p>' +
      '<p class="lc-microcopy" id="lead-microcopy">' + esc(t('lead_microcopy')) +
      (ownerNote ? ' ' + esc(ownerNote) : '') + '</p>' +
      '</div>';

    html += '<p class="lc-result-disclaimer">' + esc(t('result_disclaimer')) + '</p>';

    html += '</div></div>';

    cardEl.innerHTML = html;
    cardEl.hidden = false;

    wireResultCard(data);
    if (srStatus) {
      srStatus.textContent = data.matchedAddress
        ? tFill('sr_result_addr', { title: vTitle, address: data.matchedAddress })
        : tFill('sr_result', { title: vTitle });
    }
    scrollToTarget(resultsSection);
    const vt = cardEl.querySelector('.dbp-verdict__title');
    if (vt) vt.focus({ preventScroll: true });
  }

  function wireResultCard(data) {
    // The goal row, cloned from the page so no string is written twice. The hint
    // ("it points your results at the right next step") is dropped: the results
    // are already on screen by the time this copy is read.
    const goalSlot = cardEl.querySelector('.lc-result-goal');
    if (goalSlot && goalSource) {
      const clone = goalSource.cloneNode(true);
      const hint = clone.querySelector('.lc-goalrow__hint');
      if (hint) hint.remove();
      // cloneNode copies role="group" and its aria-label, which would put two groups
      // with the same accessible name in the tree. Drop them: the visible
      // .lc-goalrow__label still reads the question, in whatever language the page is,
      // so this needs no new string and nothing for the Spanish review to approve.
      clone.removeAttribute('role');
      clone.removeAttribute('aria-label');
      goalSlot.appendChild(clone);
      wireGoalChips(goalSlot);
      syncGoalChips();
    }

    // "Check a different address": back to the hero form, prefilled, focused.
    const recheck = cardEl.querySelector('.lc-recheck__link');
    if (recheck) {
      recheck.addEventListener('click', function (e) {
        const heroInput = document.getElementById('address-input');
        if (!heroInput) return; // no hero form: let the plain link do its job
        e.preventDefault();
        if (data.inputAddress) heroInput.value = data.inputAddress;
        focusFormInput(heroInput.form || heroInput, heroInput, true);
      });
    }

    // Timeline chips
    const explNote = document.getElementById('exploring-note');
    cardEl.querySelectorAll('[data-timeline]').forEach((btn) => {
      btn.addEventListener('click', function () {
        cardEl.querySelectorAll('[data-timeline]').forEach((b) => { b.classList.remove('lc-chipbtn--on'); b.setAttribute('aria-pressed', 'false'); });
        btn.classList.add('lc-chipbtn--on');
        btn.setAttribute('aria-pressed', 'true');
        qual.timeline = btn.dataset.timeline;
        if (explNote) explNote.hidden = qual.timeline !== 'exploring';
      });
    });

    // Who should we call — switches the form labels (La Herencia pattern)
    const nameLabel = document.getElementById('lead-name-label');
    const phoneLabel = document.getElementById('lead-phone-label');
    const callforNote = document.getElementById('callfor-note');
    cardEl.querySelectorAll('[data-callfor]').forEach((btn) => {
      btn.addEventListener('click', function () {
        cardEl.querySelectorAll('[data-callfor]').forEach((b) => { b.classList.remove('lc-chipbtn--on'); b.setAttribute('aria-pressed', 'false'); });
        btn.classList.add('lc-chipbtn--on');
        btn.setAttribute('aria-pressed', 'true');
        qual.callfor = btn.dataset.callfor;
        if (qual.callfor === 'family') {
          nameLabel.textContent = t('lead_name_theirs');
          phoneLabel.textContent = t('lead_phone_theirs');
          callforNote.textContent = t('callfor_note_family');
          callforNote.hidden = false;
        } else if (qual.callfor === 'child') {
          nameLabel.textContent = t('lead_name_yours');
          phoneLabel.textContent = t('lead_phone_yours');
          callforNote.textContent = t('callfor_note_child');
          callforNote.hidden = false;
          if (!qual.owner) { qual.owner = 'helping'; qual.ownerInferred = true; }
        } else {
          nameLabel.textContent = t('lead_name');
          phoneLabel.textContent = t('lead_phone');
          callforNote.hidden = true;
        }
        if (qual.callfor !== 'child' && qual.ownerInferred) { qual.owner = ''; qual.ownerInferred = false; }
      });
    });

    // Lead form — the callback lead. Failure keeps the form and routes to the phone.
    const leadForm = document.getElementById('lead-form');
    const leadFail = document.getElementById('lead-fail');
    if (leadForm) {
      // lead_form_start (non-key event): first focus or input, once per rendered card.
      // Only the verdict rides along, never the name, phone or address.
      let leadStarted = false;
      const onLeadStart = function () {
        if (leadStarted) return;
        leadStarted = true;
        track('lead_form_start', { verdict: data.verdict || 'look' });
      };
      leadForm.addEventListener('focusin', onLeadStart);
      leadForm.addEventListener('input', onLeadStart);

      leadForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const btn = leadForm.querySelector('button');
        btn.disabled = true;
        const owner = qual.owner + (qual.callfor === 'family' ? (qual.owner ? '+' : '') + 'call-family' : '');
        submitLead({
          kind: 'callback',
          name: leadForm.name.value.trim(),
          phone: leadForm.phone.value.trim(),
          address: data.matchedAddress || data.inputAddress || '',
          verdict: data.verdict || '',
          goal: qual.goal,
          owner: owner,
          timeline: qual.timeline,
          source: LEAD_SOURCE,
        })
          .then((res) => {
            if (res && res.ok) {
              // Only confirm a callback when the lead was actually captured.
              leadForm.outerHTML = '<p class="lc-lead-thanks">' + tHtml('lead_thanks') + '</p>';
              if (leadFail) leadFail.hidden = true;
            } else {
              // Never pretend it was saved — keep the form, show the phone path.
              if (leadFail) leadFail.hidden = false;
              btn.disabled = false;
              btn.textContent = t('try_again');
            }
          });
      });
    }
  }

  /* ---------- Inline fix-it prompt at the address form ----------
     For geocode_miss / geocode_error (and a failed /api/check request): no result
     card. The message goes right after the input of the form that was used, is
     announced (role="alert") and linked to the input (aria-describedby), and is
     cleared on the next submit. It always ends at the phone number. */
  function heroForm() {
    return document.getElementById('lotcheck-form');
  }

  function formInput(form) {
    return form && (form.querySelector('input[name="address"]') || form.querySelector('input'));
  }

  function focusFormInput(form, input, select) {
    syncHeaderOffset();
    form.scrollIntoView({ behavior: SCROLL, block: 'center' });
    input.focus({ preventScroll: true });
    if (select && input.value) {
      try { input.select(); } catch (e) {}
    }
  }

  function clearFixPrompts() {
    document.querySelectorAll('.lc-form-msg').forEach((msg) => {
      const input = document.querySelector('[aria-describedby~="' + msg.id + '"]');
      if (input) {
        const base = input.getAttribute('data-describedby-base') || '';
        if (base) input.setAttribute('aria-describedby', base);
        else input.removeAttribute('aria-describedby');
        input.removeAttribute('data-describedby-base');
        input.removeAttribute('aria-invalid');
      }
      msg.remove();
    });
  }

  function showFixPrompt(form, stringId) {
    clearFixPrompts();
    form = form || heroForm();
    const input = formInput(form);
    if (!form || !input) return;

    const msg = document.createElement('p');
    msg.className = 'lc-form-msg';
    msg.id = (input.id || 'address-input') + '-msg';
    msg.setAttribute('role', 'alert');
    msg.innerHTML = tHtml(stringId);

    // Right after the input (its .lc-labeled wrapper is the form's flex item).
    const anchor = input.closest('.lc-labeled') || input;
    anchor.insertAdjacentElement('afterend', msg);

    const base = input.getAttribute('aria-describedby') || '';
    input.setAttribute('data-describedby-base', base);
    input.setAttribute('aria-describedby', (msg.id + ' ' + base).trim());
    if (stringId === 'fix_geocode_miss') input.setAttribute('aria-invalid', 'true');

    resultsSection.hidden = true;
    if (srStatus) srStatus.textContent = '';
    focusFormInput(form, input, false);
  }

  function runCheck(address, form) {
    if (checking) return;
    checking = true;
    let delivered = false; // the response arrived and we handed it to render()
    clearFixPrompts();
    startLoading();
    track('lot_check_run');

    fetch('/api/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address: address, lang: LANG }),
    })
      .then(async (r) => {
        const body = await r.json().catch(() => null);
        if (!r.ok || !body || body.ok === false) {
          throw new Error((body && body.message) || '');
        }
        return body;
      })
      .then((data) => {
        stopLoading();
        const reason = data.reason || 'unknown';
        track('lot_check_result', { verdict: data.verdict || 'look', reason: reason });
        if (reason === 'geocode_miss') return showFixPrompt(form, 'fix_geocode_miss');
        if (reason === 'geocode_error') return showFixPrompt(form, 'fix_geocode_error');
        data.inputAddress = address;
        // Rendering is ours, not the request's. If it throws, the catch below must
        // not report a front-end bug as a lookup outage — lot_check_result has
        // already fired, and the visitor would be told to blame our geocoder.
        delivered = true;
        render(data);
      })
      .catch(() => {
        // /api/check itself failed (network, 5xx, bad body): an outage, not the
        // visitor's address. Same inline pattern, same phone number.
        stopLoading();
        if (delivered) return; // a render error, already counted as a result
        track('lot_check_error');
        showFixPrompt(form, 'fix_geocode_error');
      })
      .finally(() => {
        checking = false;
      });
  }

  function wireForm(form) {
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const input = formInput(form);
      const address = input.value.trim();
      if (!address) return;
      runCheck(address, form);
    });
  }

  wireForm(document.getElementById('lotcheck-form'));
  document.querySelectorAll('.lotcheck-form-bottom').forEach(wireForm);

  /* ---------- Analytics: FAQ / explainer opens (non-key event) ----------
     'toggle' on <details> doesn't bubble, so listen in the capture phase. Sends
     the summary text only (60 characters max), never anything the visitor typed. */
  document.addEventListener('toggle', function (e) {
    const el = e.target;
    if (!el || !el.matches || !el.matches('details') || !el.open) return;
    const summary = el.querySelector(':scope > summary');
    const question = summary ? summary.textContent.replace(/\s+/g, ' ').trim().slice(0, 60) : '';
    track('faq_open', { question: question });
  }, true);

  /* ---------- Analytics: click-to-call on any tel: link (incl. the result card) ---------- */
  document.addEventListener('click', function (e) {
    const tel = e.target.closest && e.target.closest('a[href^="tel:"]');
    if (tel) track('click_to_call', { number: (tel.getAttribute('href') || '').replace('tel:', '') });
  });

  /* ---------- Handbook: email in, download link out. The whole transaction. ---------- */
  const handbookForm = document.getElementById('handbook-form');
  if (handbookForm) {
    handbookForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = handbookForm.querySelector('button');
      btn.disabled = true;
      submitLead({
        kind: 'handbook',
        email: handbookForm.email.value.trim(),
        source: LEAD_SOURCE,
      })
        .then((res) => {
          const note = document.getElementById('handbook-note');
          if (res && res.ok) {
            if (note) note.hidden = true;
            handbookForm.outerHTML =
              '<p class="lc-lead-thanks lc-lead-thanks--center">' + esc(t('handbook_thanks_lead')) + ' ' +
              '<a href="/downloads/dbp-adu-handbook.pdf" target="_blank" rel="noopener"><strong>' +
              esc(t('handbook_thanks_link')) + '</strong></a>. ' + tHtml('handbook_thanks_tail') + '</p>';
          } else {
            if (note) {
              note.innerHTML = tHtml('handbook_fail');
              note.classList.add('lc-lead-fail');
            }
            btn.disabled = false;
            btn.textContent = t('try_again');
          }
        });
    });
  }

  /* ---------- Pro lane: contractors & investors ---------- */
  const proForm = document.getElementById('pro-form');
  if (proForm) {
    let volume = '';
    proForm.querySelectorAll('[data-volume]').forEach((btn) => {
      btn.addEventListener('click', function () {
        proForm.querySelectorAll('[data-volume]').forEach((b) => { b.classList.remove('lc-chipbtn--on'); b.setAttribute('aria-pressed', 'false'); });
        btn.classList.add('lc-chipbtn--on');
        btn.setAttribute('aria-pressed', 'true');
        volume = btn.dataset.volume;
      });
    });
    proForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = proForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      submitLead({
        kind: 'pro',
        name: proForm.name.value.trim(),
        phone: proForm.phone.value.trim(),
        company: proForm.company.value.trim(),
        goal: volume ? volume + ' projects/yr' : '',
        source: LEAD_SOURCE,
      })
        .then((res) => {
          const note = document.getElementById('pro-note');
          if (res && res.ok) {
            if (note) note.hidden = true;
            proForm.outerHTML = '<p class="lc-lead-thanks">' + tHtml('pro_thanks') + '</p>';
          } else {
            if (note) {
              note.innerHTML = tHtml('pro_fail');
              note.classList.add('lc-lead-fail');
            }
            btn.disabled = false;
            btn.textContent = t('try_again');
          }
        });
    });
  }
})();
