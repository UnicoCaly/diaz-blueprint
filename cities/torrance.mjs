// City page data: Torrance. Facts read from the City's own website, handouts and fee schedules,
// and from Ordinance No. 3954 in the City's council archive, on 2026-12-04 and checked again on
// 2026-12-05 (see `sources`). The rules come from the ordinance as presented for its second
// reading on August 19, 2025. The codified section 92.2.10 on codepublishing.com refuses
// automated requests; it was read in a browser on 2026-12-05, is marked "Revised 10/25", was
// last amended by O-3954, and matches every rule on this page. The City's own page gives
// October 2025 for the change; the page says "2025".
const ADU = 'https://www.torranceca.gov/Government/Departments-Offices/Departments-Offices/Community-Development/Planning-Division/Land-Use-Plans-and-Standards/Accessory-Dwelling-Units-and-Junior-Accessory-Dwelling-Units';
const PREAPPROVED = 'https://www.torranceca.gov/Government/Departments-Offices/Departments-Offices/Community-Development/Building-and-Safety/Pre-Approved-Accessory-Dwelling-Units';
const ORDINANCE = 'https://torrance.granicus.com/MetaViewer.php?view_id=8&clip_id=14510&meta_id=404903';
const PROCESS = 'https://www.torranceca.gov/files/assets/city/v/2/government/community-development/doc-files/planning/handouts-land-use-standards/adu-plan-review-and-permit-process.pdf';
const PERMITS = 'https://www.torranceca.gov/City-Services/Building-Property/Building-Property-Services/Online-Permit-Center-Portal/Building-and-Safety-Permits';
const FEES = 'https://www.torranceca.gov/Government/Departments-Offices/Departments-Offices/Community-Development/Building-and-Safety/Building-Safety-Fees';
const IMPACT = 'https://www.torranceca.gov/files/assets/city/v/3/government/community-development/doc-files/planning/general-forms/2026-2027-development-impact-fee-handout.pdf';
const COASTAL = 'https://www.torranceca.gov/files/assets/city/v/2/government/community-development/doc-files/planning/handouts-land-use-standards/coastal-zone-development-standards.pdf';
const CODE = 'https://www.codepublishing.com/CA/Torrance/html/Torrance09/Torrance0902.html#92.2.10';
const WHO = 'https://www.torranceca.gov/Government/Departments-Offices/Departments-Offices/Community-Development/Building-and-Safety/Standard-Building-Details-Notes-Forms-and-Guidelines/Registered-Design-Professional-is-Required';

export default {
  slug: 'torrance',
  name: 'Torrance',
  updated: 'December 2026',
  title: 'ADU Plans in Torrance, CA | Diaz Blueprint',
  description:
    'Permit-ready ADU and garage conversion plans for Torrance homes, from $4,800, structural and Title 24 included. Hablamos Español. 323.566.8096',
  lede:
    "In Torrance, an ADU can be up to 1,000 square feet under rules the City rewrote in 2025. The City lists five pre-approved plans, each sold by the designer who drew it. A garage conversion, or a lot those plans don't fit, needs a set drawn for the property, and that is our work.",
  glance: [
    ['Pre-approved plans on the City list', '5, each sold by its designer'],
    ['Largest ADU', '1,000 sq ft, attached or detached'],
    ['How plans go in', 'Online only, since January 5, 2026'],
    ['Approved regardless of lot coverage', 'One detached ADU of 800 sq ft or less'],
    ['Detached ADU height, city-wide', '18 ft for one story, 23 ft for two'],
    ['City impact fee', 'None at 750 sq ft or less. $2,375.18 above that'],
  ],
  chooser: [
    {
      pick: 'Open space in the yard',
      title: 'A new detached ADU',
      body: [
        'A new ADU can be up to 1,000 square feet. A detached one sits 4 feet from the side and rear property lines and 15 feet back from the front. City-wide it can be 18 feet tall with one story and 23 feet with two.',
        "An ADU over 800 square feet has to fit the zone's lot coverage, floor area ratio and open space rules. One detached ADU of 800 square feet or less, 16 feet tall with 4-foot side and rear setbacks, is approved regardless of them, so 800 is often the size worth pricing first.",
      ],
      need: [
        'A plan set drawn for your lot',
        'Room for the 4-foot side and rear setbacks',
        'One parking space, unless an exemption applies',
        'A separate address for the unit',
      ],
      next: 'Run the free Lot Check, or call us with the address.',
    },
    {
      pick: 'A garage',
      title: 'A garage conversion',
      body: [
        "A garage you convert keeps the setbacks it has, and you don't replace its parking. A detached garage or other accessory building you convert isn't held to the City's size limit, and Torrance allows up to 150 extra square feet for a way in and out.",
        "The City's five pre-approved plans are all new detached units, so a garage conversion needs its own set. If you take a detached garage down to build an ADU in its place, the City reviews the demolition permit together with the ADU permit.",
      ],
      need: [
        'A plan set drawn for your garage',
        'Structural drawings, stamped where the City requires it',
        'Title 24 energy calculations',
      ],
      next: 'Call us with the address and tell us whether the garage is attached or detached.',
    },
    {
      pick: 'A room inside the house',
      title: 'A junior ADU',
      body: [
        'A junior ADU is up to 500 square feet inside the single-family house. An attached garage counts. It needs a small kitchen, and it can have its own bathroom or share one with the house.',
        "Torrance asks for a covenant recorded with the county before anyone moves in. The City's covenant form still says the owner has to live on the property. State law now asks for that only when the junior ADU shares a bathroom with the main house.",
      ],
      need: [
        'A plan set drawn for your house',
        'A small kitchen',
        'An inside door to the house if the bathroom is shared, and none if the unit has its own',
        'A recorded covenant before move-in',
      ],
      next: 'Call us with the address. We will tell you what the house can likely take.',
    },
    {
      pick: 'Room for more than one unit',
      title: 'An ADU and a junior ADU',
      body: [
        "Torrance's code allows a single-family lot one ADU, attached or detached, and one junior ADU.",
        'Its exempt-unit rules also list one ADU and one junior ADU made from existing space, and one new detached ADU of up to 800 square feet. What the code allows and what your lot can hold are two different questions. The second one needs the lot looked at.',
      ],
      need: ['Your property address', 'A rough idea of which units matter most to you'],
      next: 'Call us with the address and we will look the lot up with you.',
    },
  ],
  cityPlans: {
    heading: "What Torrance's pre-approved plans cover",
    intro: 'The City lists five pre-approved plans. All are new one-story detached units, and none is a garage conversion.',
    head: ['Plan', 'What it is', 'Size'],
    rows: [
      ['Studio', 'New detached unit, one story', '440 sq ft'],
      ['One bedroom', 'New detached unit, one story', '640 sq ft'],
      ['Two bedrooms', 'New detached unit, one story', '751 sq ft'],
      ['Two bedrooms', 'New detached unit, one story', '798 sq ft'],
      ['Three bedrooms, two baths', 'New detached unit, one story', '799 sq ft'],
    ],
    leaves: [
      'Each plan belongs to the design firm that drew it. The City says the plans may be purchased directly from the plan owner, and that an owner must contract with the designer, secure a building permit and add the details of the property.',
      'The City calls the plans about 80% complete for permitting. Its submittal list still asks for a complete site plan of your lot, and grading, solar panels and fire sprinklers take separate permits. The City also says a plan may not be approved for every site.',
      'If none of the five fits your lot, or you are converting a garage, you need a set drawn for the property. Our sets include the structural drawings and calculations and the Title 24 energy calculations.',
    ],
    source: { label: 'City of Torrance, Pre-Approved Accessory Dwelling Units', url: PREAPPROVED },
  },
  steps: [
    ['Call, or check your lot', 'Give us the address. We look up the lot and tell you what likely fits.'],
    ['We measure', 'Someone from our office measures the site and the garage or the house.'],
    ['We draw, you review', 'You see the plans and ask for changes before anything goes to the City.'],
    ['Zoning Screening, where the City asks for one', "For projects that need one, Torrance asks for an approved Zoning Screening before the permit application. The City's ADU handout also encourages a talk with a Planner and a preliminary plan review at the Planning Division."],
    ['The set is uploaded to the City', "Everything goes in through the City's Citizen Access Portal. Torrance stopped taking paper plans on January 5, 2026. Building and Safety reviews an ADU as part of the building permit, with no hearing. Once the application is complete, the City has 60 days to act on it."],
    ['Permit, then your contractor builds', "We work any corrections on the way. We don't build, and we take no commission from any contractor."],
  ],
  costs: {
    rows: [
      ['Our plan set', 'From $4,800', 'Priced by your project. A full ADU set typically runs $9,000 to $14,000, with structural and Title 24 energy calculations included.'],
      ["One of the City's pre-approved plans", 'Set by its designer', 'The City says the plans may be purchased directly from the plan owner. It posts no price.'],
      ['City impact fee', '$2,375.18 per unit', "On the City's handout effective July 1, 2026, for an ADU of 750 square feet or greater. Under state law, an ADU of 750 square feet or less pays no impact fees."],
      ['School district fee', '$5.38 a square foot', "The residential rate on the City's fee page. Under state law it doesn't apply to an ADU under 500 square feet."],
      ['City permit and plan review fees', 'By project value', "On the City's residential fee schedule for July 1, 2026 to June 30, 2027."],
    ],
    note: "City fees are the City's and can change. Its fee page also lists taxes charged per dwelling unit, so ask Building and Safety which apply to your ADU before you settle on a size. Construction is your contractor's price.",
    source: { label: 'City of Torrance Building and Safety fees', url: FEES },
  },
  rules: {
    items: [
      'An ADU, attached or detached, can be up to 1,000 square feet. A junior ADU can be up to 500. Either one has to rent for 30 days or longer.',
      'A detached ADU sits 15 feet from the front property line, 4 feet from the side and rear, and 6 feet from other buildings. A building you convert keeps the setbacks it has.',
      'City-wide, a detached ADU can be 18 feet tall with one story and 23 feet with two. An attached one can be 18 feet with one story and 25 feet with two.',
      'In the Hillside Overlay and the Coastal Zone, a detached ADU is one story and 16 feet, or the height state law allows.',
      'In the Coastal Zone, a copy of the California Coastal Commission approval goes in with the building permit application.',
      "Parking is one space per ADU. It doesn't have to be enclosed and can be tandem on your existing driveway. None is needed within a half mile walk of public transit, or when the ADU is part of the house or an accessory building.",
      "The City's design standards ask for a covered entry and a roof that matches the house in form and pitch. New balconies, roof decks and decks more than 2 feet above grade are not allowed.",
    ],
    caveat: "These come from Ordinance No. 3954, which rewrote section 92.2.10 of the Torrance Municipal Code in 2025. The City's own summary table of ADU standards is marked coming soon, so confirm the numbers for your lot with the Planning Division.",
    source: { label: 'City of Torrance Ordinance No. 3954 (Municipal Code section 92.2.10)', url: ORDINANCE },
  },
  cityHall: {
    lines: [
      'Permit Center: 3031 Torrance Boulevard, Torrance',
      'Planning: (310) 618-5990. Building and Safety: (310) 618-5910',
      'Open Monday, Tuesday, Thursday and Friday, 8 to 5, closed alternating Fridays. Wednesday walk-ins, 8 to noon',
    ],
    links: [
      { label: 'City of Torrance ADU and junior ADU page', url: ADU },
      { label: 'Pre-approved ADU plans page', url: PREAPPROVED },
      { label: 'Building and Safety permits online', url: PERMITS },
    ],
  },
  faqs: [
    ['Does Torrance have free or pre-approved ADU plans?', 'Pre-approved, yes. Free, no. The City lists five pre-approved plans for new one-story detached units, from a 440 square foot studio to a 799 square foot three-bedroom. Each is owned by the design firm that drew it, and the City says it may be purchased directly from the plan owner. The City calls the plans about 80% complete, so the details of your property still have to be added.'],
    ['How big can an ADU be in Torrance?', "Up to 1,000 square feet, attached or detached. An ADU over 800 square feet also has to fit the zone's lot coverage, floor area ratio and open space rules. One detached ADU of 800 square feet or less, 16 feet tall with 4-foot side and rear setbacks, is approved regardless of them. A junior ADU inside the house can be up to 500 square feet."],
    ['Do I need parking for an ADU in Torrance?', "The code asks for one space per ADU. It doesn't have to be enclosed, and it can be tandem on your existing driveway. None is needed within a half mile walk of public transit, or when the ADU is part of the house or an accessory building. When you convert a garage, you don't replace its parking."],
    ['Who can draw ADU plans in Torrance?', "The City's ADU handout says to hire a designer, licensed architect, or engineer to design the ADU. We draw the set. Where a structure goes beyond conventional wood framing, the City requires that part to be prepared and stamped by a registered design professional. Our sets include the structural drawings and calculations, prepared with a licensed structural engineer."],
  ],
  allowTerms: [
    'a designer, licensed architect, or engineer',
    'a licensed structural engineer',
  ],
  sources: [
    { label: 'City of Torrance ADU and junior ADU page', url: ADU },
    { label: 'Pre-Approved Accessory Dwelling Units (City of Torrance)', url: PREAPPROVED },
    { label: 'Ordinance No. 3954, amending Municipal Code section 92.2.10 (City Council, second reading August 19, 2025)', url: ORDINANCE },
    { label: 'Torrance Municipal Code section 92.2.10, as published online (revised October 2025)', url: CODE },
    { label: 'ADU Plan Review and Permit Process handout', url: PROCESS },
    { label: 'Building and Safety permits: online submittal', url: PERMITS },
    { label: 'Building and Safety fees', url: FEES },
    { label: 'Development impact fees, effective July 1, 2026', url: IMPACT },
    { label: 'Coastal Zone Development Standards handout', url: COASTAL },
    { label: 'When a Registered Design Professional is Required', url: WHO },
  ],
};
