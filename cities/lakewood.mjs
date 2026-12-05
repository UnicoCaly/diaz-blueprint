// City page data: Lakewood. Facts read from the City's own website and the PDFs it hosts on
// 2026-12-04 and re-checked 2026-12-05 (see `sources`). The City Council adopted a new ADU
// ordinance, No. 2026-5, on 2026-11-10; it takes effect 30 days after adoption. Where the
// City's FAQ page and its March 2025 manual differ from that ordinance (1,200 sq ft, height,
// parking), the ordinance is used. The ordinance text is the Council hearing copy; confirm it
// against the certified copy when the City Clerk posts one.
const PREAPPROVED = 'https://www.lakewoodca.gov/Development-Services/Building/Pre-Approved-ADU-Program';
const FAQ = 'https://www.lakewoodca.gov/Development-Services/Planning/ADUs-FAQ';
const PORTAL = 'https://www.lakewoodca.gov/Development-Services/Planning-Portal-OpenGov';
const ORDINANCE = 'https://www.lakewoodca.gov/files/93b6ea60-1170-4c19-b606-e8ebdecd1462/1.1-Attachment-No.-1-Ordinance-2026-5.pdf';
const MINUTES = 'https://www.lakewoodca.gov/files/360dfa93-66fd-400e-ac91-997fd2252c7e/RI-1-DRAFT-K-10-November-2026-CC-Minutes.pdf';
const MANUAL = 'https://www.lakewoodca.gov/files/assets/public/v/8/building-amp-planning/reference-amp-spec-sheets/administrative-manual-for-residential-development-rem.pdf';
const FEES = 'https://www.lakewoodca.gov/files/assets/public/v/2/building-amp-planning/opengov-docs-mj/planning-fee-schedule-2024-2025-rem.pdf';
const PERMITS = 'https://www.lakewoodca.gov/Development-Services/Building/Building-Permits';

export default {
  slug: 'lakewood',
  name: 'Lakewood',
  updated: 'December 2026',
  title: 'ADU Plans in Lakewood, CA | Diaz Blueprint',
  description:
    'Permit-ready ADU and garage conversion plans for Lakewood homes, from $4,800, structural and Title 24 included. Hablamos Español. 323.566.8096',
  lede:
    'Lakewood adopted a new ADU ordinance on November 10, 2026. It caps a new ADU at 1,000 square feet of interior space, down from 1,200, and sets a detached unit at 16 feet tall. The City also lists two pre-approved plans, both owned by the private designer who drew them.',
  glance: [
    ["Pre-approved plans on the City's list", '2, both owned by a private designer'],
    ['Largest new ADU', '1,000 sq ft of interior space, down from 1,200'],
    ['New ADU ordinance', 'Adopted November 10, 2026'],
    ['Detached ADU height', '16 feet'],
    ['How plans go in', "Online, through the City's OpenGov portal"],
    ['City review', 'Planning first, then Building plan check'],
  ],
  chooser: [
    {
      pick: 'A garage',
      title: 'A garage conversion',
      body: [
        "A garage you convert keeps the setbacks it has, and you don't replace its parking. Lakewood's new ordinance lets the unit be as large as the garage itself, with up to 150 extra square feet for a way in and out.",
        "Lakewood's code is particular about how a conversion looks. It asks that the garage door and its framing come out, that the new wall show no sign of the old opening, and that a sloped floor be made flat with a moisture barrier. The City's pre-approved list has one garage conversion, a 363 square foot studio.",
      ],
      need: [
        'A plan set drawn for your garage',
        'Structural and Title 24 energy calculations for Building plan check',
        'Confirmation that the foundation is acceptable for living space',
      ],
      next: 'Call us with the address and tell us whether the garage is attached or detached.',
    },
    {
      pick: 'Open space in the yard',
      title: 'A new detached ADU',
      body: [
        'Under the ordinance the City Council adopted on November 10, 2026, a new ADU can have up to 1,000 square feet of interior livable space. It sits 4 feet from the side and rear property lines, and a detached one can be 16 feet tall.',
        "That is a change. Lakewood's earlier code allowed 1,200 square feet, and the City's 2025 manual still shows that number, so a plan drawn to the old limit may need to come down in size.",
      ],
      need: [
        'A plan set drawn for your lot',
        'One parking space, unless you are within a half mile walk of public transit',
        "A covered porch or trellis at the entry, 5 feet by 5 feet or more, where the City's design standards apply",
        'Solar panels on a new detached unit, shown on the roof plan',
      ],
      next: 'Run the free Lot Check, or call us with the address.',
    },
    {
      pick: 'A room inside the house',
      title: 'A junior ADU',
      body: [
        'A junior ADU is up to 500 square feet inside the single-family house. An attached garage counts. It needs its own outside door and a small kitchen.',
        'It can have its own bathroom or share one with the house through an inside door. If it shares, the owner has to live on the property, and Lakewood records a Notice of Condition against the lot. A junior ADU needs no added parking.',
      ],
      need: ['A plan set drawn for your house', 'A separate outside door', 'A small kitchen'],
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
    heading: "What the City's pre-approved list covers",
    intro: "Lakewood's Pre-Approved ADU Program posts plans that private designers have taken through the City's Planning and Building review. Two are listed, both from the same design firm.",
    head: ['Plan', 'What it is', 'Size'],
    rows: [
      ['Floor Plan 1', 'Garage conversion, studio', '363 sq ft'],
      ['Floor Plan 2', 'New construction, one bedroom and one bath', '500 sq ft'],
    ],
    leaves: [
      "The plans belong to the designer who drew them, not to the City. To use one, you contract with that designer, for a fee, for a site plan of your lot and any changes. You also fill out the City's hold-harmless agreement before you upload.",
      "The City posts each plan's floor plan, elevations and roof plan. Planning still reviews your site plan, and Building and Safety still checks the set. Under the November 2026 ordinance, the City's deadline for a pre-approved plan is 30 days instead of 60.",
      'The City says a listing is not its endorsement of the designer and not an approval of your application. If neither plan fits your lot or your garage, you need a set of your own.',
    ],
    source: { label: 'City of Lakewood Pre-Approved ADU Program', url: PREAPPROVED },
  },
  steps: [
    ['Call, or check your lot', 'Give us the address. We look up the lot and tell you what likely fits.'],
    ['We measure', 'Someone from our office measures the site and the garage or the house.'],
    ['We draw, you review', 'You see the plans and ask for changes before anything goes to the City.'],
    ['Planning reviews first', "The Planning set goes in through the City's OpenGov portal as one PDF: site plan, roof plan, floor plan and elevations of all four sides, with photos of the site. The City's ADU review fee is $320. Lakewood asks that structural and Title 24 calculations wait for the next step."],
    ['Then Building plan check', 'Once Planning approves, the full set goes to Building plan check with the structural and Title 24 calculations, also online. Under the November 2026 ordinance, the City has 15 business days to say whether an application is complete and 60 days to review it once it is.'],
    ['Permit, then your contractor builds', "We work any corrections on the way. We don't build, and we take no commission from any contractor."],
  ],
  costs: {
    rows: [
      ['Our plan set', 'From $4,800', 'Priced by your project. A full ADU set typically runs $9,000 to $14,000, with structural and Title 24 energy calculations included.'],
      ['City Planning review, ADU or junior ADU', '$320', "On the City's Planning fee schedule, revised April 28, 2025."],
      ['Construction of Dwelling Units Tax', '$330 per dwelling unit', 'On the same schedule. The City lists it among the fees that may apply to an ADU project.'],
      ['Building plan check and permit', 'County fee tables plus 18%', "Lakewood uses Los Angeles County's Building and Safety fee schedules and adds an 18% overhead charge."],
      ['School fee', 'Paid at your school district', "Four districts serve Lakewood: ABC, Bellflower, Long Beach and Paramount Unified. Under state law the fee doesn't apply to an ADU under 500 square feet."],
    ],
    note: "City fees are the City's and can change. Lakewood's new ordinance charges no impact fees on a junior ADU or on an ADU of 750 square feet or less. Construction is your contractor's price.",
    source: { label: 'City of Lakewood Planning fee schedule', url: FEES },
  },
  rules: {
    items: [
      'A single-family lot created before 2022 can hold up to four dwelling units in all: the house and up to three more, such as a new ADU, a converted garage and a junior ADU.',
      'A new ADU, attached or detached, can have up to 1,000 square feet of interior livable space. A converted garage or other accessory building is limited by the size of the building instead.',
      'Setbacks are 4 feet at the side and rear and 20 feet at the front. A building you convert keeps the setbacks it has.',
      'A detached ADU can be 16 feet tall. An attached one can go to 25 feet or the height of the building it joins, whichever is less. No ADU can be more than two stories.',
      'Parking is one space per ADU, and it can be tandem on the driveway. None is needed when you convert a garage, when the ADU is part of the house or an accessory building, or within a half mile walk of public transit. A junior ADU needs none.',
      "Second-story windows within 10 feet of a side or rear property line have to be obscured when they look onto a neighbor's backyard. Balconies and rooftop patios aren't allowed there.",
      'Rentals have to run 31 days or longer. Lakewood allows no short-term rentals.',
    ],
    caveat:
      "These come from Ordinance No. 2026-5, which the City Council adopted on November 10, 2026 and which takes effect 30 days after adoption. The City's FAQ page and its March 2025 manual still show older numbers, such as a 1,200 square foot limit. Where they differ, we have used the ordinance. Confirm the numbers for your lot before you settle on a size.",
    source: { label: 'City of Lakewood Ordinance No. 2026-5 (Municipal Code section 9375)', url: ORDINANCE },
  },
  cityHall: {
    lines: [
      'City Hall: 5050 Clark Avenue, Lakewood',
      'Planning: 562-866-9771, ext. 2340. Building and Safety: ext. 2350',
      'Open Monday to Thursday, 7:30 to 5:30, and every other Friday, 7:30 to 5',
    ],
    links: [
      { label: 'City of Lakewood Pre-Approved ADU Program', url: PREAPPROVED },
      { label: 'ADUs in Lakewood (City FAQ)', url: FAQ },
      { label: 'Planning Portal (OpenGov)', url: PORTAL },
    ],
  },
  faqs: [
    ['Does Lakewood have free or pre-approved ADU plans?', 'Pre-approved, yes. Free, no. The City posts plans that private designers have taken through its Planning and Building review. Two are listed: a 363 square foot garage conversion studio and a 500 square foot new unit with one bedroom and one bath. The plans belong to the designer, so you contract with that designer, for a fee, for a site plan of your lot and any changes.'],
    ['How big can an ADU be in Lakewood?', "Under the ordinance adopted on November 10, 2026, a new ADU can have up to 1,000 square feet of interior livable space, attached or detached. The earlier code allowed 1,200, and the City's FAQ page and 2025 manual still show that number. A converted garage or other accessory building can be as large as the building. A junior ADU can be up to 500 square feet."],
    ['Do I need parking for an ADU in Lakewood?', "The new ordinance asks for one space per ADU, and it can be tandem on your driveway. None is needed when you convert a garage, when the ADU is part of the house or an accessory building, or within a half mile walk of public transit. A junior ADU needs none. The City's March 2025 handout said no added parking is required at all, so ask the Planning Division which applies to your lot."],
    ['How long does Lakewood take to review ADU plans?', "Planning reviews first, and the City's manual estimates about two weeks for each round. Building plan check follows. Under the new ordinance the City has 15 business days to say whether an application is complete, then 60 days to finish its review. Each set of corrections starts a new 60 days, which is why a complete set matters."],
  ],
  allowTerms: [],
  sources: [
    { label: 'City of Lakewood Pre-Approved ADU Program', url: PREAPPROVED },
    { label: 'ADUs in Lakewood (City FAQ)', url: FAQ },
    { label: 'Ordinance No. 2026-5, additional dwelling units (City Council hearing packet)', url: ORDINANCE },
    { label: 'City Council minutes, November 10, 2026 (adoption of Ordinance No. 2026-5)', url: MINUTES },
    { label: 'Administrative Manual for Residential Development (revised March 2025)', url: MANUAL },
    { label: 'Planning fee schedule (revised April 28, 2025)', url: FEES },
    { label: 'Planning Portal (OpenGov)', url: PORTAL },
    { label: 'Building Permits page (fee schedules)', url: PERMITS },
  ],
};
