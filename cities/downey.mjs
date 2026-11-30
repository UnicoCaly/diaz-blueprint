// City page data: Downey. Facts read from the City's own website and municipal code on
// 2026-11-30 (see `sources`). Where the City's fact sheets (September 2025) differ from the
// code as amended on 2026-06-09, the code is used.
const HUB = 'https://www.downeyca.org/our-city/departments/adu-information';
const PREAPPROVED = 'https://www.downeyca.org/our-city/departments/community-development/building-safety-division/preapproved-adu-plans';
const CODE = 'https://ecode360.com/44401643';
const WHO = 'https://www.downeyca.org/our-city/departments/community-development/building-safety-division/who-is-authorized-to-prepare-plans';

export default {
  slug: 'downey',
  name: 'Downey',
  updated: 'December 2026',
  title: 'ADU Plans in Downey, CA | Diaz Blueprint',
  description:
    'Permit-ready ADU and garage conversion plans for Downey homes, from $4,800, structural and Title 24 included. Hablamos Español. 323.566.8096',
  lede:
    'In Downey, a single-family lot can have up to two ADUs and a junior ADU. The City has no ready-made plans to hand you, so every ADU here starts with a set drawn for the lot. That is our work.',
  glance: [
    ['Pre-approved plans from the City', 'None available as of July 28, 2026'],
    ['On a single-family lot', 'Up to 2 ADUs and 1 junior ADU'],
    ['Largest ADU', '850 sq ft, or 1,000 with 2 or more bedrooms'],
    ['Exempt from lot coverage and design rules', 'ADUs of 800 sq ft or less'],
    ['How plans go in', 'Online only, since July 1, 2026'],
    ['City decision', '60 days once the application is complete'],
  ],
  chooser: [
    {
      pick: 'A garage',
      title: 'A garage conversion',
      body: [
        "A garage you convert keeps the setbacks it has, and you don't replace its parking. Converted space isn't held to the City's size limits, and Downey allows up to 150 extra square feet for a way in and out.",
        'If you take a detached garage down to build a new ADU in its place, the City reviews the demolition permit together with the ADU permit.',
      ],
      need: [
        'A plan set drawn for your garage',
        'Structural changes prepared, stamped and signed by an engineer',
        'Title 24 energy calculations',
      ],
      next: 'Call us with the address and tell us whether the garage is attached or detached.',
    },
    {
      pick: 'Open space in the yard',
      title: 'A new detached ADU',
      body: [
        'A new ADU can be up to 850 square feet for a studio or one bedroom, and 1,000 with two or more bedrooms. It sits 4 feet from the side and rear property lines and can be 16 feet tall.',
        "An ADU of 800 square feet or less is exempt from the City's lot coverage, floor-area, open-space and design standards. A larger one has to meet them, so 800 is often the size worth pricing first.",
      ],
      need: [
        'A plan set drawn for your lot',
        'One uncovered parking space, unless you are within a half mile walk of public transit',
        'A covered front entrance, with materials, colors and roof slope that match the house',
      ],
      next: 'Run the free Lot Check, or call us with the address.',
    },
    {
      pick: 'A room inside the house',
      title: 'A junior ADU',
      body: [
        'A junior ADU is up to 500 square feet inside the single-family house. An attached garage counts. It needs its own outside entrance and a small kitchen.',
        'The owner has to live on the property only when the junior ADU shares a bathroom with the main house. Junior ADUs are not allowed on multifamily property in Downey.',
      ],
      need: ['A plan set drawn for your house', 'A separate outside entrance', 'A small kitchen'],
      next: 'Call us with the address. We will tell you what the house can likely take.',
    },
    {
      pick: 'Room for more than one unit',
      title: 'Two ADUs and a junior ADU',
      body: [
        "Downey's code allows a single-family lot one new ADU, attached or detached, one ADU converted from existing space such as a garage, and one junior ADU inside the house.",
        'What the code allows and what your lot can hold are two different questions. The second one needs the lot looked at.',
      ],
      need: ['Your property address', 'A rough idea of which units matter most to you'],
      next: 'Call us with the address and we will look the lot up with you.',
    },
  ],
  cityPlans: null,
  steps: [
    ['Call, or check your lot', 'Give us the address. We look up the lot and tell you what likely fits.'],
    ['We measure', 'Someone from our office measures the site and the garage or the house.'],
    ['We draw, you review', 'You see the plans and ask for changes before anything goes to the City.'],
    ['Planning looks at the site plan first', 'Downey asks for a Planning review of the site plan before the Building submittal.'],
    ['The set is uploaded to the City', "Everything goes in through the City's Accela Citizen Access portal. Downey stopped taking paper plans on July 1, 2026. Once the application is complete, the City has 60 days to act on it."],
    ['Permit, then your contractor builds', "We work any corrections on the way. We don't build, and we take no commission from any contractor."],
  ],
  costs: {
    rows: [
      ['Our plan set', 'From $4,800', 'Priced by your project. A full ADU set typically runs $9,000 to $14,000, with structural and Title 24 energy calculations included.'],
      ['City plan check', '85% of the permit fee', "On the City's fee schedule. It covers three reviews."],
      ['Downey Unified school fee', '$5.17 a square foot', "On the City's fee schedule. Under state law it doesn't apply to an ADU under 500 square feet."],
      ['Impact fees', 'None at 750 sq ft or less', 'Larger ADUs pay in proportion to the main house.'],
    ],
    note: "City fees are the City's and can change. Ask for the current schedule before you settle on a size. Construction is your contractor's price.",
    source: { label: 'City of Downey ADU Information and Resources', url: HUB },
  },
  rules: {
    items: [
      'A single-family lot can have up to two ADUs, one new and one converted from existing space, plus one junior ADU.',
      'Setbacks are 4 feet at the side and rear. A building you convert keeps the setbacks it has.',
      'A detached ADU can be 16 feet tall. An attached one can go to 25 feet or the zone limit, whichever is lower, and two stories at most.',
      'Parking is one uncovered space per ADU, and it can be on your existing driveway. None is needed within a half mile walk of public transit, or when the ADU is part of the house or an existing building.',
      "Second-story windows have to be obscured, and second-floor balconies and decks aren't allowed.",
      'Rentals have to run 30 days or longer.',
    ],
    caveat: 'These come from the Downey Municipal Code as amended on June 9, 2026. The City’s older fact sheets differ in places; where they do, the code governs.',
    source: { label: 'Downey Municipal Code, section 9414', url: CODE },
  },
  cityHall: {
    lines: [
      'City Hall: 11111 Brookshire Avenue, Downey',
      'Planning: (562) 904-7154',
      'Building and Safety: (562) 904-7142. Open Monday to Thursday, closed Fridays',
    ],
    links: [
      { label: 'City of Downey ADU Information and Resources', url: HUB },
      { label: 'Pre-approved ADU plans page', url: PREAPPROVED },
    ],
  },
  faqs: [
    ['Does Downey have free or pre-approved ADU plans?', 'Not yet. Downey set up a program for pre-approved detached ADU plans, but as of July 28, 2026 the City says none are available. Every ADU in Downey needs its own plan set for now.'],
    ['How many ADUs can I build on my Downey lot?', 'On a single-family lot, up to two ADUs plus one junior ADU. That is one new unit, attached or detached, one unit converted from existing space such as a garage, and one junior ADU inside the house. What your own lot can hold is a different question. Call us with the address.'],
    ['Do I need parking for an ADU in Downey?', "One uncovered space per ADU, which can go on your existing driveway. None if you are within a half mile walk of public transit, or if the ADU is made from the house or an existing building. When you convert a garage, you don't replace its parking."],
    ['Who can draw ADU plans in Downey?', 'Downey follows the state rule. A designer who is not a licensed architect or engineer may prepare plans for a wood-frame single-family home of up to two stories, and for its garage. Structural changes have to be prepared, stamped and signed by a licensed engineer or architect. Our sets include the structural drawings and calculations, prepared with a licensed structural engineer.'],
  ],
  allowTerms: [
    'not a licensed architect or engineer',
    'a licensed engineer or architect',
    'a licensed structural engineer',
  ],
  sources: [
    { label: 'City of Downey ADU Information and Resources', url: HUB },
    { label: 'Pre-approved ADU plans page (status as of July 28, 2026)', url: PREAPPROVED },
    { label: 'Downey Municipal Code, section 9414', url: CODE },
    { label: 'Who is authorized to prepare plans', url: WHO },
  ],
};
