// City page data: Lynwood. Facts read from the City's own website on 2026-11-30 (see `sources`).
// Lynwood's handouts date from April 2024 and disagree with each other in places; plan sizes,
// bedroom counts and fee amounts are left out on purpose.
const ADU = 'https://www.lynwoodca.gov/337/Accessory-Dwelling-Units-ADU';
const DESIGN = 'https://www.lynwoodca.gov/341/ADU-Design';
const BROCHURE = 'https://www.lynwoodca.gov/DocumentCenter/View/1417/Pre-Approved-ADUs';
const FEES = 'https://www.lynwoodca.gov/DocumentCenter/View/1418/ADU-Fee-Schedule';

export default {
  slug: 'lynwood',
  name: 'Lynwood',
  updated: 'December 2026',
  // The framing photo this page launched with on 2026-12-04. Other pages use the default.
  photos: { build: 'adu-framing-b' },
  title: 'ADU Plans in Lynwood, CA | Diaz Blueprint',
  description:
    'ADU and garage conversion plans in Lynwood, from $4,800, structural included. Our office is on Long Beach Blvd. Hablamos Español. 323.566.8096',
  lede:
    'Our office is in Lynwood, on Long Beach Boulevard. This is our home city. We draw permit-ready plans here for backyard ADUs, garage conversions and junior ADUs. Call, or walk in.',
  glance: [
    ["The City's pre-approved models", '3, all new construction'],
    ['Garage conversion plan from the City', 'None'],
    ['Structural plans', 'Stamped by a licensed engineer or architect'],
    ['Detached ADU in City handouts', 'Up to 1,200 sq ft'],
    ['Minimum lot size', 'None'],
    ['City review', 'Up to 60 days, or 30 with a pre-approved plan'],
  ],
  chooser: [
    {
      pick: 'Open space in the yard',
      title: 'A City pre-approved model, or a set of your own',
      body: [
        "Lynwood's Standard ADU Plan Program has three pre-approved models. All three are new construction: a detached unit for a single-family lot, an addition attached to the house, and a detached unit for a multifamily lot.",
        "The City's brochure says the plans belong to the City and are free to property owners. It shows one picture and one small floor plan of each model, so ask the Planning Division how to get the full plan set before you count on one.",
      ],
      need: [
        'A detailed plot plan of your lot',
        'The other drawings the City lists, such as a utility plan and a solar plan',
        'A signed hold-harmless agreement with the City',
      ],
      next: 'Call us with the address. We will tell you whether a City model is likely to fit your lot, and what it takes to finish the set.',
    },
    {
      pick: 'A garage',
      title: 'A garage conversion, drawn for your garage',
      body: [
        'Lynwood has no pre-approved plan for a garage conversion, so it needs its own set.',
        "A garage you convert keeps the setbacks it has, and you don't replace the parking. The City's handouts allow up to 150 extra square feet for a way in and out.",
      ],
      need: [
        'A plan set drawn for your garage',
        'Structural plans stamped by an engineer',
        'Title 24 energy calculations',
      ],
      next: 'Call us with the address, or walk in. We are at 10514 Long Beach Blvd.',
    },
    {
      pick: 'A room inside the house',
      title: 'A junior ADU',
      body: [
        'A junior ADU is a small unit of up to 500 square feet made inside the walls of the house. An attached garage counts.',
        'It needs its own entrance and at least a small kitchen. It can share a bathroom with the house; if it does, the owner has to live on the property.',
      ],
      need: ['A plan set drawn for your house', 'A separate entrance for the unit', 'A small kitchen'],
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
    heading: "What Lynwood's pre-approved plans cover",
    intro: 'The City offers three pre-approved models. None is a garage conversion.',
    head: ['Model', 'What it is', 'What you still bring'],
    rows: [
      ['Model 1', 'Detached unit, single-family lot', 'Plot plan, utility plan, solar plan'],
      ['Model 2', 'Addition attached to the house', 'Plot plan, utility plan, solar plan'],
      ['Model 3', 'Detached unit, multifamily lot', 'Plot plan, utility plan, solar plan'],
    ],
    leaves: [
      "City staff still review the zoning and the foundation for your lot, and the City asks for a signed hold-harmless agreement.",
      'Lynwood also says it plainly: structural plans must be prepared by a California-licensed architect or engineer. Our sets include the structural drawings and calculations, prepared with a licensed structural engineer, and the Title 24 energy calculations.',
    ],
    source: { label: 'City of Lynwood, Pre-Approved ADUs brochure', url: BROCHURE },
  },
  steps: [
    ['Call, walk in, or check your lot', 'Give us the address. We look up the lot and tell you what likely fits.'],
    ['We measure', 'Someone from our office measures the site and the garage or the house.'],
    ['We draw, you review', 'You see the plans and ask for changes before anything goes to the City.'],
    ['Structural and energy', 'We finish the structural drawings, stamped by an engineer as Lynwood requires, and the Title 24 calculations.'],
    ['Planning first, then Building', "The application goes to the Planning Division. Once it is complete and the fees are paid, the City's guide gives up to 60 days for review. Building and Safety issues the permit."],
    ['Permit, then your contractor builds', "We work any corrections on the way. We don't build, and we take no commission from any contractor."],
  ],
  costs: {
    rows: [
      ['Our plan set', 'From $4,800', 'Priced by your project. A full ADU set typically runs $9,000 to $14,000, with structural and Title 24 energy calculations included.'],
      ["The City's pre-approved plans", 'Free to property owners', "According to the City's brochure. You still pay the City's review and permit fees."],
      ['City review and permit fees', "On the City's ADU fee schedule", 'Ask the City for the current sheet before you settle on a size.'],
    ],
    note: 'Construction is your contractor’s price. We don’t build, so we don’t quote it.',
    source: { label: 'City of Lynwood ADU fee schedule', url: FEES },
  },
  rules: {
    items: [
      'A new ADU sits at least 4 feet from the side and rear property lines.',
      "The City's handouts list a detached ADU at up to 1,200 square feet and a junior ADU at up to 500.",
      'Lynwood sets no minimum lot size for an ADU. By its own summary, it asks for no added parking.',
      "A garage you convert keeps its setbacks, and you don't replace the parking.",
      'The outside should match the main house.',
    ],
    caveat:
      "The City's handouts date from 2024 and state law has changed since. Use them as a starting point and confirm the numbers for your lot.",
    source: { label: 'City of Lynwood ADU pages', url: ADU },
  },
  cityHall: {
    lines: [
      'City Hall: 11330 Bullis Road, Lynwood',
      'Open Monday to Thursday, 7 to 6',
      'Main line: 310-603-0220. Planning reviews ADUs first',
    ],
    links: [
      { label: 'City of Lynwood ADU pages', url: ADU },
      { label: 'Paquete ADU en Español (Ciudad de Lynwood)', url: 'https://www.lynwoodca.gov/DocumentCenter/View/1423/Paquete-ADU-en-Espanol', lang: 'es' },
    ],
  },
  faqs: [
    ["Are Lynwood's pre-approved ADU plans free?", "The City's brochure says they are owned by the City and free to property owners. You still pay the City's review and permit fees, and you still need a plot plan and the other drawings for your lot."],
    ['Can I convert my garage in Lynwood?', "Likely yes. A garage conversion keeps the setbacks it has, and you don't have to replace the parking. Lynwood has no pre-approved plan for one, so it needs its own set."],
    ['Who can draw ADU plans in Lynwood?', 'The City says an owner or contractor may prepare the general plans, but structural plans must come from a California-licensed architect or engineer. We draw the set, and our structural sheets are prepared with a licensed structural engineer.'],
    ['Where is your office?', '10514 Long Beach Blvd, Lynwood. Monday to Friday, 9 to 5. Walk in, or call 323.566.8096.'],
  ],
  allowTerms: [
    'Stamped by a licensed engineer or architect',
    'California-licensed architect or engineer',
    'a licensed structural engineer',
  ],
  sources: [
    { label: 'City of Lynwood ADU pages', url: ADU },
    { label: 'City of Lynwood ADU Design page (who prepares structural plans)', url: DESIGN },
    { label: 'Pre-Approved ADUs brochure', url: BROCHURE },
    { label: 'ADU fee schedule', url: FEES },
  ],
};
