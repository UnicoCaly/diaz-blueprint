// City page data: South Gate. Every city fact here was read from the City's own website or
// municipal code on 2026-11-30 (see `sources`). When the City changes a page, change it here
// and run `node scripts/build-cities.mjs`.
const PROGRAM = 'https://www.cityofsouthgate.org/Government/Departments/Community-Development/Building-Safety/ADU-Program';
const WORKSHOP = 'https://www.cityofsouthgate.org/files/assets/public/v/1/workshop2-south-gate-english.pdf';
const CODE = 'https://ecode360.com/48151388';

export default {
  slug: 'south-gate',
  name: 'South Gate',
  updated: 'December 2026',
  title: 'ADU Plans in South Gate, CA | Diaz Blueprint',
  description:
    "ADU and garage conversion plans for South Gate homes, from $4,800. See what the City's own plans cover and what your lot still needs. Hablamos Español. 323.566.8096",
  lede:
    'South Gate has its own ready-made ADU plans, and for some lots they are the right place to start. For others you need a set drawn for your house. Our office is on Long Beach Boulevard in Lynwood, next door to South Gate.',
  glance: [
    ["The City's own plans", '3 garage conversions and 1 new unit'],
    ['Largest ADU in the City code', '850 sq ft, or 1,000 with 2 or more bedrooms'],
    ['Side and rear setbacks', '4 feet for a new ADU'],
    ['How plans go in', 'By email, not at the counter'],
    ['City review', 'Planning, then Building: about 2 weeks each'],
    ['City Hall', 'Monday to Thursday. Closed Fridays'],
  ],
  chooser: [
    {
      pick: 'A detached garage',
      title: "The City's garage Standard Plans may fit",
      body: [
        'South Gate offers three Standard Plans for an existing detached garage: a single-car garage with an addition (about 408 square feet), a two-car garage (about 438), and a two-car garage with an addition (about 612, with one bedroom).',
        'They cover the floor plans and elevations. They are a head start, not a finished set.',
      ],
      need: [
        'A site plan of your lot',
        'Title 24 energy calculations',
        'Structural plans, if your garage needs them',
        'Approvals the City lists from other agencies, such as LA County Sanitation and Edison',
      ],
      next: 'Call us with the address and the size of the garage. We will tell you what it takes to finish the set for your lot.',
    },
    {
      pick: 'Open space in the yard',
      title: "The City's Permit-Ready plan, or a set of your own",
      body: [
        "The City's Permit-Ready plan is a new one-bedroom, one-bath unit of under 500 square feet. It includes the structural sheets. Its layout can't be changed. Only colors, window and door types and interior fixtures can.",
        "If you need two bedrooms, a different shape or more room, you need a custom set. South Gate's code allows up to 850 square feet, or 1,000 with more than one bedroom.",
      ],
      need: [
        'A site plan of your lot',
        'Title 24 energy calculations',
        'A solar design',
        'Enough clear yard for the unit and its 4-foot setbacks',
      ],
      next: 'Run the free Lot Check, or call us with the address. We will tell you which of the two is likely.',
    },
    {
      pick: 'An attached garage or a room in the house',
      title: 'A junior ADU or a custom conversion',
      body: [
        "The City's Standard Plans are drawn for detached garages, so they don't apply here.",
        'An attached garage or part of the house can become a junior ADU of up to 500 square feet, or a custom conversion. Either one needs its own plan set.',
      ],
      need: [
        'A plan set drawn for your house',
        'A separate entrance for the unit',
        'For a junior ADU: a small kitchen, and the owner living on the property if the bathroom is shared',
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
    heading: "What the City's plans cover",
    intro: "The City of South Gate's ADU Program offers four plan sets for lots with a single-family home.",
    head: ['Plan', 'What it is', 'Size'],
    rows: [
      ['Standard Plan, option A', 'Single-car garage conversion with an addition', 'About 408 sq ft, studio'],
      ['Standard Plan, option B', 'Two-car garage conversion', 'About 438 sq ft, studio'],
      ['Standard Plan, option C', 'Two-car garage conversion with an addition', 'About 612 sq ft, one bedroom'],
      ['Permit-Ready plan', 'New detached unit, one story', 'Under 500 sq ft, one bedroom'],
    ],
    leaves: [
      "The garage plans cover the floor plans and elevations. You still supply the site plan, the Title 24 energy calculations, and structural plans if your garage needs them. The City's own page says an architect or drafter must complete them.",
      "The Permit-Ready plan includes the structural sheets. You still supply the site plan, the Title 24 calculations and the solar design. Its layout can't be changed.",
    ],
    source: { label: 'City of South Gate ADU Program', url: PROGRAM },
  },
  steps: [
    ['Call, or check your lot', "Give us the address. We look up the lot and tell you what likely fits, and which of the City's plans, if any, suits it."],
    ['We measure', 'Someone from our office measures the site and the garage or the house.'],
    ['We draw, you review', 'A custom set, or the sheets that complete a City plan. You see everything before it goes in.'],
    ['The set goes to the City by email', "South Gate takes ADU plans by email. Planning reviews first, then Building and Safety. The City's page gives each about two weeks."],
    ['Corrections and other agencies', 'We work any corrections. The City also lists approvals from other agencies, such as LA County Sanitation and Edison.'],
    ['Permit, then your contractor builds', "We don't build, and we take no commission from any contractor."],
  ],
  costs: {
    rows: [
      ['Our plan set', 'From $4,800', 'Priced by your project. A full custom ADU set typically runs $9,000 to $14,000, with structural and Title 24 energy calculations included.'],
      ["City's estimate: design and permits, the usual way", '$20,000 to $30,000', 'For a unit of about 500 square feet.'],
      ["City's estimate with a garage Standard Plan", '$10,000 to $15,000', ''],
      ["City's estimate with the Permit-Ready plan", '$5,000 to $8,000', ''],
      ["City's estimate: construction", '$150,000 to $250,000', 'About $150,000 to $200,000 for a garage conversion and $200,000 to $250,000 for a new unit.'],
    ],
    note: "The City's figures come from its ADU workshop slides. They include permit fees and the slides carry no date. They are the City's estimates, not ours. Our price is for the plans.",
    source: { label: 'City of South Gate ADU Workshop 2 slides', url: WORKSHOP },
  },
  rules: {
    items: [
      "A new ADU sits at least 4 feet from the side and rear property lines. A garage you convert keeps the setbacks it has, and you don't replace the parking.",
      "South Gate's code caps an ADU at 850 square feet, or 1,000 square feet with more than one bedroom. A junior ADU is capped at 500.",
      'A converted garage loses its garage door. The code asks for a wall with at least one window or a door in its place.',
      'The roof, walls, windows and doors should match or resemble the main house.',
      'The code asks for washer and dryer hookups in the unit or in a shared space.',
    ],
    caveat:
      "South Gate is updating its ADU ordinance after a state review in March 2026. The state rules won't move. The City's own limits may, so check with us or with the City before you settle on a size.",
    source: { label: 'South Gate Municipal Code, chapter 11.43', url: CODE },
  },
  cityHall: {
    lines: [
      'City Hall: 8650 California Avenue, South Gate',
      'Open Monday to Thursday. Closed Fridays',
      'ADU Program questions: ADU@sogate.org',
    ],
    links: [
      { label: 'City of South Gate ADU Program', url: PROGRAM },
      { label: 'Talleres de ADU en español (Ciudad de South Gate)', url: 'https://www.cityofsouthgate.org/files/assets/public/v/1/workshop1-south-gate-spanish.pdf', lang: 'es' },
    ],
  },
  faqs: [
    ["Are South Gate's ADU plans free?", "The City doesn't post a price for using them. Its review form says an application fee is invoiced after processing. Ask the City for the current figure before you count on it."],
    ["Can I change the City's Permit-Ready plan?", 'Not the layout. The City allows changes to colors, window and door types and interior fixtures only. If you need a different layout, you need a custom set.'],
    ['My garage is attached to the house. Can I use a Standard Plan?', "The City's Standard Plans are drawn for existing detached garages. An attached garage can become a junior ADU or a custom conversion instead. Call us with the address and we'll tell you which is likely."],
    ['How long does South Gate take?', "The City's page describes two reviews of about two weeks each, once your email submittal is complete. California gives a city 60 days at most to act on a complete ADU application. Corrections add time, which is why a complete set matters."],
  ],
  allowTerms: ['an architect or drafter'],
  sources: [
    { label: 'City of South Gate ADU Program', url: PROGRAM },
    { label: 'City ADU Workshop 2 slides (plan sizes, cost estimates)', url: WORKSHOP },
    { label: 'South Gate Municipal Code, chapter 11.43', url: CODE },
  ],
};
