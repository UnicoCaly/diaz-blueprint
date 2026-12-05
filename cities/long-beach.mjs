// City page data: Long Beach. Facts read from the City's own website and the PDFs it hosts
// on 2026-12-04 (see `sources`). Long Beach has no local ADU ordinance in force: the City says
// Municipal Code 21.51.276 no longer applies and it administers state ADU law directly, so the
// rules here come from its Planning ADU Bulletin (IB-PZ-001), not from the code. The school
// fee amount is left out on purpose: the district's page could not be read.
const ADU = 'https://www.longbeach.gov/lbcd/adus/';
const PAADU = 'https://www.longbeach.gov/lbcd/building/lbpaadu/';
const BULLETIN = 'https://www.longbeach.gov/lbcd/information-bulletins/ib-pz-001/';
const FAQ = 'https://www.longbeach.gov/globalassets/lbcd/media-library/documents/adus/building--safety-adu-faqs';
const IB068 = 'https://www.longbeach.gov/globalassets/lbcd/media-library/documents/building--safety/information-bulletins/ib-068';
const IB013 = 'https://www.longbeach.gov/globalassets/lbcd/media-library/documents/building--safety/information-bulletins/ib-013';
const FEES = 'https://www.longbeach.gov/lbcd/fee-schedules/';
const ORDINANCE = 'https://www.longbeach.gov/lbcd/planning/initiatives--programs/adus/';

export default {
  slug: 'long-beach',
  name: 'Long Beach',
  updated: 'December 2026',
  title: 'ADU Plans in Long Beach, CA | Diaz Blueprint',
  description:
    'Permit-ready ADU and garage conversion plans for Long Beach homes, from $4,800, structural and Title 24 included. Hablamos Español. 323.566.8096',
  lede:
    "Long Beach has no ADU ordinance of its own in force, so the City reviews every ADU straight from state law. Plans go in at the Permit Center in person, not online. The City's pre-approved list has two plans, both for new backyard units, so a garage conversion or a junior ADU needs a set drawn for the house.",
  glance: [
    ['Pre-approved plans on the City list', '2, both new detached units'],
    ['Largest new detached ADU', "800 sq ft in the City's bulletin"],
    ['On a single-family lot', 'Up to 2 ADUs and 1 junior ADU'],
    ['Local ADU ordinance', 'None in force. The City applies state law'],
    ['How plans go in', 'In person, as PDFs on a USB drive'],
    ['Permit Center', 'Monday to Friday. Closed noon to 1'],
  ],
  chooser: [
    {
      pick: 'A garage',
      title: 'A garage conversion',
      body: [
        "A garage you convert keeps the height and the setbacks it has, and you don't replace its parking. The City sets no size limit on the converted space. It allows an addition of up to 150 square feet, only for a way in and out.",
        "The City's pre-approved plans don't cover conversions, so a garage needs its own set. Long Beach asks for a complete set of construction documents, with construction details and an energy report. A conversion at a single-family home may qualify for review over the counter.",
      ],
      need: [
        'A complete plan set drawn for your garage',
        'Construction details and a Title 24 energy report',
        'A garage built with a permit. An unpermitted one has to be legalized',
        'Fire sprinklers, only if the main house has them or has to',
      ],
      next: 'Call us with the address and tell us whether the garage is attached or detached.',
    },
    {
      pick: 'Open space in the yard',
      title: 'A pre-approved plan, or a set of your own',
      body: [
        "The City's pre-approved list has two plans for a new detached unit: The Sevila, 800 square feet with two bedrooms and two baths, and The Casita, 415 square feet with one bedroom. The plans belong to the private designer who drew them, not to the City. You hire that designer, and the City says no change is allowed beyond minor non-structural ones in very limited cases.",
        "A set of your own can be any layout up to 800 square feet, the largest new detached ADU in the City's bulletin. It can sit 4 feet from the side and rear property lines and be 16 feet tall, or 18 within a half mile walk of major transit.",
      ],
      need: [
        'A plan set drawn for your lot, or the site sheets that go with a pre-approved plan',
        'A Title 24 energy report',
        'A choice on utilities: shared with the house, or separate meters',
      ],
      next: 'Run the free Lot Check, or call us with the address.',
    },
    {
      pick: 'A room inside the house',
      title: 'A junior ADU',
      body: [
        'A junior ADU is up to 500 square feet, made from space that already exists inside the single-family house or its attached garage. It always needs its own kitchen.',
        'It can have its own bathroom or share one with the main house. The owner has to live on the property only when the bathroom is shared. Junior ADUs are not allowed on any lot with a multi-family building.',
      ],
      need: ['A plan set drawn for your house', 'Its own kitchen', 'Its own bathroom, or a shared one in the main house'],
      next: 'Call us with the address. We will tell you what the house can likely take.',
    },
    {
      pick: 'Room for more than one unit',
      title: 'Two ADUs and a junior ADU',
      body: [
        "On a single-family lot, the City's bulletin allows one ADU converted from existing space, one new detached ADU, and one junior ADU.",
        'What the bulletin allows and what your lot can hold are two different questions. The second one needs the lot looked at.',
      ],
      need: ['Your property address', 'A rough idea of which units matter most to you'],
      next: 'Call us with the address and we will look the lot up with you.',
    },
  ],
  cityPlans: {
    heading: "What the City's pre-approved plans cover",
    intro:
      "Long Beach's Pre-Approved ADU Program lists two plans. Both are new, detached, one-story units. Neither is a garage conversion.",
    head: ['Plan', 'What it is', 'Size'],
    rows: [
      ['PAADU-01, The Sevila', 'New detached unit, one story, 2 bedrooms, 2 baths', '800 sq ft'],
      ['PAADU-02, The Casita', 'New detached unit, one story, 1 bedroom, 1 bath', '415 sq ft'],
    ],
    leaves: [
      'The plans are not owned by the City. They belong to the designer who drew them, so you sign a private contract with that designer and pay separate fees. The City is not part of that agreement.',
      'You still need the sheets for your own lot: a cover sheet, a site plan with the setbacks dimensioned, elevations showing the height, two Low Impact Development measures chosen for the lot, and an energy report. The City says no change to the plan is allowed, beyond minor non-structural ones in very limited cases.',
      'They are for single-family lots and for new construction only. The City says a pre-approved plan can be approved over the counter and the permit issued the same day. A lot in the Coastal Zone, a historic district or a hazard area may need more review first.',
    ],
    source: { label: 'City of Long Beach Pre-Approved ADU Program', url: PAADU },
  },
  steps: [
    ['Call, or check your lot', 'Give us the address. We look up the lot and tell you what likely fits.'],
    ['We measure', 'Someone from our office measures the site and the garage or the house.'],
    ['We draw, you review', 'You see the plans and ask for changes before anything goes to the City.'],
    ['The set goes in at the Permit Center, in person', "Long Beach doesn't take ADU plans online at this time. The application and the full set go to the Permit Center at City Hall as PDF files on a USB drive, and the plan check fees are due the same day. A lot in the Coastal Zone or a historic district needs a Planning approval as well."],
    ['A planner and an engineer review together', 'The City assigns a planner and an engineer, who look at the plans at the same time and send any corrections in writing. Once the application is complete, the City has 60 days to act on it.'],
    ['Permit, then your contractor builds', "We work any corrections on the way. We don't build, and we take no commission from any contractor."],
  ],
  costs: {
    rows: [
      ['Our plan set', 'From $4,800', 'Priced by your project. A full ADU set typically runs $9,000 to $14,000, with structural and Title 24 energy calculations included.'],
      ["The City's rule of thumb for its fees", 'About 2% of building costs', "The City's own estimate for plan checks, permits, inspections and other agency fees on most projects."],
      ['City plan check', '85% of the building permit fee', "On the City's fee schedule of October 1, 2026. The permit fee itself is set by the value of the work."],
      ['Zoning plan check', '0.5% of the project value, $310 at least', 'For projects valued up to $750,000.'],
      ['Impact fees', 'None at 750 sq ft or less', "The City's fee sheet lists ADU rates of $241.74 for fire, $342.86 for police and $1,781.39 for parks. Ask the City how they apply to your size."],
    ],
    note: "The City adds a $119 processing fee to each plan check and permit application, and two 6% surcharges to the applicable fees. The school fee is separate: the City's fee page sends you to Long Beach Unified for the current rate, and under state law it doesn't apply to an ADU under 500 square feet. City fees can change. Construction is your contractor's price.",
    source: { label: 'City of Long Beach Community Development fee schedules', url: FEES },
  },
  rules: {
    items: [
      'A single-family lot can have one ADU converted from existing space, one new detached ADU and one junior ADU.',
      'A new detached ADU can be up to 800 square feet. One added onto the house can be 800 square feet or half the size of the house, whichever is more. Lot coverage, open space and floor-area limits are not applied.',
      'New construction sits 4 feet from the rear property line, measured to the centerline of an alley where there is one, and 4 feet from the side, or less where the zone asks for less. The building code can ask for more, and the stricter of the two applies.',
      'A detached ADU can be 16 feet tall, or 18 feet within a half mile walk of major transit. One attached to the house can be 25 feet and two stories, or the zone height limit if that is lower.',
      'No parking is needed for an ADU within a half mile walk of a transit stop, in a historic district or in the Parking Exempt Area, or for one converted from part of the house or an accessory building. A junior ADU needs none.',
      'In the Coastal Zone, an ADU needs an administrative Local Coastal Development Permit. In a historic district, it needs a Certificate of Appropriateness. Neither takes a public hearing.',
      'A lot with an existing multi-family building can have up to eight detached ADUs, or as many as the units already there, whichever is less. No junior ADU is allowed there.',
    ],
    caveat:
      "Long Beach has no local ADU ordinance in force, and the City says section 21.51.276 of its code no longer applies. These rules come from the City's Planning ADU Bulletin, read on December 4, 2026, which summarizes state law. The City is preparing a new ordinance, so check with us or with the City before you settle on a size.",
    source: { label: 'City of Long Beach Planning ADU Bulletin (IB-PZ-001)', url: BULLETIN },
  },
  cityHall: {
    lines: [
      'Permit Center: City Hall, 411 W. Ocean Blvd., 2nd Floor, Long Beach',
      'Planning: 562.570.6194. Building and Safety: 562.570.7648',
      'Open Monday to Friday, 8 to 4, from 9 on Wednesdays. Closed for lunch, noon to 1',
    ],
    links: [
      { label: 'City of Long Beach ADU page', url: ADU },
      { label: 'Pre-Approved ADU Program', url: PAADU },
      { label: 'Planning ADU Bulletin', url: BULLETIN },
    ],
  },
  faqs: [
    ['Does Long Beach have free or pre-approved ADU plans?', "Pre-approved, yes. Free, no. The City's program lists two plans for new detached units, one of 800 square feet and one of 415. They belong to the private designer who drew them, so you hire that designer and pay separate fees. The program is for new construction only, not for conversions of existing space."],
    ['How big can an ADU be in Long Beach?', "A new detached ADU can be up to 800 square feet under the City's current bulletin. One added onto the house can be 800 square feet or half the size of the house, whichever is more. Space you convert, such as a garage, has no size limit. Long Beach is preparing its own ADU ordinance, so these numbers may change."],
    ['Can I submit ADU plans online in Long Beach?', 'Not at this time. The City takes ADU plans in person at the Permit Center, 411 W. Ocean Blvd., as PDF files on a USB drive, with the plan check fees due the same day. The City says a new permitting and appointment system will launch in 2027, so ask how plans go in before you make the trip.'],
    ['Who can draw ADU plans in Long Beach?', "For a garage conversion, the City's FAQ says plans signed by a registered design professional are not required when the work fully follows its prescriptive wood-frame bulletin. Its bulletin on design professionals also lets others prepare plans for a one-story wood-frame house or garage of conventional framing, and says any part outside conventional framing has to be stamped and signed by a registered design professional. Our sets include the structural drawings and calculations, prepared with a licensed structural engineer."],
  ],
  allowTerms: ['a licensed structural engineer'],
  sources: [
    { label: 'City of Long Beach ADU page', url: ADU },
    { label: 'Pre-Approved ADU Program (plans listed as of December 4, 2026)', url: PAADU },
    { label: 'Planning ADU Bulletin, IB-PZ-001', url: BULLETIN },
    { label: 'Building and Safety ADU FAQ (FAQ-001, revised August 21, 2024)', url: FAQ },
    { label: 'Pre-Approved ADU Program bulletin (IB-068, revised July 31, 2026)', url: IB068 },
    { label: 'When a Registered Design Professional is Required (IB-013)', url: IB013 },
    { label: 'Community Development fee schedules (effective October 1, 2026)', url: FEES },
    { label: 'ADU and SB 9 Ordinances page (status of the new ordinance)', url: ORDINANCE },
  ],
};
