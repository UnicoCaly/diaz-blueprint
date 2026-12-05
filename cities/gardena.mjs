// City page data: Gardena. Facts read from the City's own website and ordinances on
// 2026-12-04 (see `sources`). The rules come from Ordinance No. 1893, which amended chapter
// 18.13 on 2026-09-08. The City's online code refuses automated requests; chapter 18.13 was
// read there in a browser on 2026-12-05 and its text, already carrying Ordinance 1893, matches
// every rule on this page. The school district's fee page could not be read, so no school fee
// amount is given.
const ADU = 'https://cityofgardena.org/adu/';
const CODE = 'https://cityofgardena.org/wp-content/uploads/2026/09/ORD-NO-1893-Amending-Chapter-18.13.pdf';
const ONLINE_CODE = 'https://ecode360.com/48208298';
const PERMIT = 'https://cityofgardena.org/permit-information-2/';
const EPR = 'https://cityofgardena.org/wp-content/uploads/2026/03/BLD-027-BLD-028-Electronic-Plan-Review-Procedures-rev-02-2026.pdf';
const GUIDE = 'https://cityofgardena.org/wp-content/uploads/2026/03/BLD-010-Residential-Submittal-Requirements-rev-02-2026.pdf';
const FEES = 'https://cityofgardena.org/wp-content/uploads/2026/07/City-Fee-Schedule-Effective-July-1-2026.pdf';
const HCD = 'https://www.hcd.ca.gov/sites/default/files/docs/policy-and-research/ordinance-review-letters/gardena-adu-findings-05082026.pdf';

export default {
  slug: 'gardena',
  name: 'Gardena',
  updated: 'December 2026',
  title: 'ADU Plans in Gardena, CA | Diaz Blueprint',
  description:
    'Permit-ready ADU and garage conversion plans for Gardena homes, from $4,800, structural and Title 24 included. Hablamos Español. 323.566.8096',
  lede:
    'Gardena amended its ADU code in September 2026, after a state review of the earlier version. The City pre-approves plans that private designers submit, but its page lists none as of December 4, 2026, so every ADU here starts with a set drawn for the lot. That is our work.',
  glance: [
    ['Pre-approved plans from the City', 'None listed as of December 4, 2026'],
    ['On a single-family lot', 'Up to 2 ADUs and 1 junior ADU'],
    ['Largest ADU', '850 sq ft, or 1,000 with more than one bedroom'],
    ['ADU code last amended', 'September 8, 2026'],
    ['How plans go in', 'By email, as PDF files'],
    ['City decision', '60 days once the application is complete'],
  ],
  chooser: [
    {
      pick: 'A garage',
      title: 'A garage conversion',
      body: [
        "A garage you convert keeps the setbacks it has, and you don't replace its parking. Gardena's code allows up to 150 extra square feet for a way in and out.",
        'If you take a detached garage down to build a new ADU in its place, the City reviews the demolition permit together with the ADU application. A new unit built in the same spot and to the same dimensions keeps the old setbacks too.',
      ],
      need: [
        'A plan set drawn for your garage',
        'Structural calculations, stamped and signed',
        'Title 24 energy calculations',
      ],
      next: 'Call us with the address and tell us whether the garage is attached or detached.',
    },
    {
      pick: 'Open space in the yard',
      title: 'A new detached ADU',
      body: [
        "A new ADU can be up to 850 square feet of interior livable space for a studio or one bedroom, and 1,000 with more than one bedroom. It sits 4 feet from the side and rear property lines and can be 16 feet tall. Gardena's code waives its own standards as far as needed to fit one of 800 square feet, so 800 is often the size worth pricing first.",
        "Two things to plan for early. The code asks for a new or separate utility connection for a detached ADU, with the lines underground. And the City's plan check guidelines call for a separate grading plan check on new construction, with a grading plan stamped and signed by a California registered civil engineer.",
      ],
      need: [
        'A plan set drawn for your lot',
        'One parking space if the ADU has a bedroom, unless you are within a half mile walk of public transit',
        'A separate entrance, on a different plane from the entrance to the house',
        'At least 6 feet between the ADU and other buildings',
      ],
      next: 'Run the free Lot Check, or call us with the address.',
    },
    {
      pick: 'A room inside the house',
      title: 'A junior ADU',
      body: [
        'A junior ADU is up to 500 square feet inside the single-family house. An attached garage counts. It needs its own entrance and a small kitchen with a sink, cooking appliances, a counter and cabinets.',
        'It can share a bathroom with the house. If it does, the owner has to live on the property. Gardena asks for a deed restriction recorded on the property, and no added parking.',
      ],
      need: [
        'A plan set drawn for your house',
        'A separate entrance',
        'A small kitchen',
        'A recorded deed restriction',
      ],
      next: 'Call us with the address. We will tell you what the house can likely take.',
    },
    {
      pick: 'Room for more than one unit',
      title: 'Two ADUs and a junior ADU',
      body: [
        "Gardena's code says the City shall approve any combination of these on a single-family lot: one ADU and one junior ADU made from space in the house or an accessory building such as a garage, and one new detached ADU of up to 800 square feet.",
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
    ['The set goes to the City by email', "Gardena's Building and Safety Division takes plans by email, as PDF files, with a permit application. It is not taking paper. Staff check the package, then send the plan check fees through Microsoft Teams. Review starts once the fees are paid."],
    ['Building reviews, then other divisions', "Building and Safety reviews the plans, then routes them to other City divisions. The City's permit page gives about 10 business days for a first plan check and 5 for a resubmittal. Under Gardena's code, the City has 60 days to approve or deny a complete ADU application."],
    ['Permit, then your contractor builds', "We work any corrections on the way. We don't build, and we take no commission from any contractor."],
  ],
  costs: {
    rows: [
      ['Our plan set', 'From $4,800', 'Priced by your project. A full ADU set typically runs $9,000 to $14,000, with structural and Title 24 energy calculations included.'],
      ['City plan check', '100% of the building permit fee', "On the City's fee schedule effective July 1, 2026. The City bases permit and plan review fees on the value of the work."],
      ['School fee', 'Applies over 500 sq ft', "The City's guidelines say school fees are paid on new habitable space over 500 square feet, before the permit is issued. The City lists Los Angeles Unified among the agencies that review plans. Ask Building and Safety for the form and the current rate."],
      ['Impact fees', 'None at 750 sq ft or less', "Larger ADUs pay in proportion to the main house. Gardena's code measures interior livable space."],
    ],
    note: "City fees are the City's and can change. Ask for the current schedule before you settle on a size. Construction is your contractor's price.",
    source: { label: 'City of Gardena fee schedule, effective July 1, 2026', url: FEES },
  },
  rules: {
    items: [
      'A single-family lot can have one ADU and one junior ADU made from space in the house or an accessory building, plus one new detached ADU of up to 800 square feet.',
      'Setbacks are 4 feet at the side and rear. A garage or other building you convert keeps the setbacks it has.',
      'A detached ADU can be 16 feet tall, or 18 within a half mile walk of a major transit stop. An attached one can go to 25 feet or the zone limit, whichever is lower, and two stories at most.',
      'Parking is one space for an ADU with a bedroom, and it can be tandem on your existing driveway. None for a studio, and none within a half mile walk of public transit.',
      "An ADU needs its own entrance, on a different plane from the entrance to the house. Gardena's code also asks for at least 6 feet between an ADU and other buildings.",
      'A new detached ADU needs a new or separate utility connection, and utility lines go underground.',
      'Rentals have to run 31 days or longer.',
    ],
    caveat:
      "These come from chapter 18.13 of the Gardena Municipal Code as amended by Ordinance No. 1893 on September 8, 2026. The City amended the chapter after the state reviewed the earlier version in May 2026, so older summaries of Gardena's rules may be out of date.",
    source: { label: 'City of Gardena Ordinance No. 1893 (Municipal Code chapter 18.13)', url: CODE },
  },
  cityHall: {
    lines: [
      'City Hall: 1700 West 162nd Street, Room 101, Gardena',
      'Planning: (310) 217-9524. Building and Safety: (310) 217-9672',
      'Open Monday to Thursday, 7:30 to 5:30, and every other Friday, 7:30 to 4:30',
    ],
    links: [
      { label: 'City of Gardena pre-approved ADU plan program', url: ADU },
      { label: 'Permit information and plan check times', url: PERMIT },
      { label: 'Electronic Plan Review procedures', url: EPR },
    ],
  },
  faqs: [
    ['Does Gardena have free or pre-approved ADU plans?', 'Not free, and none listed yet. Gardena pre-approves detached ADU plans that private designers submit, and says it will post them on its ADU page. As of December 4, 2026 that page lists none. When plans do appear, the City says you buy the plan from its designer, and a plan you change goes through the regular review.'],
    ['How many ADUs can I build on my Gardena lot?', "On a single-family lot, Gardena's code says the City shall approve any combination of these: one ADU and one junior ADU made from space in the house or an accessory building such as a garage, and one new detached ADU of up to 800 square feet. What your own lot can hold is a different question. Call us with the address."],
    ['Do I need parking for an ADU in Gardena?', "One space if the ADU has at least one bedroom, and it can be tandem on your existing driveway. None for a studio, none within a half mile walk of public transit, and none for a junior ADU. When you convert a garage, you don't replace its parking."],
    ['How long does Gardena take?', "The City's permit page gives about 10 business days for a first plan check and 5 for a resubmittal, unless a special zoning approval is needed. Under Gardena's code, the City tells you within 15 business days whether the application is complete, and has 60 days to approve or deny a complete one. Corrections add time, which is why a complete set matters."],
  ],
  allowTerms: [],
  sources: [
    { label: 'City of Gardena pre-approved ADU plan program', url: ADU },
    { label: 'Ordinance No. 1893, amending Municipal Code chapter 18.13 (adopted September 8, 2026)', url: CODE },
    { label: 'Gardena Municipal Code chapter 18.13, as published online', url: ONLINE_CODE },
    { label: 'Permit information and plan check times', url: PERMIT },
    { label: 'Electronic Plan Review procedures', url: EPR },
    { label: 'Residential plan check submittal guidelines', url: GUIDE },
    { label: 'City fee schedule, effective July 1, 2026', url: FEES },
    { label: "State review of Gardena's earlier ADU ordinance (HCD, May 8, 2026)", url: HCD },
  ],
};
