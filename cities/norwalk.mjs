// City page data: Norwalk. Facts read from the City's own website, its agenda portal and the
// state housing department's review letter on 2026-12-04 (see `sources`). The ADU ordinance
// (section 17.04.210) was amended on 2026-11-17. Where the City's 2026 guide and checklist
// differ from the amended ordinance, the ordinance is used. School fee amounts are left out
// on purpose: Norwalk has three school districts and none of their rates could be read.
const HUB = 'https://www.norwalk.org/departments_services/community_development/accessory_dwelling_units.php';
const GUIDE = 'https://www.norwalk.org/Documents/Departments%20%26%20Services/Community%20Development/Planning/NORWALK%20ADU%20GUIDE_2026.pdf';
const ORD = 'https://www.norwalk.org/Documents/Departments%20%26%20Services/Community%20Development/Planning/Ordinance%20No.%2025-1762%20ADU.pdf';
const AMEND = 'https://norwalk.primegov.com/Portal/Meeting?meetingTemplateId=7885';
const HCD = 'https://www.hcd.ca.gov/sites/default/files/docs/policy-and-research/ordinance-review-letters/norwalk-adu-findings-052026.pdf';
const FEES = 'https://www.norwalk.org/Documents/Departments%20%26%20Services/Community%20Development/Planning/Fee%20Schedule_7.6.26.pdf';
const DOCS = 'https://www.norwalk.org/departments_services/community_development/applications_and_online_documentation.php';
const PORTAL = 'https://norwalk.edgesoftinc.com/cap/';

export default {
  slug: 'norwalk',
  name: 'Norwalk',
  updated: 'December 2026',
  title: 'ADU Plans in Norwalk, CA | Diaz Blueprint',
  description:
    'Permit-ready ADU and garage conversion plans for Norwalk homes, from $4,800, structural and Title 24 included. Hablamos Español. 323.566.8096',
  lede:
    "Norwalk rewrote its ADU ordinance in December 2025 and amended it on November 17, 2026, after a state review. The City's ADU page lists no ready-made plans, so an ADU here starts with a set drawn for the lot. That is our work.",
  glance: [
    ['Pre-approved plans from the City', 'None listed as of December 4, 2026'],
    ['ADU ordinance', 'Amended November 17, 2026, after a state review'],
    ['Largest new ADU', '850 sq ft, or 1,000 with more than one bedroom'],
    ['New detached ADUs on a single-family lot', 'Up to 2, at 800 sq ft each, with no junior ADU'],
    ['How plans go in', "Online, through the City's Citizen Access Portal"],
    ['City decision', '60 days once the application is complete'],
  ],
  chooser: [
    {
      pick: 'A garage',
      title: 'A garage conversion',
      body: [
        "A garage you convert keeps the setbacks it has, and you don't replace its parking. Norwalk's ordinance sets no size limit on converting an existing permitted structure, and allows up to 150 extra square feet for a way in and out.",
        "The garage door comes out. The ordinance asks for building doors, windows or other design features in its place, and a 3-foot planter between the unit and any driveway. The City's checklist asks for a copy of the original permit for the garage.",
      ],
      need: [
        'A plan set drawn for your garage',
        'A copy of the original permit for the garage',
        'Structural plans and calculations',
        'Title 24 energy calculations',
      ],
      next: 'Call us with the address and tell us whether the garage is attached or detached.',
    },
    {
      pick: 'Open space in the yard',
      title: 'A new detached ADU',
      body: [
        'A new detached ADU can be up to 850 square feet for a studio or one bedroom, and 1,000 with more than one bedroom. It sits 4 feet from the side and rear property lines and can be 16 feet tall, or 18 within a half-mile walk of a major transit stop.',
        "At 800 square feet or less, the City's lot coverage and floor-area limits don't apply. Since the November 2026 amendment, the ordinance also allows up to two new detached ADUs of 800 square feet each on a lot, with no junior ADU alongside them.",
      ],
      need: [
        'A plan set drawn for your lot',
        'One off-street parking space, unless you are within a half mile walk of public transit',
        'Materials, colors and roof pitch that match the house',
        'A fire flow form filled in by your water company',
      ],
      next: 'Run the free Lot Check, or call us with the address.',
    },
    {
      pick: 'A room inside the house',
      title: 'A junior ADU',
      body: [
        "A junior ADU is up to 500 square feet inside the single-family house. An attached garage counts. It needs its own outside entrance and an efficiency kitchen, and Norwalk asks for a recorded covenant before approval. The City doesn't allow one on property owned by a corporation or an LLC.",
        "Since the November 2026 amendment, the owner has to live on the property only when the junior ADU shares a bathroom with the main house. The City's guide still says every junior ADU needs the owner there; the ordinance governs. Junior ADUs are not allowed on multifamily property.",
      ],
      need: [
        'A plan set drawn for your house',
        'A separate outside entrance and an efficiency kitchen',
        'A copy of your grant deed and an electricity bill',
        'A recorded covenant. The City charges $786 to prepare it',
      ],
      next: 'Call us with the address. We will tell you what the house can likely take.',
    },
    {
      pick: 'Room for more than one unit',
      title: 'More than one unit on the lot',
      body: [
        "As amended in November 2026, Norwalk's ordinance lists three things for a lot with a single-family house: one new ADU built to the City's standards; an ADU and a junior ADU made inside the house or an existing accessory building; and up to two new detached ADUs of 800 square feet each. Two new detached ADUs can't be combined with a junior ADU.",
        'How those add up on one lot is new, and it depends on the lot. The City asks owners to speak with a planner about their site before they apply.',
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
    ['Planning reviews the site plan first', "The ADU application, the City's checklist and the plans are uploaded to the Citizen Access Portal. A planner checks them against the zoning code and state law. The $982 review fee covers three rounds."],
    ['Then the building plan check', 'Once Planning clears the site plan, the set goes to Building and Safety through the same portal. The City also lists outside agencies that review and charge fees, among them LA County Fire, the Sanitation District, the school district and Edison. Once the application is complete, the City has 60 days to act on it.'],
    ['Permit, then your contractor builds', "We work any corrections on the way. We don't build, and we take no commission from any contractor."],
  ],
  costs: {
    rows: [
      ['Our plan set', 'From $4,800', 'Priced by your project. A full ADU set typically runs $9,000 to $14,000, with structural and Title 24 energy calculations included.'],
      ['City planning review', '$982', "On the Planning Division fee schedule effective July 6, 2026, on the line that covers ADUs and junior ADUs. It includes three rounds of review."],
      ['City building plan check', '85% of the permit fee', "On the City's fee schedule effective July 6, 2026. It includes three plan checks."],
      ['Impact fees', 'None under 750 sq ft', 'At 750 square feet or more, the ordinance charges them in proportion to the main house.'],
      ['School district fee', 'Set by your district', "It doesn't apply to an ADU under 500 square feet. Norwalk has three school districts: Norwalk-La Mirada Unified, Little Lake and ABC Unified. Building and Safety can tell you which one covers your address."],
    ],
    note: "City fees are the City's and can change. Ask for the current schedule before you settle on a size. Construction is your contractor's price.",
    source: { label: 'City of Norwalk Planning Division fee schedule, effective July 6, 2026', url: FEES },
  },
  rules: {
    items: [
      'A new ADU can be up to 850 square feet for a studio or one bedroom, and 1,000 with more than one bedroom. Converting an existing permitted structure has no size limit. A junior ADU is capped at 500.',
      'Setbacks are 4 feet at the interior side and rear. A building you convert keeps the setbacks it has. The ordinance also asks for 5 feet, eave to eave, between the ADU and other structures on the lot.',
      'A detached ADU can be 16 feet tall, or 18 within a half-mile walk of a major transit stop or high-quality transit corridor, with 2 feet more where the roof pitch lines up with the house. An attached one can go to 25 feet or the zone limit, whichever is lower.',
      'Parking is one off-street space per ADU, and it can be tandem on the driveway. None is needed within a half mile walk of public transit, or when the ADU is inside the house or an accessory structure. A junior ADU needs none.',
      "Exterior materials and colors have to match the house. The roof pitch has to match too, unless the house roof is steeper than 4:12. Upper-story balconies and raised decks aren't allowed.",
      "An ADU can't sit over an existing easement. The City asks owners to check for easements, and to ask the LA County Fire Department whether the hydrants near the lot are enough, before they apply.",
      'Rentals have to run longer than 30 days.',
    ],
    caveat:
      "These come from Norwalk Municipal Code section 17.04.210, adopted December 2, 2025 and amended November 17, 2026 after the state housing department found parts of it out of step with state law. The City's guide and checklist are older than the amendment. Where they differ, the ordinance governs.",
    source: { label: 'Norwalk Ordinance No. 25-1762, Municipal Code section 17.04.210', url: ORD },
  },
  cityHall: {
    lines: [
      'City Hall: 12700 Norwalk Boulevard, Room 12, Norwalk',
      'Planning: (562) 929-5744. Building and Safety: (562) 929-5733',
      'Open Monday to Thursday, 8 to 5, and every other Friday. Closed alternate Fridays',
    ],
    links: [
      { label: 'City of Norwalk Accessory Dwelling Units page', url: HUB },
      { label: 'City of Norwalk ADU Guide (PDF)', url: GUIDE },
      { label: 'Citizen Access Portal, where applications go in', url: PORTAL },
    ],
  },
  faqs: [
    ['Does Norwalk have free or pre-approved ADU plans?', "None that the City lists. Its ADU page offers a guide, a checklist and the ordinance. The guide says only that the City may have pre-approved plans available, and none are posted. As far as the City's website shows, every ADU in Norwalk needs its own plan set. The Planning Division, at (562) 929-5744, can tell you if that has changed."],
    ['Did Norwalk change its ADU rules in 2026?', "Yes. The state housing department reviewed Norwalk's ordinance and wrote on May 20, 2026 that parts of it did not comply with state law. The City Council adopted changes on November 17, 2026, and the City's report gives December 5, 2026 as the date they take effect. Review time is now 60 days, not 60 business days. ADUs of 800 square feet or less are free of the lot coverage and floor-area limits. Only a junior ADU that shares a bathroom with the house needs the owner living on the property."],
    ['Do I need parking for an ADU in Norwalk?', "One off-street space per ADU, which can be tandem on your driveway. None if you are within a half mile walk of public transit, or if the ADU is inside the house or an accessory structure. When you convert a garage, you don't replace its parking. A junior ADU needs no parking."],
    ['Who can draw ADU plans in Norwalk?', "Norwalk's Building and Safety handout follows the state rule. A designer who is not a licensed architect or engineer may prepare plans for a wood-frame single-family home of up to two stories, and for its garage. Where the framing departs from conventional construction, the City may ask for that part to be stamped and signed by a registered engineer or architect. Our sets include the structural drawings and calculations, prepared with a licensed structural engineer."],
  ],
  allowTerms: [
    'not a licensed architect or engineer',
    'a registered engineer or architect',
    'a licensed structural engineer',
  ],
  sources: [
    { label: 'City of Norwalk Accessory Dwelling Units page', url: HUB },
    { label: 'City of Norwalk ADU Guide (updated December 30, 2025)', url: GUIDE },
    { label: 'Ordinance No. 25-1762, Municipal Code section 17.04.210 (adopted December 2, 2025)', url: ORD },
    { label: 'City Council agenda, November 17, 2026: Ordinance No. 26-1770 amending section 17.04.210', url: AMEND },
    { label: "California HCD review of Norwalk's ADU ordinance (May 20, 2026)", url: HCD },
    { label: 'Planning Division fee schedule (effective July 6, 2026)', url: FEES },
    { label: 'City document center: ADU checklist and Building and Safety handouts', url: DOCS },
  ],
};
