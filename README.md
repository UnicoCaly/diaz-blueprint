# DBP Lot Check

Free ADU feasibility checker for Diaz Blueprint & Drafting Services — diazblueprint.com.
A homeowner enters their address; the tool reads public county parcel records, applies
California state ADU law, and returns a hedged verdict ("Likely Buildable" / "Likely
Buildable — with conditions" / "Needs a Closer Look") with types, sizes, and ballpark costs.

**Stack:** static HTML/CSS/JS + Cloudflare Pages Functions. No build step, no framework,
no paid APIs, no API keys.

```
public/            the landing page (index.html, styles.css, app.js)
public/es/         the Spanish page (index.html only — same CSS/JS, absolute paths)
functions/api/     serverless endpoints — check.js (feasibility), lead.js (callbacks)
shared/rules.js    the ADU rules engine (pure functions, unit-testable)
shared/geocode.js  address -> coordinates + county (US Census geocoder, no key)
shared/parcels.js  lon/lat -> parcel facts (LA Assessor + OC OCPW, no key)
test/              node --test unit tests (rules engine, lookups, /api/check reasons, UI strings)
schema.sql         D1 table for leads
package.json       type:module + the test/dev/deploy scripts
```

### How /api/check works
`address` → `shared/geocode.js` (US Census) → `shared/parcels.js` (LA Assessor for
Los Angeles County, OC OCPW for Orange County) → `shared/rules.js` (CA statewide ADU
law, Gov. Code §§66310–66342) → a hedged result card. LA records carry real use codes
(high-confidence verdicts); OC publishes less, so OC lots are hedged to "with
conditions." Anything outside LA/OC, or a parcel record that can't be read, falls
through to "Needs a Closer Look" with the phone path — never a definitive answer. An
address the geocoder can't find (or can't reach) gets an inline fix-it prompt at the
form that was used, which also ends at the phone number.

The Census geocoder rejects any address string over 100 characters outright, and
that rejection reads back as a plain no-match — so the visitor would be told to
"add the city", which makes an already-too-long address worse. Both address inputs
carry `maxlength="100"`, and `checkAddress()` clamps what it sends to
`GEOCODE_MAX_CHARS` while keeping the visitor's full text for the card and the lead.

### Sticky-header offset
`#results` and `#pro-lane` are scrolled to programmatically, and the sticky header
would cover their first 30–40px if `scroll-margin-top` were a hard-coded guess —
which is exactly what happened when the header grew from 68px to 120px on phones.
`app.js` measures the rendered header into `--lc-header-offset` on load, on resize,
and immediately before every programmatic scroll; `styles.css` keeps per-breakpoint
static values as the no-JS fallback. If you change a header rule, `test/layout.test.js`
checks the fallbacks still clear their header, and
`scratchpad/lc-sept/scripts/qa-geometry.mjs` measures the real thing in Chromium.

### City landing pages (`/adu-plans/<city>/`)
One page per city, built from data, on the same Cloudflare Pages project as the Lot Check.
Added 2026-11-30 for South Gate, Lynwood, Downey and Huntington Park, plus a hub at
`/adu-plans/`. Ten more were added in December 2026: Bellflower, Carson, Compton, Gardena,
Lakewood, Long Beach, Norwalk, Paramount, Pico Rivera and Torrance.

- **Data:** `cities/<city>.mjs`, one file per city. Every city fact in it was read from that
  city's own website or municipal code; `sources` lists where. `cities/index.mjs` lists the
  cities, and the hub shows them alphabetically.
- **Adding a city:** `cities/RESEARCH.md` is the brief: what to find, the state-law baseline,
  the shape of the data file, the wording rules, and how to record evidence (one entry per
  fact, with the address and the exact words). Then
  `python3 scripts/check-city-facts.py <folder of *.facts.json> [slug]` fetches each address
  as plain curl and looks for the words. A site that refuses is reported as "refused" and is
  read by a person in a browser; the script never pretends to be one. A quote that is found
  proves the words are there, not that the claim is right, so a person still reads the claims.
- **Template and build:** `node scripts/build-cities.mjs` writes
  `public/adu-plans/<city>/index.html`, the hub, and the city block in `public/sitemap.xml`.
  The output is committed, so Cloudflare needs no build step.
- **Styles and behavior:** `public/city.css` and `public/city.js`, on top of `ds.css` and
  `styles.css`. The pages reuse the Lot Check header, buttons, inputs and footer.
- **What a page lets a visitor do:** call (the number is in the header, the hero, each
  "way through", and a fixed bar on phones), check their lot, or leave a number for a call back.
  - *Lot Check handoff:* the address typed on a city page is put in `sessionStorage`
    (`lc_handoff`) and the visitor is sent to `/`, where `app.js` reads it once, clears it and
    runs the check. The address is never in a URL, so it stays out of analytics and logs.
  - *Callback form:* posts to the same Formspree inbox as the Lot Check, with the city in the
    subject line.
- **Photos:** a hero photo and two photo bands per page, from `public/assets/photos/`. They
  are Adobe Stock pictures, not Diaz Blueprint projects; no description says otherwise and the
  footer tells the visitor. `PHOTOS` in `scripts/build-cities.mjs` lists them (description,
  crop position); `photosFor()` picks the three for a page, and a city can override any of
  them with `photos: { hero, build, close }` in its data file. To add one:
  `python3 scripts/prepare-photos.py <original> <name>` writes the three web sizes; then add
  `<name>` to `PHOTOS`. Originals stay out of the repository.
- **Parallax:** CSS only (`public/city.css`, "Photos and parallax"). A photo is taller than
  its box and drifts as the box crosses the screen, using scroll-driven animations. It is a
  still photo where the browser does not support them and for anyone who has asked for
  reduced motion. No scroll listener, nothing fixed to the viewport.
- **Analytics:** GA4 loads on these pages only when the hostname is
  `lotcheck.diazblueprint.com`, so previews and local copies send nothing. Events:
  `click_to_call`, `city_path_pick`, `lot_check_handoff_start`, `generate_lead`, each with
  `page_city`; and `lot_check_handoff` on the Lot Check itself.
- **Tests:** `test/cities.test.js` fails if the committed pages are out of date with the data
  or the template, if a page breaks the voice and honesty rules, if a city fact has no source
  link, or if the handoff key or the lead inbox drift from `app.js`.
- **To add a city:** copy a file in `cities/`, fill it in from the city's own pages, add it to
  `cities/index.mjs`, run the build, run `node --test`.
- **Not on these pages yet:** a "reviewed by" line (add it only after Margarita has read the
  page), Spanish versions, and real project photos.

### Bilingual (English + Spanish)
Audit decision B2, approved by Carlos 2026-09-15. `/` is English and stays the default;
`/es/` (`public/es/index.html`) is the Spanish page. It was held back on 2026-09-25
(commit 2cefc77) and restored on 2026-11-30 by reverting that commit on branch
`lc-es-launch`. The revert conflicted in three places (the header block in
`public/index.html`, this section, `test/es-holdback.test.js`); each was resolved in
favour of what `main` had gained since.

Nothing redirects by browser language. Each header has exactly one language control,
in the same slot on both pages and visible at every width (after the phone number;
stacked under it below 760px):

- `/` — the approved phrase `Hablamos Español` is itself the link to `/es/`.
- `/es/` — `English`, the link back to `/`.

The earlier `Español` / `ES` switch is retired; do not add a second control.
`.dbp-header__espanol` sizes the slot and `.lc-lang-link` adds only an underline, white
text and a tap area on a pseudo-element, so the header heights in `test/layout.test.js`
still apply. Those were measured on 2026-09-25, before the phrase was a link; the tap
area (about 44px tall on wide screens, about 26px on phones) is arithmetic from them
and has not been measured in a browser.

Both pages carry the same three hreflang alternates (en, es, x-default → English) and
mirrored `og:locale` / `og:locale:alternate`, and both are in `public/sitemap.xml` with
`xhtml:link` alternates. `/es/` reuses `styles.css`, `ds.css` and `app.js` by absolute
path and has the same sections, ids and `app.js` hooks as `/`, in the same order
(`test/es.test.js` compares the two pages directly). JSON-LD: one business entity,
`https://www.diazblueprint.com/#business` — full on `/`, identity fields only on `/es/`,
never a second business node — and one `WebSite` node that says the same thing on both
pages. No `aggregateRating`; the Google review count (5.0, 9 reviews on 2026-11-30) is
hand-typed copy, twice per page.

`/es/` is not a word-for-word translation; where it says something different on
purpose, the 2026-09-15 string sheet records why. The ones a reader will notice:
Margarita is "nuestra diseñadora principal", without "architect-educated"; reviews
written in English are quoted in translation and marked *(traducida del inglés)*; the
handbook section says the handbook is in English; the footer carries only the Spanish
tagline; and the last FAQ asks who answers a call in Spanish. Sections, prices and
every other figure are the same on both pages.

How the language flows through:
- `public/app.js` reads `<html lang>` into `LANG` and picks `STRINGS.en` / `STRINGS.es`.
  Add a language by adding a table — the render code never holds a literal string.
- `app.js` sends `lang` in the `/api/check` body (the endpoint also accepts `?lang=`).
- `functions/api/check.js` owns the lookup-stage copy (`LOOKUP_COPY`); `shared/rules.js`
  owns the verdict copy (`COPY`). Both fall back to English for any unknown language,
  and every response echoes the `lang` it answered in.
- Leads carry `lang`, and Spanish leads get an `[ES]` prefix on the Formspree subject so
  Margarita knows to call in Spanish. Every GA4 event carries a `lang` parameter.

Spanish rules (enforced by `test/rules.test.js`, `test/strings.test.js`, `test/es.test.js`):
usted throughout, sizes in "pies cuadrados", the verdict always hedged with "probable",
no "¡", no exclamation marks, no form of "garantiz*" anywhere, and the Spanish AVOID list
(exclusivo, de lujo, premium, soluciones, sin igual, el mejor, no se lo pierda, por tiempo
limitado, actúe ahora). Spanish copy is written and human-reviewed, never machine-translated.

Every response carries a `reason` so outcomes can be told apart (the page sends it
with the `lot_check_result` GA4 event):

| reason | what happened | what the page shows |
| --- | --- | --- |
| `evaluated` | parcel read, rules applied | the verdict card |
| `non_residential` / `no_dwelling` / `unclassified` | the parcel record is unusual | Needs a Closer Look card |
| `outside_coverage` | a real address outside LA / OC | Needs a Closer Look card, out-of-area ask line |
| `parcel_miss` / `parcel_error` | no parcel record / the county service didn't answer | Needs a Closer Look card |
| `geocode_miss` | the Census geocoder found no match | inline fix-it prompt at the form that was used |
| `geocode_error` | the Census geocoder didn't answer | inline outage prompt at the form that was used |

`shared/geocode.js` and `shared/parcels.js` resolve `null` for a true no-match and
reject (`GeocodeError` / `ParcelLookupError`) for an HTTP error, timeout, network
failure or unreadable response, which is how a miss is told apart from an outage.

Other GA4 events (none carries the address, a name or a phone number):
`lot_check_run`, `lot_check_result {verdict, reason}`, `lot_check_error` (the
/api/check request itself failed), `lead_form_start {verdict}` (first focus or input in
the call-back form, once per result card), `faq_open {question}` (any `<details>`
opened; summary text, 60 characters max), `click_to_call`, `generate_lead`.

## Run locally

```bash
npx wrangler pages dev
# → http://localhost:8788
```

The feasibility check calls live public APIs (US Census geocoder, LA County Assessor,
OC GIS), so local dev needs internet access.

## Tests

```bash
node --test
```

## Deploy (Cloudflare Pages)

```bash
npx wrangler pages deploy
```

Or connect the folder to a Pages project in the Cloudflare dashboard. Suggested route:
`diazblueprint.com/lot-check` or `lotcheck.diazblueprint.com`.

### Lead capture (set up at least one before launch)

Callback requests from the result card POST to `/api/lead`. A lead is captured two
ways, for redundancy, so one never silently disappears:

1. **D1 storage** — the durable record.
   ```bash
   npx wrangler d1 create dbp-lotcheck-leads
   # paste the printed [[d1_databases]] binding into wrangler.toml (template is there)
   npx wrangler d1 execute dbp-lotcheck-leads --remote --file=./schema.sql
   ```
2. **Real-time alert** — what actually pages a human. Set a Slack / Zapier / Make /
   Discord incoming webhook (Zapier can relay to SMS or email):
   ```bash
   npx wrangler pages secret put LEAD_WEBHOOK_URL
   ```

`/api/lead` returns `ok:true` only when the lead was actually stored or alerted. If
neither is configured, the page tells the visitor to call rather than falsely
confirming a callback. **Set up at least one before launch** — ideally both.

Read leads anytime:

```bash
npx wrangler d1 execute dbp-lotcheck-leads --remote \
  --command "SELECT created_at, name, phone, address, verdict, source FROM leads ORDER BY id DESC LIMIT 50"
```

## Honesty guardrails (do not remove)

- Results are always **"likely"** — the engine never issues a definitive yes or no.
  An automated check cannot see easements, fire zones, coastal overlays, HOA rules,
  or a city's mood at the counter. The copy and the legal footer say so.
- Commercial/unknown/odd parcels fall through to **"Needs a Closer Look"** + call CTA.
- No dead ends — a missed address gets an inline fix-it prompt that still ends at the
  phone number; results are never gated. Every path ends at the phone number:
  323.566.8096.
- The plan-set price (from $4,800, priced by project) stays on the page (qualification by transparency).

— Prepared by Proágo for Diaz Blueprint & Drafting Services, June 2026.
