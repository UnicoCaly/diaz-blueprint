// City page data: Carson. Facts read from the City's own websites (carsonca.gov and the older
// ci.carson.ca.us) and the documents they host, on 2026-12-04 (see `sources`). The rules come
// from the Phase 1 Zoning Code approved for second reading on 2024-03-19. The copy on the City's
// site has a font scripts cannot read; the copy attached to chapter 1A of the City's online code
// reads cleanly and was checked on 2026-12-05, along with the three later ordinances listed
// there (25-2510, 25-2514, 25-2515U), none of which mentions ADUs. Where the City's older ADU
// application form differs from the code, the code is used.
const PLANNING = 'https://www.carsonca.gov/services/community___economic_development/plannings.php';
const FORMS = 'https://www.carsonca.gov/services/community___economic_development/planning_documents_and_forms.php';
const ADU_APP = 'https://www.carsonca.gov/Documents/Department/Community%26EconomicDevelopment/ADU%20Application_rev.pdf';
const CODE = 'https://ci.carson.ca.us/content/files/pdfs/planning/docs/00%20Compiled%20Carzon%20Zoning%20March%2019%20CC.pdf';
const CODE_ONLINE = 'https://ecode360.com/48537418';
const CODE_PAGE = 'https://www.carsonca.gov/services/community___economic_development/zoning_code.php';
const CIVIC = 'https://ci.carson.ca.us/aboutcarson/CitizensAccess.aspx';
const PLANNING_OLD = 'https://ci.carson.ca.us/communitydevelopment/planning.aspx';
const BUILDING = 'https://www.carsonca.gov/services/community___economic_development/building_safety.php';
const FEES = 'https://www.carsonca.gov/Documents/Department/Community%26EconomicDevelopment/Development%20Application%20Form%20with%20Fees.pdf';
const IMPACT = 'https://www.carsonca.gov/Documents/Department/Community%26EconomicDevelopment/IDIF%20Rates%20Master%20List%20(Effective%20July%201,%202026).pdf';
const AB2533 = 'https://www.carsonca.gov/AB2533%20APPLICATION%20AND%20CHECKLIST.pdf';

export default {
  slug: 'carson',
  name: 'Carson',
  updated: 'December 2026',
  title: 'ADU Plans in Carson, CA | Diaz Blueprint',
  description:
    'Permit-ready ADU and garage conversion plans for Carson homes, from $4,800, structural and Title 24 included. Hablamos Español. 323.566.8096',
  lede:
    "In Carson, an ADU goes to the Planning Division first, which approves the site plan, floor plan and elevations before Building checks the set. We found no ready-made plans on the City's website, so every ADU here starts with a set drawn for the lot. That is our work.",
  glance: [
    ['Pre-approved plans from the City', 'None on its website as of December 4, 2026'],
    ['Largest detached ADU', '1,200 sq ft'],
    ['First stop', 'Planning Division approval, before Building'],
    ['Before the permit', 'A signed covenant, recorded on the property'],
    ['How plans go in', 'Online, through Carson Civic Access'],
    ['City decision', '60 days once the application is complete'],
  ],
  chooser: [
    {
      pick: 'A garage',
      title: 'A garage conversion',
      body: [
        "A garage you convert to an ADU keeps the setbacks it has, and you don't replace its parking. Converted space isn't held to the City's size limits, and for a detached garage the code allows an addition of up to 150 square feet beyond the existing building.",
        'One thing is different in Carson. If an attached garage becomes a junior ADU instead, the code asks you to replace the off-street parking you lose.',
      ],
      need: [
        'A plan set drawn for your garage',
        'Existing and proposed elevations, side by side',
        'A materials sheet with the roof and wall colors',
        'Title 24 energy calculations',
      ],
      next: 'Call us with the address and tell us whether the garage is attached or detached.',
    },
    {
      pick: 'Open space in the yard',
      title: 'A new detached ADU',
      body: [
        'A new detached ADU can be up to 1,200 square feet. It sits 4 feet from the side and rear property lines and can be 16 feet tall. Within a half mile walk of a major transit stop, the code allows 18 feet, and up to 20 so the roof pitch can line up with the house.',
        'Carson sets no minimum lot size for an ADU. The City asks that the unit match the house in style, roof pitch and exterior cladding, with colors from the same palette.',
      ],
      need: [
        'A plan set drawn for your lot',
        'One parking space at most, and none within a half mile walk of public transit',
        'A materials sheet with color chips for the roof and walls',
      ],
      next: 'Run the free Lot Check, or call us with the address.',
    },
    {
      pick: 'A room inside the house',
      title: 'A junior ADU',
      body: [
        'A junior ADU is up to 500 square feet inside the single-family house. An attached garage counts. It needs its own entrance, separate from the main entrance of the house, and a small kitchen.',
        "The owner has to live on the property only when the junior ADU shares a bathroom with the main house. The City's older application form still says the owner lives there in every case; state law has changed since. A junior ADU needs no added parking.",
      ],
      need: ['A plan set drawn for your house', 'A separate entrance', 'A small kitchen'],
      next: 'Call us with the address. We will tell you what the house can likely take.',
    },
    {
      pick: 'A unit built without a permit',
      title: 'Legalizing an older unit',
      body: [
        "Carson has an application for an ADU or junior ADU that was built without a permit before January 1, 2020. You show when it was built, with records such as the County Assessor's, escrow documents or older City files.",
        'The City asks for a site plan, a floor plan with every space labeled, photos of all sides, and an inspection checklist completed by "a California Licensed General Contractor (B License), a California Licensed Architect, or a California Licensed Engineer". If the inspection finds violations, plans and permits are needed to correct them.',
      ],
      need: [
        'Proof the unit was built before January 1, 2020',
        'A site plan and a labeled floor plan',
        "The City's inspection checklist, completed",
        'The $1,973.64 application fee',
      ],
      next: 'Call us with the address and tell us what was built and when.',
    },
  ],
  cityPlans: null,
  steps: [
    ['Call, or check your lot', 'Give us the address. We look up the lot and tell you what likely fits.'],
    ['We measure', 'Someone from our office measures the site and the garage or the house.'],
    ['We draw, you review', 'You see the plans and ask for changes before anything goes to the City.'],
    ['Planning approves the ADU first', 'Carson asks for ADU approval from the Planning Division before Building plan check. Planning looks at the site plan, floor plan, elevations and a materials sheet, and asks for a signed, notarized covenant before it issues the approval.'],
    ['Then Building checks the set', "Applications and plans go in online through the City's Carson Civic Access portal. Once the application is complete, the City has 60 days to act on it."],
    ['Permit, then your contractor builds', "We work any corrections on the way. We don't build, and we take no commission from any contractor."],
  ],
  costs: {
    rows: [
      ['Our plan set', 'From $4,800', 'Priced by your project. A full ADU set typically runs $9,000 to $14,000, with structural and Title 24 energy calculations included.'],
      ['City building plan check and inspection', '125% of Los Angeles County fees', "On the Planning Division fee schedule. The City sets it as a share of the County's Building and Safety fees."],
      ['City surcharges on the permit', '8.8% and 1.25%', 'A General Plan maintenance fee and a technology surcharge. Each is a share of the building permit and related building fees.'],
      ['Impact fees', 'None at 750 sq ft or less', "That is state law. A larger ADU pays in proportion to the main house. The City's impact fee table doesn't name ADUs, so ask Planning what a larger unit would owe."],
      ['City fee to legalize an older unpermitted unit', '$1,973.64', "On the City's AB 2533 application: a $1,925.10 review fee and a $48.54 permit issuance fee. Not refundable once paid."],
    ],
    note: "City fees are the City's and can change. The school district collects its own fee; under state law it doesn't apply to an ADU under 500 square feet. Construction is your contractor's price.",
    source: { label: 'City of Carson development application, with the Planning Division fee schedule', url: FEES },
  },
  rules: {
    items: [
      'A single-family lot can have one ADU and one junior ADU.',
      'A new ADU sits at least 4 feet from the side and rear property lines. A garage or other enclosed space you convert keeps the setbacks it has.',
      "A detached ADU can be up to 1,200 square feet. An attached one can be up to 850 square feet, or 1,000 with more than one bedroom, and no more than half the floor area of the house. Lot coverage, floor-area and open-space rules can't cut either below 800.",
      'A detached ADU can be 16 feet tall, or 18 within a half mile walk of a major transit stop. An attached ADU can go to 25 feet or the zone limit, whichever is lower, and two stories at most.',
      'Parking is one space per ADU at most, and it can be tandem or on your existing driveway. None is needed within a half mile walk of public transit, or when the ADU is part of the house or an existing accessory building.',
      'The ADU has to match the house: the same style and roof pitch, the same exterior cladding, and colors from the same palette.',
      'Before the building permit, the owner signs a deed restriction that is recorded on the property, and pays the recording cost. Rentals have to run longer than 30 days.',
    ],
    caveat:
      "These come from Division 10 of the Zoning Code the City Council adopted on March 19, 2024, in the copy the City posts. The City's ADU application form is older and differs in places; where it does, the code governs. Ask the Planning Division whether anything has changed since.",
    source: { label: 'City of Carson Zoning Code, Phase 1, Division 10 (adopted March 19, 2024)', url: CODE },
  },
  cityHall: {
    lines: [
      'City Hall: 701 East Carson Street, Carson',
      'Planning Division: (310) 952-1761. Counter open Monday to Thursday, 7 a.m. to 6 p.m. Appointments are recommended',
      'Building and Safety: (310) 952-1766',
    ],
    links: [
      { label: 'City of Carson Planning Division', url: PLANNING },
      { label: 'ADU application and instructions (PDF)', url: ADU_APP },
      { label: 'Carson Civic Access, the online permit portal', url: CIVIC },
    ],
  },
  faqs: [
    ['Does Carson have free or pre-approved ADU plans?', "We found none. As of December 4, 2026, the City's planning forms page lists an ADU application and no pre-approved or standard plans. Every ADU in Carson needs its own plan set for now. Ask the Planning Division if that has changed."],
    ['How big can an ADU be in Carson?', "A detached ADU can be up to 1,200 square feet. An attached one can be up to 850 square feet, or 1,000 with more than one bedroom, and no more than half the floor area of the house. Those limits don't apply to existing space you convert, such as a garage. A junior ADU is capped at 500. What your own lot can hold is a different question. Call us with the address."],
    ['Where does an ADU application start in Carson?', "At the Planning Division, not at Building. The City's instructions say you first get ADU approval from Planning, which checks the site plan, floor plan and elevations, and then you apply for building permits. The plans carry the name and phone number of the \"Architect or Designer\" who drew them, and Planning asks for a signed, notarized covenant before it issues the approval."],
    ['Can I legalize a unit that was built without a permit?', 'Carson has an application for that, for an ADU or junior ADU built before January 1, 2020. The City asks for proof of when it was built, a site plan, a labeled floor plan, photos and a completed housing inspection checklist. The application fee is $1,973.64, and it is not refundable. Call us with the address and we will tell you what drawings it likely needs.'],
  ],
  allowTerms: [
    'a California Licensed General Contractor (B License), a California Licensed Architect, or a California Licensed Engineer',
    'Architect or Designer',
  ],
  sources: [
    { label: 'ADU application and instructions', url: ADU_APP },
    { label: 'Zoning Code, Phase 1, as adopted March 19, 2024 (Division 10 is on pages 159 to 164)', url: CODE },
    { label: 'Zoning Code page (Phase 1 in effect)', url: CODE_PAGE },
    { label: "The City's online code, chapter 1A: Phase 1 Zoning Code and later amendments", url: CODE_ONLINE },
    { label: 'Planning forms page (checked for pre-approved plans on December 4, 2026)', url: FORMS },
    { label: 'Planning Division page with Civic Access and counter hours', url: PLANNING_OLD },
    { label: 'Building and Safety page', url: BUILDING },
    { label: 'Development application, with the Planning Division fee schedule', url: FEES },
    { label: 'Impact fee table, effective July 1, 2026', url: IMPACT },
    { label: 'AB 2533 application and checklist for unpermitted units', url: AB2533 },
    { label: 'Carson Civic Access information and contacts', url: CIVIC },
  ],
};
