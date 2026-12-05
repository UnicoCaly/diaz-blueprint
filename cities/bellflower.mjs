// City page data: Bellflower. Facts read from the City's own website, handouts and fee
// schedules on 2026-12-04 (see `sources`). The municipal code (chapter 17.17, on ecode360)
// refuses automated requests, so it was read in a browser the same day. That chapter is
// short: it sets the 1,200 square foot maximum and the covenant, and says nothing on height
// or setbacks, so those two points are stated as California law.
// The City's PDFs live on its content host, cms5.revize.com. The bellflower.ca.gov addresses
// for the same files redirect there.
const HANDOUT = 'https://cms5.revize.com/revize/bellflowerca/Document%20Center/Department/Planning/Building%20Division/Documents%20and%20Resources/2025%20Handout%2013%20Accessory%20Dwelling%20Units.pdf';
const APPLICATION = 'https://cms5.revize.com/revize/bellflowerca/Document%20Center/Department/Planning/Planning%20Division/Planning%20HandoutsApplications/Planning%20Applications/ADU%20Application.pdf';
const FEES = 'https://cms5.revize.com/revize/bellflowerca/Document%20Center/Department/Planning/Building%20Division/Documents%20and%20Resources/Building%20Permit%20Fees%20-%20Effective%2010.09.26.pdf';
const DEVFEES = 'https://cms5.revize.com/revize/bellflowerca/Document%20Center/Department/Planning/Planning%20Division/Planning%20HandoutsApplications/Planning%20Handouts/A%20CITIZEN%27S%20GUIDE%20TO%20DEVELOPMENT%20FEES.pdf';
const PLANFEES = 'https://cms5.revize.com/revize/bellflowerca/Document%20Center/Department/Planning/Planning%20Division/Planning%20HandoutsApplications/Planning%20Handouts/A%20Citizen%27s%20Guide%20to%20Planning%20Fees%202026.pdf';
const COVENANT = 'https://cms5.revize.com/revize/bellflowerca/A%20Citizen%27s%20Guide%20to%20Recording%20a%20Covenant.pdf';
const SCHOOLS = 'https://cms5.revize.com/revize/bellflowerca/Document%20Center/Department/Planning/Planning%20Division/School%20Districts.pdf';
const REVIEW = 'https://bellflower.ca.gov/departments/planning/building___safety_division/plan_review_information.php';
const BUILDING_DOCS = 'https://bellflower.ca.gov/departments/planning/building___safety_division/documents___resources.php';
const PLANNING_DOCS = 'https://bellflower.ca.gov/departments/planning/planning_division/planning_handouts_applications.php';
const FAQS = 'https://bellflower.ca.gov/departments/planning/planning_division/faqs.php';
const CODE = 'https://ecode360.com/43107877';

export default {
  slug: 'bellflower',
  name: 'Bellflower',
  updated: 'December 2026',
  title: 'ADU Plans in Bellflower, CA | Diaz Blueprint',
  description:
    'Permit-ready ADU and garage conversion plans for Bellflower homes, from $4,800, structural and Title 24 included. Hablamos Español. 323.566.8096',
  lede:
    'Bellflower posts no ready-made ADU plans, so every ADU here starts with a set drawn for the lot. That is our work. The City does set flat plan check and permit fees by the size of the ADU, which makes it easier to weigh one size against another.',
  glance: [
    ['Pre-approved plans from the City', 'None posted as of December 2026'],
    ['Largest ADU in the City code', '1,200 sq ft, attached or detached'],
    ['City plan check, new ADU under 750 sq ft', '$1,187, a flat fee'],
    ['How plans go in', 'By email to Planning, then Dropbox to Building'],
    ['City plan check time, residential', 'About 10 business days'],
    ['Soils report with liquefaction study', "On the City's list for new dwelling units"],
  ],
  chooser: [
    {
      pick: 'A garage',
      title: 'A garage conversion',
      body: [
        "A garage you convert keeps the setbacks it has, and you don't replace its parking. Bellflower's own ADU application says no replacement parking is required when a garage or carport is converted into an ADU, or taken down to build one.",
        'The City prices a conversion by size. Under 500 square feet, the plan check is $751 and the building permit is $884. From 500 to 850 square feet they are $1,612 and $2,122.',
      ],
      need: [
        'A plan set drawn for your garage',
        'Title 24 energy calculations, which the City always requires',
        'Structural calculations, if the work calls for them',
        "A fire flow form, which the City's handout asks for on ADUs",
      ],
      next: 'Call us with the address and tell us whether the garage is attached or detached.',
    },
    {
      pick: 'Open space in the yard',
      title: 'A new detached ADU',
      body: [
        "Bellflower's code allows an ADU of up to 1,200 square feet, attached or detached. California law lets a new ADU sit 4 feet from the side and rear property lines, and lets a detached one stand at least 16 feet tall.",
        "Size drives the City's fees in Bellflower. The flat plan check and permit fees step up at 750 square feet and again at 1,001, and impact fees apply only above 750. So a unit just under 750 square feet is often the size worth pricing first.",
      ],
      need: [
        'A plan set drawn for your lot',
        "A soils report with a liquefaction study, which the City's handout lists for new dwelling units",
        'Title 24 energy calculations',
        'Grading plans, if the City asks for them',
      ],
      next: 'Run the free Lot Check, or call us with the address.',
    },
    {
      pick: 'A room inside the house',
      title: 'A junior ADU',
      body: [
        "A junior ADU is up to 500 square feet inside a single-family house. Bellflower's ADU application has a box for one, next to new units and conversions.",
        "The owner has to live on the property only when the junior ADU shares a bathroom with the main house. The City's covenant guide asks owners to record a covenant with the County for a junior ADU, on a form the project planner provides.",
      ],
      need: [
        'A plan set drawn for your house',
        'Title 24 energy calculations',
        'A recorded covenant, on the form your City planner gives you',
      ],
      next: 'Call us with the address. We will tell you what the house can likely take.',
    },
    {
      pick: "I'm not sure yet",
      title: 'Start with the address',
      body: [
        'That is the usual place to start. Type your address into the free Lot Check and you get a first answer in a few seconds. Or call, and we look the lot up with you.',
        "The City's ADU handout also recommends a visit to the Planning counter first, because requirements vary from one project to the next.",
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
    ['Planning looks at the plans first', 'Bellflower starts with its Planning Division. The plans and the building permit application go in by email as PDFs. A planner reviews them and, when the project is cleared for plan check, issues a Planning Division Assignment Sheet. Building and Safety will not accept a package without it.'],
    ['Building and Safety checks the set', "The full package goes to Building and Safety through a Dropbox link. The City emails an invoice, and review starts once the fees are paid, in person or by mail. The City's page gives about 10 business days for a residential plan check, and longer for complex projects."],
    ['Permit, then your contractor builds', "We work any corrections on the way. We don't build, and we take no commission from any contractor."],
  ],
  costs: {
    rows: [
      ['Our plan set', 'From $4,800', 'Priced by your project. A full ADU set typically runs $9,000 to $14,000, with structural and Title 24 energy calculations included.'],
      ['City plan check, new ADU', '$1,187 to $2,286', 'A flat fee by size: $1,187 under 750 square feet, $1,635 from 750 to 1,000, and $2,286 from 1,001 to 1,200.'],
      ['City building permit, new ADU', '$1,547 to $3,095', 'By size: $1,547 under 750 square feet, $2,300 from 750 to 1,000, and $3,095 from 1,001 to 1,200.'],
      ['City fees for a conversion', '$751 plan check and $884 permit', 'Under 500 square feet. From 500 to 850: $1,612 and $2,122. From 851 to 1,200: $2,145 and $2,933.'],
      ['Impact fees', 'None at 750 sq ft or less', "Larger ADUs pay in proportion to the main house. The City's handout says school fees apply to projects over 500 square feet."],
    ],
    note: "The flat fees took effect on October 9, 2026. Reviews past the third are billed by the hour. The City also adds 12% of every building permit for its General Plan and zoning update, and 4% for GIS. The school fee depends on which of three school districts your lot is in. City fees can change, so ask for the current schedule before you settle on a size. Construction is your contractor's price.",
    source: { label: 'City of Bellflower building permit fees, effective October 9, 2026', url: FEES },
  },
  rules: {
    items: [
      "ADUs are allowed on residentially zoned properties in Bellflower. The City's application covers new units, attached or detached, conversions of a garage or another existing structure, and junior ADUs.",
      "Bellflower's code caps an ADU at 1,200 square feet, attached or detached.",
      'Under California law, a new ADU can be 4 feet from the side and rear property lines, and a detached ADU can be at least 16 feet tall.',
      "A garage you convert keeps the setbacks it has, and you don't replace its parking.",
      "The City's application lists when an ADU needs no parking of its own. Two of the cases: the property is within a half mile walk of public transit, or the ADU is part of the house or an accessory structure.",
      "The City's handout lists a soils report with a liquefaction study for new dwelling units, and says a Title 24 energy package is always required.",
      'The handout asks for a fire flow form on every ADU unless Fire Plan Review approves otherwise, and an AQMD notification for any removal of walls or demolition work over 100 square feet.',
      'Rentals have to run 30 days or longer.',
    ],
    caveat:
      "The size limit comes from chapter 17.17 of the Bellflower Municipal Code, last amended on May 27, 2025. That chapter does not set height or setbacks, so those two points are California law, which every city has to follow. The rest come from the City's ADU handout, updated September 21, 2026, and its ADU application, revised July 2026. Confirm the numbers for your lot with the Planning Division before you settle on a size.",
    source: { label: 'City of Bellflower ADU handout (Handout 13)', url: HANDOUT },
  },
  cityHall: {
    lines: [
      'City Hall: 16600 Civic Center Drive, Bellflower',
      'Planning: (562) 804-1424, ext. 2011',
      'Building and Safety: (562) 804-1424, ext. 2006. Open Monday to Thursday and alternating Fridays',
    ],
    links: [
      { label: 'City of Bellflower plan review and submittal page', url: REVIEW },
      { label: 'Building handouts and fee schedule', url: BUILDING_DOCS },
      { label: 'Planning applications and handouts', url: PLANNING_DOCS },
    ],
  },
  faqs: [
    ['Does Bellflower have free or pre-approved ADU plans?', 'Not that the City has posted. As of December 2026, its building and planning pages carry an ADU handout, an ADU application and a fee schedule, but no ready-made plans. Every ADU in Bellflower needs its own plan set for now.'],
    ['What does Bellflower charge to review ADU plans?', 'The City uses flat fees by size. For a new ADU under 750 square feet, the plan check is $1,187 and the building permit is $1,547. For a conversion under 500 square feet, they are $751 and $884. The schedule took effect on October 9, 2026. Other City fees can apply on top, so ask for the current sheet before you settle on a size.'],
    ['Do I need a soils report for an ADU in Bellflower?', "The City's ADU handout lists a soils report with a liquefaction study as required for new dwelling units, for additions of 750 square feet or more, and for second-story additions. Ask the Building and Safety Division how that applies to your project before you budget. Call us with the address and we will go over it with you."],
    ['How big can an ADU be in Bellflower?', "Bellflower's code allows up to 1,200 square feet, whether the ADU is attached to the house or detached. The City's fees step up with size, at 750 square feet and again at 1,001, and impact fees apply only above 750. What your own lot can hold is a different question. Call us with the address."],
    ['Who can draw ADU plans in Bellflower?', "The City's ADU handout highly recommends registered licensed professionals for the design and the paperwork, and requires them when a design does not meet conventional construction standards. Our sets include the structural drawings and calculations, prepared with a licensed structural engineer."],
  ],
  allowTerms: [
    'registered licensed professionals',
    'a licensed structural engineer',
  ],
  sources: [
    { label: 'City of Bellflower ADU handout (Handout 13, updated September 21, 2026)', url: HANDOUT },
    { label: 'Bellflower Municipal Code, chapter 17.17 (amended May 27, 2025)', url: CODE },
    { label: 'ADU application, Planning Division (revised July 2026)', url: APPLICATION },
    { label: 'Plan review and submittal information', url: REVIEW },
    { label: 'Building permit fees, effective October 9, 2026', url: FEES },
    { label: "A Citizen's Guide to Development Fees (revised October 2026)", url: DEVFEES },
    { label: "A Citizen's Guide to Planning Fees (revised July 1, 2026)", url: PLANFEES },
    { label: "A Citizen's Guide to Recording a Covenant (revised July 2025)", url: COVENANT },
    { label: 'City of Bellflower school districts map', url: SCHOOLS },
    { label: 'Planning and zoning FAQs', url: FAQS },
  ],
};
