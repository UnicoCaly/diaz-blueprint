# How a city page is researched and written

This is the brief for whoever fills in a new `cities/<slug>.mjs`. It was written on
2026-12-04 for a batch of ten cities and is kept so the next batch is done the same way.

## What you are making

Diaz Blueprint & Drafting Services is a family drafting firm in Lynwood, California (est.
1991). It draws permit-ready plan sets for ADUs, garage conversions and junior ADUs. It does
not build. Each city page at `lotcheck.diazblueprint.com/adu-plans/<slug>/` tells a
homeowner in that city what the City itself offers and asks for, what plans cost, and how to
reach the firm.

For one city you produce three files:

1. `cities/<slug>.mjs` in this repository: the page's data.
2. `<vault>/reports/2026-12-04-city-research/<slug>.md`: the evidence, for a person to read.
3. `<vault>/reports/2026-12-04-city-research/<slug>.facts.json`: the same evidence, for a
   script to check.

`<vault>` is `/Users/Unico_Caly 1/Projects/Diaz Blueprint/Diaz Blueprint`.

Read these before you write anything: `cities/downey.mjs` (a city with no ready-made plans),
`cities/south-gate.mjs` (a city with its own plans, so it has a `cityPlans` table) and
`cities/lynwood.mjs`. Match their structure, length and tone.

## The one rule that matters most

**Every city fact on the page comes from that city's own official source, read by you
today, and is recorded with its address and the exact words.** If you cannot find a fact on
an official source, leave it off the page and say so in your report. Do not fill a gap from
memory, from a builder's or a competitor's website, from a news article, or by assuming the
city matches the state default. A shorter true page is the goal. A wrong fee or a wrong rule
on a drafting firm's website costs it a client.

Official sources are: the city's own website and the PDFs it hosts (handouts, checklists,
fee schedules, ordinances, staff reports); the city's municipal code on the publisher the
city links to (ecode360, Municode, American Legal, Code Publishing, QCode); the local school
district's own page for the school fee; and California HCD or the Government Code for state
law. Nothing else.

## What to find

Look for each of these. Record "not found" when you cannot find one.

- **Ready-made plans.** Does the City offer pre-approved, standard or permit-ready ADU
  plans? State law (AB 1332) required every city to set up a pre-approval program by
  2025-01-01, so there is usually a page even when no plans are listed. If there are plans:
  how many, what kind (garage conversion or new construction), sizes, bedrooms, what they
  include, what they leave to the owner, whether they can be changed, and any cost.
- **The ADU page and handouts.** The City's ADU information page, submittal checklist and
  any handout or FAQ.
- **The code section.** The municipal code section on ADUs and junior ADUs, with its number,
  and the date of the latest amendment if shown.
- **Size, height, setbacks, number of units** as the City's own code or handout states them.
- **Parking** and replacement parking for a garage conversion.
- **Design rules** a homeowner would notice: matching materials, entrances, windows,
  landscaping, a required covenant or deed restriction.
- **How plans go in.** Online portal (which one), email or counter. Any step that comes
  before Building, such as a Planning review or a separate application.
- **Review time** as the City states it.
- **Fees** on the City's own schedule: plan check, the Planning application if there is one,
  impact fees, and the school district fee per square foot with the district's name.
- **Who may prepare plans**, if the City says. Record its exact words.
- **City Hall.** Street address, Planning and Building phone numbers, counter hours, closed
  days.
- **Spanish materials** the City publishes about ADUs, if any.
- **Anything unusual**: an ordinance being amended, a state finding against the City's
  ordinance, a moratorium, a utility or sewer requirement, a fire access rule.

## State law, already checked

These were checked against the Government Code on 2026-11-30. Use them as written when the
City's own material says the same or simply defers to state law. Do not restate state law in
other words, and do not add state rules that are not on this list.

- A new ADU can be 4 feet from the side and rear property lines.
- A city must allow an ADU of at least 850 square feet, or 1,000 with more than one bedroom,
  and cannot use lot coverage, floor area or open-space rules to block one of 800 square feet.
- A detached ADU can be at least 16 feet tall.
- A garage converted to an ADU keeps the setbacks it has, and its parking is not replaced.
- No ADU parking is required within a half mile walk of public transit.
- A junior ADU is up to 500 square feet inside a single-family house. The owner has to live
  on the property only when the junior ADU shares a bathroom with the main house.
- An ADU of 750 square feet or less pays no impact fees. A larger one pays in proportion to
  the main house.
- A school district fee does not apply to an ADU under 500 square feet.
- A city has 60 days to act once the application is complete.
- Rentals have to run 30 days or longer.

Where a City's website or online code is older than current state law (for example it still
requires the owner to live on the property for every junior ADU), do not print the outdated
rule as the rule. Leave it off the page, or say what the City's page says and that state law
now differs, only if the point is on the list above. Record the conflict in your report.

## The data file

Copy the shape of `cities/downey.mjs` exactly. The tests fail on anything else.

- `slug`: lowercase, hyphens. `name`: the city's name. `updated: 'December 2026'`.
- `title`: `ADU Plans in <City>, CA | Diaz Blueprint`. 62 characters at most.
- `description`: 165 characters at most, and it must contain `323.566.8096`.
- `lede`: two or three sentences. Lead with what is true and useful about this city.
- `glance`: exactly six `[label, value]` rows, each value short. The first three also appear
  on the hub page, so put the most telling facts first.
- `chooser`: three or four choices for "What do you have to work with?". Each has `pick`,
  `title`, `body` (one or two paragraphs), `need` (two to four items) and `next`.
- `cityPlans`: `null` when the City offers no plans. Otherwise `heading`, `intro`, `head`
  (column names), `rows`, `leaves` (paragraphs on what the plans leave to the owner) and
  `source`. See `cities/south-gate.mjs`.
- `steps`: six `[title, body]` pairs. Steps 1 to 3 and step 6 follow Downey's wording.
  Steps 4 and 5 are how plans go in and get reviewed in this city.
- `costs.rows`: three to five `[what, amount, note]` rows. The first is always
  `['Our plan set', 'From $4,800', 'Priced by your project. A full ADU set typically runs $9,000 to $14,000, with structural and Title 24 energy calculations included.']`.
  The others are City fees you found. Leave out a fee you could not find.
- `costs.note`, `costs.source`, `rules.items` (five to seven), `rules.caveat` (where the
  rules come from and their date), `rules.source`.
- `cityHall.lines` (address, phones, hours) and `cityHall.links` (two or three; add
  `lang: 'es'` to a link whose target is in Spanish).
- `faqs`: exactly four `[question, answer]` pairs that a homeowner in this city would ask.
  One should be about ready-made or free plans.
- `allowTerms`: see "Words" below.
- `sources`: three or more `{ label, url }`. Every address in the file is `https://` and
  returned the page when you checked it.

Strings are plain text. No HTML and no markdown. Use double quotes around a string that
contains an apostrophe. The phone number `323.566.8096` becomes a link by itself.

When the file is written, check that it loads:
`node -e "import('./cities/<slug>.mjs').then(m => console.log(m.default.name, m.default.glance.length, m.default.faqs.length))"`

## Words

The page speaks in the firm's voice: plain, practical, warm, and sure of itself without
saying so. Short sentences. It reads like a neighbor who has done this for 35 years.

- No exclamation marks. No superlatives.
- Never use: industry-leading, best-in-class, cutting-edge, solutions, leverage, synergy,
  luxury, premium, exclusive, act now, don't miss out, limited time, seamless, elevated,
  eco-conscious.
- **Never call the firm or its work "architect", "architectural" or "licensed".** Say
  drafting, plans, drawings, designer. Those words may appear only where the City's own
  requirement uses them (for example "structural plans stamped by a licensed engineer or
  architect"). When they do, add the exact phrase as it appears on the page to `allowTerms`.
  The fixed phrase "prepared with a licensed structural engineer" is approved for the firm's
  structural drawings; if you use it, add `'a licensed structural engineer'` to `allowTerms`.
- Feasibility is always "likely". Never promise an approval, a timeline or a price for the
  City's side. Never write "guarantee" or "we promise".
- Say nothing about the firm that is not in the three example files. In particular, do not
  claim past projects in this city, a relationship with the City, a distance, or a drive time.
  The office is at 10514 Long Beach Boulevard, Lynwood, open Monday to Friday, 9 to 5.
- Do not write "reviewed by". Do not add ratings.
- Write "the City" (capital C) for the city government and "the city" for the place.

## The evidence files

`<slug>.facts.json` is a list. It has one entry for every city fact that appears anywhere in
the data file:

```json
[
  {
    "where": "glance[0]",
    "claim": "The City lists four pre-approved plans",
    "url": "https://www.example-city.gov/adu",
    "quote": "the exact words from that page, copied, 6 to 40 words",
    "type": "html"
  }
]
```

`type` is `html` or `pdf`. The quote has to be copied character for character from the
source, from one unbroken run of text, because a script will fetch the address and look for
it. If a page builds its text with JavaScript and a plain request does not return it, say so
in `"note"` and give the quote anyway.

`<slug>.md` is for a person: the sources you read with their addresses and dates, a table of
each fact with its source, what you could not find, where sources disagree, and anything the
firm's owner should know before the page goes live.

## Working rules

- Use web search and page fetches for research. If a site refuses the fetch (a 403, a
  "verify you are human" page, a block notice), **do not work around it**: no `curl` with a
  browser user agent, no added headers, no proxies or caches of the page. Look for the same
  fact on another official page that does answer (the code publisher, a PDF handout, the fee
  schedule). If there is none, leave the fact off the page and list the address under "could
  not read" in your report, so a person can open it in a browser.
- Do not open any page on `diazblueprint.com`.
- Touch only your three files. Do not edit `cities/index.mjs`, do not run the build, and do
  not run any git command. Another worker is writing the other cities at the same time.
- End with a short report: whether the City offers ready-made plans, the three most useful
  facts you found, everything you could not verify, and every conflict between sources.
