// City page data: Pico Rivera. Facts read from the City's own website and the PDFs it hosts on
// 2026-12-04 (see `sources`). The City's code publisher (ecode360) refused the fetch, so the ADU
// section is taken from the adopted zoning ordinance PDF on the City's Planning page. On
// 2026-10-05 the State found the City's ADU ordinance out of compliance with state ADU law; the
// City's own numbers below are attributed to its handout and may change when the code is amended.
const PREAPPROVED = 'https://www.pico-rivera.org/pre-approved-adu-plan/';
const PLANSET = 'https://www.pico-rivera.org/wp-content/uploads/2025/03/PICO-RIVERA-PRE-APPROVED-ADU-PLANS-03092025.pdf';
const PLANFAQ = 'https://www.pico-rivera.org/wp-content/uploads/2025/03/2.-Frequently-Asked-Questions_AB_Updated-31025.pdf';
const HANDOUT = 'https://www.pico-rivera.org/wp-content/uploads/ADU-Handout-Rev-1.8.2026_final.pdf';
const CODE = 'https://www.pico-rivera.org/wp-content/uploads/Ord.-1201.pdf';
const MEMO = 'https://www.pico-rivera.org/wp-content/uploads/State-ADU-Law-Compliance.pdf';
const FEES = 'https://www.pico-rivera.org/wp-content/uploads/FY-2026-27-Detail-Schedule-of-Fees-ADOPTED-4-28-26.pdf';
const ONLINE = 'https://www.pico-rivera.org/online-permit/';

export default {
  slug: 'pico-rivera',
  name: 'Pico Rivera',
  updated: 'December 2026',
  title: 'ADU Plans in Pico Rivera, CA | Diaz Blueprint',
  description:
    "ADU and garage conversion plans for Pico Rivera homes, from $4,800. See what the City's free plan covers and what your lot needs. Hablamos Español. 323.566.8096",
  lede:
    'Pico Rivera gives its residents one ready-made ADU plan at no charge: a new detached unit of 800 square feet with two bedrooms. A garage conversion, a junior ADU or any other size needs a set drawn for the lot. That is our work.',
  glance: [
    ["The City's free plan", 'One: a new detached ADU, 800 sq ft, 2 bedrooms'],
    ['Garage conversion plan from the City', 'None'],
    ['Largest ADU in the City code', '1,000 sq ft'],
    ['How plans go in', 'Online, with an account on the City portal'],
    ['City plan check', 'Standard turnaround of 4 to 6 weeks'],
    ['City ADU rules', 'Being amended after a state finding in 2026'],
  ],
  chooser: [
    {
      pick: 'Open space in the yard',
      title: "The City's free plan, or a set of your own",
      body: [
        "Pico Rivera's pre-approved plan is a new detached ADU on one story: 800 square feet, two bedrooms, one bath and a covered front porch. The City gives it to residents at no charge, and the set includes the structural sheets.",
        "The plan can't be modified. By the City's FAQ, a plan that is redrawn is no longer pre-approved and goes through the regular reviews. If you need a different size, shape or bedroom count, you need a custom set. The City's code allows up to 1,000 square feet.",
      ],
      need: [
        'A site plan of your lot, drawn to scale',
        'Title 24 energy calculations for your site',
        'A solar system, under its own permit',
        'A flat site with room for the unit, its 4-foot setbacks and 10 feet from the house',
      ],
      next: 'Run the free Lot Check, or call us with the address. We will tell you whether the City plan is likely to fit.',
    },
    {
      pick: 'A garage',
      title: 'A garage conversion, drawn for your garage',
      body: [
        "The City's free plan can't be used here. Its FAQ says the pre-approved plan is only for a new detached ADU, not for converting a detached garage or a storage room. A conversion needs its own set.",
        "A garage you convert keeps the setbacks it has, and you don't replace its parking. The City's handout doesn't apply its building-separation rule to an existing structure either.",
      ],
      need: [
        'A plan set drawn for your garage',
        'Structural calculations',
        'Title 24 energy calculations',
      ],
      next: 'Call us with the address and tell us whether the garage is attached or detached.',
    },
    {
      pick: 'A room inside the house',
      title: 'A junior ADU',
      body: [
        'A junior ADU is up to 500 square feet inside the walls of the single-family house. An attached garage counts. Pico Rivera allows one per single-family lot and asks for a recorded deed restriction.',
        "The City's handout still says the owner has to live on the property. State law now asks for that only when the junior ADU shares a bathroom with the main house, and the City has told its staff to follow state law where its code conflicts.",
      ],
      need: [
        'A plan set drawn for your house',
        'A kitchen with a two-burner stove, a sink and a small refrigerator',
        'A recorded deed restriction',
      ],
      next: 'Call us with the address. We will tell you what the house can likely take.',
    },
    {
      pick: "I'm not sure yet",
      title: 'Start with the address',
      body: [
        'That is the usual place to start. Type your address into the free Lot Check and you get a first answer in a few seconds. Or call, and we look the lot up with you.',
      ],
      need: ['Your property address', 'A rough idea of who the unit is for'],
      next: 'Check your lot above, or call 323.566.8096.',
    },
  ],
  cityPlans: {
    heading: "What the City's plan covers",
    intro: "Pico Rivera's Pre-Approved ADU Plans program offers one plan set. It is for a new detached unit only.",
    head: ['Part of the set', "In the City's plan", 'What you still bring'],
    rows: [
      ['The unit', 'New detached ADU on one story: 800 sq ft, 2 bedrooms, 1 bath, covered front porch', "Nothing. The plan can't be modified"],
      ['Structural sheets', 'Foundation plan, framing plan and structural details', 'A property line survey if you build within 5 feet of the line'],
      ['Site plan', 'A sample sheet only', 'A site plan of your lot, drawn to scale'],
      ['Title 24 energy', 'A sample analysis only', 'Registered calculations for your site'],
      ['Solar', 'Required, not drawn', 'A solar system under its own permit'],
    ],
    leaves: [
      "The plan is drawn for a slab foundation on a flat site with standard soil. On a slope or on expansive soil, the City says the set cannot be used.",
      "The City still runs a plan check for every lot. It asks for a signed hold-harmless agreement and an address request with a wet signature, and it asks you to verify any easements with Public Works before you submit.",
      "We draw the site plan and the sheets that complete the City plan, or a custom set when the City plan doesn't fit the lot.",
    ],
    source: { label: 'City of Pico Rivera, Pre-Approved ADU Plan', url: PREAPPROVED },
  },
  steps: [
    ['Call, or check your lot', "Give us the address. We look up the lot and tell you what likely fits, and whether the City's plan suits it."],
    ['We measure', 'Someone from our office measures the site and the garage or the house.'],
    ['We draw, you review', 'A custom set, or the sheets that complete the City plan. You see everything before it goes in.'],
    ["The set goes in through the City's Online Permit page", "Pico Rivera takes ADU applications online, and you need an account on its Virtual City Hall portal. The City lists ADUs and junior ADUs among the work that needs a zoning review, a plan check or both before a permit. For a pre-approved plan, it says Planning staff look at the application within 2 to 5 business days and then send the plan check fees."],
    ['Plan check, corrections and other agencies', "The City's FAQ gives plan check a standard turnaround of 4 to 6 weeks. Under state law a city has 60 days to act once the application is complete. We work any corrections. Before the permit, the City asks for a Los Angeles County Sanitation connection fee receipt and lists outside agency approvals as a next step."],
    ['Permit, then your contractor builds', "We don't build, and we take no commission from any contractor."],
  ],
  costs: {
    rows: [
      ['Our plan set', 'From $4,800', 'Priced by your project. A full ADU set typically runs $9,000 to $14,000, with structural and Title 24 energy calculations included.'],
      ["The City's pre-approved plan", 'Free to Pico Rivera residents', "According to the City's FAQ, which adds that other fees apply."],
      ['City plan check', '100% of the building permit fee, $400 minimum', "On the City's fee schedule adopted April 28, 2026. The Building Division gives you the figure when the plans are submitted."],
      ["Planning's zoning consistency review", '$176 or $352', 'The schedule lists a minor and a standard residential review. Ask Planning which one applies to your project.'],
      ['School district fee', 'Set by the school district', "The City's handout says school fees may apply. Under state law they don't apply to an ADU under 500 square feet."],
    ],
    note: "City fees are the City's and can change. An ADU of 750 square feet or less pays no impact fees. The City's own plan is 800, so ask the City what applies. Construction is your contractor's price.",
    source: { label: 'City of Pico Rivera user fee schedule, adopted April 28, 2026', url: FEES },
  },
  rules: {
    items: [
      'A new ADU sits at least 4 feet from the side and rear property lines. A garage or other legal structure you convert keeps the setbacks it has.',
      "The City's code caps an ADU at 1,000 square feet, and an attached one at half the size of the house as long as that still allows 800. A junior ADU is capped at 500.",
      "The City's handout puts a detached ADU at 16 feet and one story.",
      "The handout asks for 10 feet, wall to wall, between a new ADU and the house. That doesn't apply to a structure you convert.",
      'Parking is one space per ADU or per bedroom, whichever is less, and it can be tandem on the driveway. None is needed within a half mile walk of public transit, or when the ADU is part of the house or of an accessory structure.',
      'Outside walls, roof slope, windows and doors have to match the main house, and the ADU needs its own outside entrance.',
      'Rentals have to run 30 days or longer.',
    ],
    caveat:
      "These come from the City's ADU handout dated January 8, 2026 and section 18.22.030 of its zoning code. On October 5, 2026 the State found that the City's ADU ordinance, adopted December 9, 2025, does not comply with state ADU law. The City says it intends to amend the code and that its staff follow state law in the meantime. Confirm the numbers for your lot before you settle on a size.",
    source: { label: 'City of Pico Rivera ADU handout, January 8, 2026', url: HANDOUT },
  },
  cityHall: {
    lines: [
      'City Hall: 6615 Passons Boulevard, Pico Rivera',
      'Open Monday to Thursday, 7:30 a.m. to 5:00 p.m.',
      'Planning: 562-801-4476. Building and Safety: 562-801-4360',
    ],
    links: [
      { label: 'City of Pico Rivera, Pre-Approved ADU Plan', url: PREAPPROVED },
      { label: 'City of Pico Rivera Online Permit page', url: ONLINE },
      { label: 'City of Pico Rivera ADU handout', url: HANDOUT },
    ],
  },
  faqs: [
    ['Does Pico Rivera have free ADU plans?', "Yes, one. The City's Pre-Approved ADU Plans program gives residents a plan for a new detached ADU of 800 square feet, with two bedrooms and one bath, at no charge. You still bring a site plan of your lot and Title 24 energy calculations for your site, and the City still runs its plan check and charges its fees."],
    ["Can I use the City's plan to convert my garage?", "No. The City's FAQ says the pre-approved plan is only for building a new detached ADU, not for converting a detached garage or a storage room. A garage conversion needs its own plan set. A garage you convert keeps the setbacks it has, and you don't replace its parking."],
    ["Can I change the City's plan?", "Not and keep it pre-approved. The City's FAQ says you may hire a licensed design professional to redraw it, but the redrawn plan then goes through Planning's zoning consistency review and Building's plan check like any other set. If you need a different size or layout, call us about a custom set. Our structural sheets are prepared with a licensed structural engineer."],
    ['Is Pico Rivera changing its ADU rules?', "Yes. On October 5, 2026 the State's housing department found that the City's ADU ordinance does not comply with state ADU law. In a memo dated November 17, 2026, the City said it intends to amend its zoning code, and that staff follow state law wherever the code conflicts with it. The state rules won't move. The City's own numbers may, so check with us or with the City before you settle on a size."],
  ],
  allowTerms: [
    'a licensed design professional',
    'a licensed structural engineer',
  ],
  sources: [
    { label: 'City of Pico Rivera, Pre-Approved ADU Plan', url: PREAPPROVED },
    { label: "The City's pre-approved ADU plan set", url: PLANSET },
    { label: 'Pre-Approved ADU Plans, Frequently Asked Questions', url: PLANFAQ },
    { label: 'ADU handout, version dated January 8, 2026', url: HANDOUT },
    { label: 'Zoning code, section 18.22.030 (Ordinance No. 1201)', url: CODE },
    { label: 'State ADU Law Compliance memo, November 17, 2026', url: MEMO },
    { label: 'User fee schedule, adopted April 28, 2026', url: FEES },
    { label: 'Online Permit page', url: ONLINE },
  ],
};
