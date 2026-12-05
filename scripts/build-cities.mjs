#!/usr/bin/env node
/**
 * Builds the city landing pages from the data in /cities.
 *
 *   node scripts/build-cities.mjs          writes public/adu-plans/<city>/index.html,
 *                                          public/adu-plans/index.html and the city block
 *                                          in public/sitemap.xml
 *
 * The output is committed, so Cloudflare Pages needs no build step. test/cities.test.js
 * fails if the committed pages are out of date with the data or with this template.
 *
 * One template, one data file per city. A new city is a new file in /cities and one line
 * in cities/index.mjs.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import CITIES from '../cities/index.mjs';

export const ORIGIN = 'https://lotcheck.diazblueprint.com';
export const BASE = '/adu-plans';
export const MODIFIED = '2026-12-04';
const TEL = 'tel:+13235668096';
const PHONE = '323.566.8096';
const GA_ID = 'G-V1L46XX826';
const REVIEWS_URL = 'https://www.google.com/maps?cid=1583735019411608262';
const BUSINESS_ID = 'https://www.diazblueprint.com/#business';

const e = (s) =>
  String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Escaped text, with the phone number and email addresses made tappable. */
function rich(s) {
  return e(s)
    .replace(/323\.566\.8096/g, `<a href="${TEL}">${PHONE}</a>`)
    .replace(/\b([A-Za-z0-9._-]+@[a-z0-9.-]+\.[a-z]{2,})\b/g, '<a href="mailto:$1">$1</a>');
}

const cityUrl = (c) => `${ORIGIN}${BASE}/${c.slug}/`;
const ext = (s) => `<a href="${e(s.url)}" target="_blank" rel="noopener">${e(s.label)}</a>`;

/* Photos. These are Adobe Stock pictures that show the kind of unit. None is a Diaz
   Blueprint project, the alt text never says so, and the footer tells the visitor.
   Web copies come from scripts/prepare-photos.py. `pos` keeps the building in frame
   when the photo is cropped; `wide` does the same for the hero on a wide screen, where
   the photo sits to the right of the copy. Swap one for a real job by adding it here. */
export const PHOTOS = {
  'adu-stucco': { h: 914, pos: '46% 55%', wide: '30% 55%', alt: 'A small detached unit with white stucco walls and a flat roof, in a gravel backyard behind block walls' },
  'adu-white': { h: 1067, pos: '58% 42%', alt: 'A detached backyard unit with white board-and-batten siding, sliding glass doors and a wood deck' },
  'adu-framing-a': { h: 897, pos: '52% 50%', alt: 'A small detached unit under construction in a backyard' },
  'adu-framing-b': { h: 897, pos: '52% 42%', alt: 'A detached unit being framed in a backyard, seen from above' },
};
export const PHOTO_WIDTHS = [800, 1280, 1600];
const HERO_SIZES = '(min-width: 901px) 68vw, 100vw';
const srcset = (name) => PHOTO_WIDTHS.map((w) => `/assets/photos/${name}-${w}.webp ${w}w`).join(', ');

/** A photo in a clipped box. city.css makes it drift as the box crosses the screen. */
function photo(name, { eager = false, sizes = '100vw' } = {}) {
  const p = PHOTOS[name];
  if (!p) throw new Error(`unknown photo: ${name}`);
  const load = eager ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';
  const pos = `--pos: ${p.pos}${p.wide ? `; --pos-wide: ${p.wide}` : ''}`;
  return `<div class="cp-photo"><img src="/assets/photos/${name}-1280.webp" srcset="${srcset(name)}" sizes="${sizes}" width="1600" height="${p.h}" alt="${e(p.alt)}" style="${pos}" ${load} /></div>`;
}

/** Which photo goes where. A city can override any of the three with `photos` in its data. */
export function photosFor(c) {
  return { hero: 'adu-stucco', build: 'adu-framing-a', close: 'adu-white', ...(c.photos || {}) };
}

/** A full-width photo with one line over it, between two sections. `parts` are the
    sentences of the line, each on its own row; a part written as [text] is the accent. */
function band(name, parts, sub) {
  const line = parts.map((p) => (Array.isArray(p) ? `<span class="cp-band__accent">${e(p[0])}</span>` : `<span>${e(p)}</span>`)).join(' ');
  return `
  <div class="cp-band">
    ${photo(name)}
    <div class="cp-band__inner">
      <p class="cp-band__line">${line}</p>
      <p class="cp-band__sub">${rich(sub)}</p>
    </div>
  </div>
`;
}

/* GA4 loads only on the production hostname, so a preview build or a local copy of
   these pages never sends a hit (wiki dashboard, item 10). */
const ANALYTICS = `<script>
    (function () {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      if (location.hostname !== 'lotcheck.diazblueprint.com') return;
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=${GA_ID}';
      document.head.appendChild(s);
      window.gtag('js', new Date());
      window.gtag('config', '${GA_ID}');
    })();
  </script>`;

function head({ title, description, url, jsonld, heroPhoto }) {
  // The hero photo is the largest thing on the first screen, so the browser is told about it early.
  const preload = heroPhoto
    ? `\n  <link rel="preload" as="image" href="/assets/photos/${heroPhoto}-1280.webp" imagesrcset="${srcset(heroPhoto)}" imagesizes="${HERO_SIZES}" fetchpriority="high" />`
    : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${e(title)}</title>
  ${ANALYTICS}
  <meta name="description" content="${e(description)}" />
  <link rel="canonical" href="${url}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <meta name="theme-color" content="#0072CE" />
  <meta property="og:title" content="${e(title)}" />
  <meta property="og:description" content="${e(description)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${url}" />
  <meta property="og:site_name" content="Diaz Blueprint &amp; Drafting Services" />
  <meta property="og:locale" content="en_US" />
  <meta property="og:image" content="${ORIGIN}/assets/og-lotcheck.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <link rel="manifest" href="/site.webmanifest" />${preload}
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&display=swap" />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&display=swap" media="print" onload="this.media='all'" />
  <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&display=swap" /></noscript>
  <link rel="stylesheet" href="/ds.css" />
  <link rel="stylesheet" href="/styles.css" />
  <link rel="stylesheet" href="/city.css" />
  <script type="application/ld+json">
${JSON.stringify(jsonld, null, 2)}
  </script>
</head>`;
}

function header(label) {
  return `  <a class="skip-link" href="#main">Skip to the page</a>
  <header class="dbp-header">
    <div class="dbp-header__inner">
      <div class="dbp-header__brand">
        <a class="dbp-logo-link" href="https://www.diazblueprint.com/" aria-label="Diaz Blueprint &amp; Drafting Services — diazblueprint.com">
          <img class="dbp-logo dbp-logo--header" src="/assets/dbp-logo-white.png" width="224" height="56" alt="Diaz Blueprint &amp; Drafting Services" />
        </a>
        <span class="dbp-header__est">Est. 1991</span>
        <span class="dbp-header__product">${e(label)}</span>
      </div>
      <div class="dbp-header__contact">
        <a class="dbp-phone" href="${TEL}">${PHONE}</a>
        <a class="dbp-header__espanol lc-lang-link" href="/es/" lang="es" hreflang="es">Hablamos Español</a>
      </div>
    </div>
  </header>`;
}

function footer(cities, current) {
  const links = cities
    .map((c) => (current && c.slug === current.slug ? `<span aria-current="page">${e(c.name)}</span>` : `<a href="${BASE}/${c.slug}/">${e(c.name)}</a>`))
    .join(' · ');
  return `  <footer class="dbp-footer">
    <a href="https://www.diazblueprint.com/" aria-label="Diaz Blueprint &amp; Drafting Services — diazblueprint.com">
      <img class="dbp-logo dbp-logo--footer" src="/assets/dbp-logo-white.png" width="128" height="32" loading="lazy" decoding="async" alt="Diaz Blueprint &amp; Drafting Services" />
    </a>
    <div>
      Est. 1991 · <a href="https://www.diazblueprint.com/">diazblueprint.com</a> ·
      <a href="${TEL}"><strong>${PHONE}</strong></a> · Serving Los Angeles &amp; Orange Counties
    </div>
    <p class="dbp-footer__nap">Diaz Blueprint &amp; Drafting Services · 10514 Long Beach Blvd, Lynwood, CA 90262 · Mon–Fri 9–5</p>
    <nav class="lc-footer-links" aria-label="ADU plans by city">
      <a href="${BASE}/">ADU plans by city</a>: ${links}
    </nav>
    <nav class="lc-footer-links" aria-label="More from Diaz Blueprint">
      <a href="/">Free ADU Lot Check</a> ·
      <a href="https://www.diazblueprint.com/our-services">Our drafting services</a> ·
      <a href="https://www.diazblueprint.com/contact-us">Contact us</a>
    </nav>
    <p class="dbp-footer__taglines"><em>Plans that pass. People who care. · <span lang="es">Desde 1991. Para tu familia.</span></em></p>
    <p class="dbp-footer__legal">
      This page summarizes public city and state rules as we read them on the date shown. It is not a permit, a zoning
      determination, or a guarantee of approval. Your city sets the final requirements during plan check. Call us for a
      look at your specific lot: <a href="${TEL}">${PHONE}</a>. The photos are stock pictures that show the kind of
      unit. They are not our projects.
    </p>
  </footer>`;
}

const bar = `  <div class="cp-bar" role="region" aria-label="Contact Diaz Blueprint">
    <a class="dbp-btn dbp-btn--primary" href="${TEL}">Call ${PHONE}</a>
    <a class="dbp-btn dbp-btn--outline" href="#check">Check my lot</a>
  </div>`;

const business = {
  '@type': 'ProfessionalService',
  '@id': BUSINESS_ID,
  name: 'Diaz Blueprint & Drafting Services',
  url: 'https://www.diazblueprint.com/',
  telephone: '+13235668096',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '10514 Long Beach Blvd',
    addressLocality: 'Lynwood',
    addressRegion: 'CA',
    postalCode: '90262',
    addressCountry: 'US',
  },
  knowsLanguage: ['en', 'es'],
};
const website = { '@type': 'WebSite', '@id': `${ORIGIN}/#website`, url: `${ORIGIN}/`, name: 'Diaz Blueprint Lot Check', inLanguage: ['en', 'es'] };

function cityJsonLd(c) {
  const url = cityUrl(c);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      business,
      website,
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: c.title,
        description: c.description,
        inLanguage: 'en',
        dateModified: MODIFIED,
        isPartOf: { '@id': `${ORIGIN}/#website` },
        about: { '@id': BUSINESS_ID },
        publisher: { '@id': BUSINESS_ID },
      },
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        name: `ADU plans in ${c.name}`,
        serviceType: 'ADU plan drafting',
        provider: { '@id': BUSINESS_ID },
        areaServed: { '@type': 'City', name: `${c.name}, California` },
        offers: {
          '@type': 'Offer',
          description: 'Permit-ready plan sets start at $4,800, priced by project. Structural and Title 24 energy calculations included.',
          priceSpecification: { '@type': 'PriceSpecification', minPrice: 4800, priceCurrency: 'USD' },
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: c.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'ADU plans by city', item: `${ORIGIN}${BASE}/` },
          { '@type': 'ListItem', position: 2, name: c.name, item: url },
        ],
      },
    ],
  };
}

function checkForm(c, id) {
  return `<form class="lc-form cp-check-form" action="/" method="get" data-city="${c ? c.slug : 'hub'}">
          <div class="lc-labeled">
            <label for="${id}">Your property address (street and city)</label>
            <input id="${id}" class="dbp-input" type="text" inputmode="text" autocomplete="street-address" placeholder="Street address${c ? ', ' + e(c.name) : ' and city'}" maxlength="100" required />
          </div>
          <button type="submit" class="dbp-btn dbp-btn--primary">Check My Lot — Free</button>
        </form>`;
}

export function renderCity(c, cities = CITIES) {
  const url = cityUrl(c);
  const glance = c.glance.map(([k, v]) => `<div class="cp-glance__row"><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`).join('\n            ');
  const picks = c.chooser
    .map((p, i) => `<button type="button" class="lc-chipbtn${i === 0 ? ' lc-chipbtn--on' : ''}" aria-pressed="${i === 0}" aria-controls="path-${i + 1}" data-path="${i + 1}">${e(p.pick)}</button>`)
    .join('\n          ');
  const panels = c.chooser
    .map(
      (p, i) => `<article class="cp-path" id="path-${i + 1}" data-panel="${i + 1}">
          <p class="cp-path__for">${e(p.pick)}</p>
          <h3>${e(p.title)}</h3>
          ${p.body.map((b) => `<p>${rich(b)}</p>`).join('\n          ')}
          <div class="cp-path__cols">
            <div>
              <h4>What you need</h4>
              <ul class="dbp-bullets">${p.need.map((n) => `<li>${rich(n)}</li>`).join('')}</ul>
            </div>
            <div class="cp-path__next">
              <h4>Next step</h4>
              <p>${rich(p.next)}</p>
              <a class="dbp-btn dbp-btn--primary dbp-btn--sm" href="${TEL}">Call ${PHONE}</a>
            </div>
          </div>
        </article>`
    )
    .join('\n        ');

  const cityPlans = c.cityPlans
    ? `
  <section class="dbp-section dbp-section--warm" id="city-plans">
    <div class="dbp-section__inner">
      <h2>${e(c.cityPlans.heading)}</h2>
      <p class="dbp-section__lede">${rich(c.cityPlans.intro)}</p>
      <div class="cp-tablewrap">
        <table class="cp-table">
          <thead><tr>${c.cityPlans.head.map((h) => `<th scope="col">${e(h)}</th>`).join('')}</tr></thead>
          <tbody>
            ${c.cityPlans.rows.map((r) => `<tr>${r.map((cell, i) => (i === 0 ? `<th scope="row">${e(cell)}</th>` : `<td data-label="${e(c.cityPlans.head[i])}">${e(cell)}</td>`)).join('')}</tr>`).join('\n            ')}
          </tbody>
        </table>
      </div>
      ${c.cityPlans.leaves.map((p) => `<p class="cp-prose">${rich(p)}</p>`).join('\n      ')}
      <p class="cp-source">Source: ${ext(c.cityPlans.source)}</p>
    </div>
  </section>`
    : '';

  const steps = c.steps.map(([t, b]) => `<li><strong>${e(t)}.</strong> ${rich(b)}</li>`).join('\n        ');
  const costs = c.costs.rows
    .map(([what, amount, noteText]) => `<tr><th scope="row">${e(what)}</th><td data-label="Amount" class="cp-amount">${e(amount)}</td><td data-label="Notes">${rich(noteText)}</td></tr>`)
    .join('\n            ');
  const rules = c.rules.items.map((r) => `<li>${rich(r)}</li>`).join('\n        ');
  const hallLines = c.cityHall.lines.map((l) => `<li>${rich(l)}</li>`).join('');
  const hallLinks = c.cityHall.links.map((l) => `<li${l.lang ? ` lang="${l.lang}"` : ''}>${ext(l)}</li>`).join('');
  const faqs = c.faqs.map(([q, a]) => `<details><summary>${e(q)}</summary><p>${rich(a)}</p></details>`).join('\n        ');
  const sources = c.sources.map((s) => `<li>${ext(s)}</li>`).join('');

  const ph = photosFor(c);

  return `${head({ title: c.title, description: c.description, url, jsonld: cityJsonLd(c), heroPhoto: ph.hero })}
<body class="cp" data-city="${c.slug}" data-city-name="${e(c.name)}">
${header(c.name)}

  <main id="main" tabindex="-1">

  <section class="dbp-hero cp-hero" id="top">
    ${photo(ph.hero, { eager: true, sizes: HERO_SIZES })}
    <div class="dbp-hero__inner">
      <div class="cp-hero-copy">
        <p class="lc-kicker">ADU plans · ${e(c.name)}, California</p>
        <h1>ADU plans in ${e(c.name)}</h1>
        <p class="dbp-hero__sub">${rich(c.lede)}</p>
        <p class="cp-price"><strong>Plan sets start at $4,800.</strong> Structural and Title 24 energy calculations are included.</p>
        <div class="cp-actions">
          <a class="dbp-btn dbp-btn--primary" href="${TEL}">Call ${PHONE}</a>
          <a class="dbp-btn dbp-btn--outline" href="#check">Check my lot, free</a>
        </div>
        <p class="lc-hero-trust">Monday to Friday, 9 to 5. A real person answers, in English or Spanish.</p>
        <p class="lc-hero-trust"><span class="lc-nowrap">Family drafting firm since 1991</span> <span class="lc-nowrap">· 5.0 stars on Google, 9 reviews</span></p>
      </div>
    </div>
  </section>

  <div class="cp-glance-band">
    <aside class="cp-glance" aria-labelledby="glance-title">
      <h2 class="cp-glance__title" id="glance-title">${e(c.name)} at a glance</h2>
      <dl class="cp-glance__list">
            ${glance}
      </dl>
      <p class="cp-glance__src">From the City's own pages and code. Updated ${e(c.updated)}.</p>
    </aside>
  </div>

  <section class="dbp-section dbp-section--warm cp-check" id="check">
    <div class="dbp-section__inner dbp-section__inner--narrow">
      <h2>Check your ${e(c.name)} lot first</h2>
      <p class="dbp-section__lede">Type the address. The free Lot Check tells you what the lot likely allows, usually in a few seconds. Just the address. No name, no email.</p>
      ${checkForm(c, 'cp-address')}
      <p class="lc-microcopy">A first look, not a permit. Results say "likely" on purpose: your city has the final say.</p>
    </div>
  </section>

  <section class="dbp-section" id="paths">
    <div class="dbp-section__inner">
      <h2>What do you have to work with?</h2>
      <p class="dbp-section__lede">Pick the one closest to your lot. Each has its own way through in ${e(c.name)}.</p>
      <div class="cp-chooser">
        <div class="cp-chooser__picks" role="group" aria-label="What do you have to work with?">
          ${picks}
        </div>
        ${panels}
      </div>
    </div>
  </section>
${cityPlans}
${band(ph.build, [['First the plans.'], 'Then the permit.', 'Then the build.'], 'We draw the plans and stay with them through plan check. Your contractor takes it from there.')}
  <section class="dbp-section" id="steps">
    <div class="dbp-section__inner">
      <h2>How it goes in ${e(c.name)}</h2>
      <ol class="dbp-steps">
        ${steps}
      </ol>
    </div>
  </section>

  <section class="dbp-section dbp-section--warm" id="costs">
    <div class="dbp-section__inner">
      <h2>What it costs</h2>
      <div class="cp-tablewrap">
        <table class="cp-table cp-table--costs">
          <thead><tr><th scope="col">What</th><th scope="col">Amount</th><th scope="col">Notes</th></tr></thead>
          <tbody>
            ${costs}
          </tbody>
        </table>
      </div>
      <p class="cp-prose">${rich(c.costs.note)}</p>
      <p class="cp-source">Source: ${ext(c.costs.source)}</p>
    </div>
  </section>

  <section class="dbp-section" id="rules">
    <div class="dbp-section__inner">
      <h2>${e(c.name)}'s rules, briefly</h2>
      <ul class="dbp-bullets cp-rules">
        ${rules}
      </ul>
      <p class="cp-caveat">${rich(c.rules.caveat)}</p>
      <p class="cp-source">Source: ${ext(c.rules.source)}</p>
    </div>
  </section>

  <section class="dbp-section dbp-section--warm" id="ready">
    <div class="dbp-section__inner">
      <div class="cp-two">
        <div>
          <h2>Have this ready when you call</h2>
          <ul class="dbp-bullets">
            <li>The property address</li>
            <li>What you want to build, and who it is for</li>
            <li>Whether there is a garage, and if it is attached or detached</li>
            <li>Anything you have on paper: a survey, old plans, a correction letter from the city</li>
          </ul>
          <p class="cp-prose">That is enough for a first conversation. You get a written price before we draw anything.</p>
        </div>
        <div class="dbp-card cp-hall">
          <h3>At the City</h3>
          <ul class="cp-hall__lines">${hallLines}</ul>
          <ul class="cp-hall__links">${hallLinks}</ul>
        </div>
      </div>
    </div>
  </section>

  <section class="dbp-section dbp-section--dark" id="who">
    <div class="dbp-section__inner">
      <h2>A family firm, since 1991</h2>
      <p class="dbp-section__lede">Margarita Diaz, our principal designer, started this firm with Carlos A. Diaz Sr. in 1991 and still leads the work. We draw in one office, and you can walk in.</p>
      <ul class="dbp-bullets">
        <li><strong>What you get.</strong> The full set your city reviews and your contractor builds from: site plan, floor plans, elevations, sections and details, structural drawings and Title 24 energy calculations.</li>
        <li><strong>5.0 stars on Google, 9 reviews.</strong> "Professional, on time and honest… 5+ projects." <a href="${REVIEWS_URL}">Read our Google reviews</a></li>
        <li><strong>We don't build.</strong> We draw plans and stay with the set through plan check. Your city has the final say.</li>
        <li><strong>Our office.</strong> 10514 Long Beach Blvd, Lynwood. Monday to Friday, 9 to 5. <a href="${REVIEWS_URL}">Get directions</a></li>
      </ul>
    </div>
  </section>

  <section class="dbp-section" id="questions">
    <div class="dbp-section__inner dbp-section__inner--narrow">
      <h2>${e(c.name)} questions</h2>
      <div class="lc-faq">
        ${faqs}
      </div>
    </div>
  </section>
${band(ph.close, ['A casita for mom.', 'A rental that helps.', ['Room for the kids to stay close.']], 'It starts with knowing what your lot likely allows.')}
  <section class="dbp-section dbp-section--warm dbp-section--cta" id="call">
    <div class="dbp-section__inner dbp-section__inner--narrow">
      <h2>Talk to us about your ${e(c.name)} lot</h2>
      <p class="dbp-section__lede">Call and a real person answers, Monday to Friday, 9 to 5. Or leave your number and we call you.</p>
      <p><a class="dbp-btn dbp-btn--primary" href="${TEL}">Call ${PHONE}</a></p>
      <form class="cp-callback" id="cp-callback" novalidate>
        <p class="cp-callback__title">Rather we call you?</p>
        <div class="cp-callback__fields">
          <div class="lc-labeled"><label for="cb-name">Your name</label><input id="cb-name" class="dbp-input" type="text" name="name" autocomplete="name" required /></div>
          <div class="lc-labeled"><label for="cb-phone">Phone</label><input id="cb-phone" class="dbp-input" type="tel" name="phone" autocomplete="tel" required /></div>
        </div>
        <button type="submit" class="dbp-btn dbp-btn--dark">Have Us Call You</button>
        <p class="lc-microcopy" id="cb-note" aria-live="polite">We use your number to call you back about your project, and for nothing else.</p>
      </form>
      <p class="lc-hero-call"><span lang="es">Si su lote no funciona, se lo decimos. La respuesta es gratis. Hablamos Español.</span></p>
    </div>
  </section>

  <section class="dbp-section cp-sources" id="sources">
    <div class="dbp-section__inner dbp-section__inner--narrow">
      <h2 class="cp-sources__title">Where these facts come from</h2>
      <ul class="cp-sources__list">${sources}<li><a href="https://www.hcd.ca.gov/policy-and-research/accessory-dwelling-units" target="_blank" rel="noopener">California HCD: accessory dwelling units</a></li></ul>
      <p class="cp-source">Updated ${e(c.updated)}. Cities change their pages; if you spot something out of date, call us.</p>
    </div>
  </section>

  </main>

${footer(cities, c)}
${bar}
  <script src="/city.js"></script>
</body>
</html>
`;
}

export function renderHub(cities = CITIES) {
  const url = `${ORIGIN}${BASE}/`;
  const title = 'ADU Plans by City in Los Angeles County | Diaz Blueprint';
  const description = `Permit-ready ADU plans for ${cities.length} cities in Los Angeles County. What each city offers, what it asks for, and what plans cost. Hablamos Español. 323.566.8096`;
  const chips = cities.map((c) => `<a class="lc-chipbtn" href="${BASE}/${c.slug}/">${e(c.name)}</a>`).join('\n          ');
  const cards = cities
    .map(
      (c) => `<a class="dbp-card cp-citycard" href="${BASE}/${c.slug}/">
          <h3>${e(c.name)}</h3>
          <dl>
            ${c.glance.slice(0, 3).map(([k, v]) => `<div><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`).join('\n            ')}
          </dl>
          <span class="cp-citycard__go">ADU plans in ${e(c.name)}</span>
        </a>`
    )
    .join('\n        ');
  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      business,
      website,
      {
        '@type': 'CollectionPage',
        '@id': `${url}#webpage`,
        url,
        name: title,
        description,
        inLanguage: 'en',
        dateModified: MODIFIED,
        isPartOf: { '@id': `${ORIGIN}/#website` },
        about: { '@id': BUSINESS_ID },
        hasPart: cities.map((c) => ({ '@type': 'WebPage', name: `ADU plans in ${c.name}`, url: cityUrl(c) })),
      },
    ],
  };
  return `${head({ title, description, url, jsonld, heroPhoto: 'adu-stucco' })}
<body class="cp cp--hub" data-city="hub" data-city-name="">
${header('ADU plans')}

  <main id="main" tabindex="-1">

  <section class="dbp-hero cp-hero" id="top">
    ${photo('adu-stucco', { eager: true, sizes: HERO_SIZES })}
    <div class="dbp-hero__inner">
      <div class="cp-hero-copy">
        <p class="lc-kicker">ADU plans · Los Angeles County</p>
        <h1>ADU plans, city by city</h1>
        <p class="dbp-hero__sub">California sets the floor. Each city adds its own rules, and some offer their own ready-made plans. Pick your city to see what it offers, what it asks for, and what plans cost.</p>
        <p class="cp-price"><strong>Plan sets start at $4,800.</strong> Structural and Title 24 energy calculations are included.</p>
        <div class="cp-actions">
          <a class="dbp-btn dbp-btn--primary" href="${TEL}">Call ${PHONE}</a>
          <a class="dbp-btn dbp-btn--outline" href="#check">Check my lot, free</a>
        </div>
        <p class="lc-hero-trust">Monday to Friday, 9 to 5. A real person answers, in English or Spanish.</p>
      </div>
    </div>
  </section>

  <section class="dbp-section" id="cities">
    <div class="dbp-section__inner">
      <h2>Pick your city</h2>
      <nav class="cp-citychips" aria-label="Cities">
          ${chips}
      </nav>
      <div class="cp-citygrid">
        ${cards}
      </div>
      <p class="cp-prose">Somewhere else in Los Angeles or Orange County? Call us: ${`<a href="${TEL}">${PHONE}</a>`}. We work across both.</p>
    </div>
  </section>

  <section class="dbp-section dbp-section--warm cp-check" id="check">
    <div class="dbp-section__inner dbp-section__inner--narrow">
      <h2>Or check your lot first</h2>
      <p class="dbp-section__lede">Type the address. The free Lot Check tells you what the lot likely allows, usually in a few seconds. Just the address. No name, no email.</p>
      ${checkForm(null, 'cp-address')}
      <p class="lc-microcopy">A first look, not a permit. Results say "likely" on purpose: your city has the final say.</p>
    </div>
  </section>

  </main>

${footer(cities, null)}
${bar}
  <script src="/city.js"></script>
</body>
</html>
`;
}

const START = '  <!-- city pages: generated by scripts/build-cities.mjs -->';
const END = '  <!-- /city pages -->';
export function sitemapBlock(cities = CITIES) {
  const urls = [`${ORIGIN}${BASE}/`, ...cities.map(cityUrl)];
  return `${START}\n${urls.map((u) => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${MODIFIED}</lastmod>\n  </url>`).join('\n')}\n${END}`;
}
export function withCities(sitemap, cities = CITIES) {
  const block = sitemapBlock(cities);
  const re = new RegExp(`${START.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${END.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);
  return re.test(sitemap) ? sitemap.replace(re, block) : sitemap.replace('</urlset>', `${block}\n</urlset>`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const pub = new URL('../public/', import.meta.url);
  for (const c of CITIES) {
    mkdirSync(new URL(`adu-plans/${c.slug}/`, pub), { recursive: true });
    writeFileSync(new URL(`adu-plans/${c.slug}/index.html`, pub), renderCity(c));
  }
  writeFileSync(new URL('adu-plans/index.html', pub), renderHub());
  const sm = new URL('sitemap.xml', pub);
  writeFileSync(sm, withCities(readFileSync(sm, 'utf8')));
  console.log(`built ${CITIES.length} city pages + hub: ${CITIES.map((c) => c.slug).join(', ')}`);
}
