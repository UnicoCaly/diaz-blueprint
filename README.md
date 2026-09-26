# DBP Lot Check

Free ADU feasibility checker for Diaz Blueprint & Drafting Services — diazblueprint.com.
A homeowner enters their address; the tool reads public county parcel records, applies
California state ADU law, and returns a hedged verdict ("Likely Buildable" / "Likely
Buildable — with conditions" / "Needs a Closer Look") with types, sizes, and ballpark costs.

**Stack:** static HTML/CSS/JS + Cloudflare Pages Functions. No build step, no framework,
no paid APIs, no API keys.

```
public/            the landing page (index.html, styles.css, app.js)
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

### Bilingual (English + Spanish) — Spanish held back for this deploy
Audit decision B2, approved by Carlos 2026-09-15. `/` is English and stays the default.

**As of 2026-09-25 the Spanish page does not ship.** Carlos asked for the English half to
merge now and for `/es/` to wait until Margarita has read the Spanish string sheet, which
B2 requires. The single commit "Hold /es/ back until Margarita reviews the Spanish" removes
`public/es/index.html`, the header Español/ES link, the hreflang alternates, the
`og:locale:alternate`, the `/es/` sitemap entry and `test/es.test.js`.

**Reverting that commit restores the code, but it does not restore a shippable page.**
The revert applies cleanly and the suite goes green at 131/131 — and no test catches
any of the three things that are still wrong, so green is not the signal here:

1. `public/es/index.html` still opens with `<h1 class="lc-h1-stack">`, and the hero
   commit deleted every `.lc-h1-stack` rule from `styles.css`. The Spanish headline
   comes back as an unstyled default `<h1>`.
2. `/es/` comes back with the hero order Carlos rejected on 2026-09-25 — the lede and
   the goal chips still inside the hero, the product-name headline, the long label.
3. `/es/` keeps its one `.lc-goalrow` inside `<section class="dbp-hero">`, so
   `document.querySelector('.dbp-section .lc-goalrow')` finds nothing and the result
   card's goal-capture clone silently does not render. (It is a clean no-op now
   rather than an empty div with margins, but the capture is still missing.)

So `/es/` needs the new direct hero in Spanish before it can deploy: a Spanish H1 in
place of the stacked one, the shortened label, the tightened microcopy, the lede split
in two below the form, the goal row moved into "Las razones casi no cambian", the
placeholder without its `ej.` prefix, and `Hablamos Español` in the header. That is new
Spanish prose, which is exactly what Margarita's review is for — so it belongs in the
same pass as the review, not as separate debt.

Everything the Spanish page runs on is still here and untouched: `STRINGS.es` in
`public/app.js`, the Spanish rules tables in `shared/rules.js`, the `lang` parameter on
`/api/check` and on the lead payload, the `[ES]` subject prefix, and the `.lc-lang-link`
CSS. `test/strings.test.js` still holds `STRINGS.es` to the Spanish voice rules, so the
reviewed strings cannot drift while the page is on the shelf.

What ships today is English only, with the Spanish signal carried by three things that
are on the page right now: `Hablamos Español` in the sticky header (the one surface that
follows the visitor down a 12,863px page), the hero Spanish line with the phone number
on it, and the Spanish in the trust block and the FAQ. The `WebSite` JSON-LD keeps
`"inLanguage": ["en", "es"]` on purpose — it describes this page, which does carry
Spanish, and unlike hreflang it does not point at a URL that would 404.

When `/es/` comes back: nothing redirects by browser language — a visitor switches with
the header link ("Español" / "English"), which stays visible on phones. Both pages carry
the same three hreflang alternates (en, es, x-default → English) and both are in
`public/sitemap.xml` with `xhtml:link` alternates. `/es/` reuses the same `styles.css`,
`ds.css` and `app.js` by absolute path, and shares one business entity in JSON-LD (the
same `@id` on www.diazblueprint.com — never a second business node).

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
