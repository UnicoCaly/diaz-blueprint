// City page data: Huntington Park. Facts read from the City's own website and municipal code
// on 2026-11-30 (see `sources`). The City has no ADU page of its own; the code article and the
// Minor Development Permit application are the sources.
const CODE = 'https://ecode360.com/49787894';
const MDP = 'https://www.hpca.gov/DocumentCenter/View/12166/Minor-Development-Permit-Application--Jan2026v2';
const PORTAL = 'https://www.hpca.gov/894/Electronic-Plan-Check-Submittal';
const PLANNING = 'https://www.hpca.gov/107/Planning-Zoning';
const ALERT = 'https://www.hpca.gov/AlertCenter.aspx?AID=City-Hall-services-are-in-modular-buildi-2';

export default {
  slug: 'huntington-park',
  name: 'Huntington Park',
  updated: 'December 2026',
  // The framing photo this page launched with on 2026-12-04. Other pages use the default.
  photos: { build: 'adu-framing-b' },
  title: 'ADU Plans in Huntington Park, CA | Diaz Blueprint',
  description:
    'Permit-ready ADU and garage conversion plans for Huntington Park homes, from $4,800, structural and Title 24 included. Hablamos Español. 323.566.8096',
  lede:
    "Huntington Park doesn't offer ready-made ADU plans, so every ADU here starts with a set drawn for the lot. The City reviews it in two steps, Planning first and then Building. We draw the set and take it through both.",
  glance: [
    ['First step', 'A Minor Development Permit from Planning'],
    ['Planning fee', '$1,200, on the City application'],
    ['Pre-approved plans from the City', 'None found'],
    ['Largest ADU', '850 sq ft, or 1,000 with 2 or more bedrooms'],
    ['Garage conversions', 'The driveway approach has to be removed'],
    ['City decision', '60 days once the application is complete'],
  ],
  chooser: [
    {
      pick: 'A garage',
      title: 'A garage conversion',
      body: [
        "A garage you convert keeps the setbacks it has, and you don't replace its parking. The code allows up to 150 extra square feet for a way in and out.",
        'One rule here catches people by surprise: when a garage is converted, the City requires the driveway approach to be removed and the curb and gutter put back. Plan for that cost.',
      ],
      need: [
        'A plan set drawn for your garage',
        'A Minor Development Permit from Planning, before the building permit',
        'Structural drawings and Title 24 energy calculations for the Building step',
      ],
      next: 'Call us with the address and tell us whether the garage is attached or detached.',
    },
    {
      pick: 'Open space in the yard',
      title: 'A new detached ADU',
      body: [
        'The code lists up to 850 square feet for a studio or one bedroom, and 1,000 with more than one bedroom. One part of the code caps a new detached ADU at 800, so confirm with Planning before you settle on a size.',
        'It sits 4 feet from the side and rear property lines, can be 16 feet tall, and has to match the main house in style, colors and materials.',
      ],
      need: [
        'A plan set drawn for your lot',
        'A Minor Development Permit from Planning',
        'One parking space at most, and none within a half mile walk of public transit',
      ],
      next: 'Run the free Lot Check, or call us with the address.',
    },
    {
      pick: 'A room inside the house',
      title: 'A junior ADU',
      body: [
        'A junior ADU is up to 500 square feet inside a single-family house. It needs no added parking.',
        'The owner has to live on the property only when the junior ADU shares a bathroom with the main house.',
      ],
      need: ['A plan set drawn for your house', 'A Minor Development Permit from Planning', 'A small kitchen and its own entrance'],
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
  cityPlans: null,
  steps: [
    ['Call, or check your lot', 'Give us the address. We look up the lot and tell you what likely fits.'],
    ['We measure', 'Someone from our office measures the site and the garage or the house.'],
    ['We draw, you review', 'You see the plans and ask for changes before anything goes to the City.'],
    ['Planning: the Minor Development Permit', "Every ADU and junior ADU needs one first. The City's application lists the fee at $1,200 and asks for two printed plan sets with a site plan, floor plan, elevations, roof plan and a materials board. Structural plans are not part of this step. The City has 15 business days to say whether the application is complete, and 60 days to decide."],
    ['Building and Safety', "After Planning approves, the full set goes in through the City's online plan check portal. This is where the structural drawings and the Title 24 energy calculations are reviewed."],
    ['Permit, then your contractor builds', "We work any corrections on the way. We don't build, and we take no commission from any contractor."],
  ],
  costs: {
    rows: [
      ['Our plan set', 'From $4,800', 'Priced by your project. A full ADU set typically runs $9,000 to $14,000, with structural and Title 24 energy calculations included.'],
      ['City planning fee', '$1,200', "The Minor Development Permit, on the City's application."],
      ['City building fees', "By project value, on the City's fee schedule", 'Plan check and permit fees are separate from the planning fee.'],
      ['Impact fees', 'None under 750 sq ft', 'Per the City code. Larger ADUs pay in proportion to the main house.'],
    ],
    note: "City fees are the City's and can change. Construction is your contractor's price, and a garage conversion here includes the driveway approach work.",
    source: { label: 'City of Huntington Park Minor Development Permit application', url: MDP },
  },
  rules: {
    items: [
      'A single-family lot can have a new detached ADU, an ADU converted from existing space and a junior ADU.',
      'Setbacks are 4 feet at the side and rear. A building you convert keeps the setbacks it has.',
      'A detached ADU can be 16 feet tall. An attached one can go to 25 feet or the zone limit, whichever is lower.',
      'Parking is one space at most, and none within a half mile walk of public transit. A junior ADU needs none.',
      'An ADU may share utility services and meters with the main house.',
      'Rentals have to run 30 days or longer.',
    ],
    caveat: 'These come from the Huntington Park Municipal Code, Title 9, Chapter 3, Article 26, in effect since January 23, 2026. The City has no ADU handout of its own, so confirm the numbers for your lot with Planning.',
    source: { label: 'Huntington Park Municipal Code, Article 26', url: CODE },
  },
  cityHall: {
    lines: [
      'As of fall 2026, City Hall services are in temporary buildings in the City Hall parking lot at 6550 Miles Avenue. The entrance is on Zoe Avenue',
      'Planning counter: Monday to Thursday, walk-in 7 to noon. Afternoons by appointment',
      'Planning: (323) 584-6210',
    ],
    links: [
      { label: 'City of Huntington Park Planning and Zoning', url: PLANNING },
      { label: 'Notice about the temporary City Hall location', url: ALERT },
      { label: 'Online plan check portal', url: PORTAL },
    ],
  },
  faqs: [
    ['Does Huntington Park have pre-approved ADU plans?', "We found none on the City's website as of December 2026. Every ADU needs its own plan set."],
    ['What is a Minor Development Permit?', "It is Huntington Park's planning approval for an ADU, and it comes before the building permit. Staff decide it, with no public hearing. The fee on the City's application is $1,200."],
    ["I'm converting my garage. What happens to the driveway?", "The City's code requires the driveway approach to be removed and the curb and gutter replaced. You don't have to replace the parking itself."],
    ['Do I need parking for an ADU in Huntington Park?', 'One space at most, and none if you are within a half mile walk of public transit. A junior ADU needs none.'],
  ],
  allowTerms: [],
  sources: [
    { label: 'Huntington Park Municipal Code, Title 9, Chapter 3, Article 26', url: CODE },
    { label: 'Minor Development Permit application (January 2026)', url: MDP },
    { label: 'Electronic plan check submittal', url: PORTAL },
    { label: 'Planning and Zoning Division', url: PLANNING },
  ],
};
