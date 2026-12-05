// City page data: Paramount. Facts read from the City's own website, its agenda portal and the
// state's review letter on 2026-12-04 (see `sources`). The City's online code page (ecode360)
// refused the fetch, so chapter 17.104 is quoted from Ordinance No. 1191 as posted on the City
// Council agenda. That chapter is being amended (Ordinance No. 1220, fall 2026) after a state
// review; the rules the state objected to are left off this page on purpose.
const ADU = 'https://www.paramountcity.gov/government/departments/planning-and-building/planning/adu-resources/';
const FAQ_EN = 'https://www.paramountcity.gov/wp-content/uploads/2024/09/Paramount_FAQsJuly272023.pdf';
const FAQ_ES = 'https://www.paramountcity.gov/wp-content/uploads/2024/09/Paramount_FAQsJuly_21_2023.pdf';
const ONLINE = 'https://www.paramountcity.gov/government/departments/planning-and-building/building-and-safety/online-services/';
const BS_RESOURCES = 'https://www.paramountcity.gov/government/departments/planning-and-building/building-and-safety/resources/';
const PLANNING_FORMS = 'https://www.paramountcity.gov/government/departments/planning-and-building/planning/permits-and-applications/';
const FEES = 'https://www.paramountcity.gov/wp-content/uploads/2025/04/Reso-24-040-Master-Fee-Schedule.pdf';
const CODE = 'https://paramountcity.primegov.com/api/compilemeetingattachmenthistory/historyattachment/?historyId=309ddee1-3c9c-4858-9995-695e95145a05';
const STATE_REVIEW = 'https://www.hcd.ca.gov/sites/default/files/docs/policy-and-research/ordinance-review-letters/paramount-adu-findings-070126.pdf';
const AMENDMENT = 'https://paramountcity.primegov.com/api/compilemeetingattachmenthistory/historyattachment/?historyId=10a1e2e7-ccf4-45f5-a16f-14337fb0aa30';

export default {
  slug: 'paramount',
  name: 'Paramount',
  updated: 'December 2026',
  title: 'ADU Plans in Paramount, CA | Diaz Blueprint',
  description:
    "ADU and garage conversion plans for Paramount homes, from $4,800. See what the City's four pre-approved plans cover and leave out. Hablamos Español. 323.566.8096",
  lede:
    'Paramount has four pre-approved ADU plans on its website, from a 447 square foot studio to a three-bedroom unit of 1,000. All four are new detached units and the City allows no changes to them, so a garage conversion, a junior ADU or a different layout needs a set drawn for your lot. That is our work.',
  glance: [
    ["The City's pre-approved plans", '4 new detached units, 447 to 1,000 sq ft'],
    ['Cost of the City plans', 'No cost. No changes allowed'],
    ['Garage conversion plan from the City', 'None'],
    ['Planning application for an ADU', '$1,610 filing fee'],
    ['How plans go in', 'Online, or at the counter'],
    ['First plan check', 'About 10 business days'],
  ],
  chooser: [
    {
      pick: 'Open space in the yard',
      title: 'A City pre-approved plan, or a set of your own',
      body: [
        "The City's program, Plan-It Paramount, has four pre-approved plans. All are new one-story detached units: a 447 square foot studio, a 630 square foot one-bedroom, a 744 square foot two-bedroom and a 1,000 square foot three-bedroom. The City says the plans it designed are available at no cost.",
        "The City allows no changes to them, however minor. If you want a different size or layout, you need a set of your own. Paramount's code allows a new ADU of up to 850 square feet for a studio or one bedroom, and 1,000 with two or more bedrooms.",
      ],
      need: [
        'A complete plot plan of your lot',
        'Structural sheets made for your site by a licensed structural or civil engineer',
        'Title 24 energy calculations',
        'Enough clear yard for the unit and its 4-foot side and rear setbacks',
      ],
      next: 'Run the free Lot Check, or call us with the address. We will tell you which of the two is likely.',
    },
    {
      pick: 'A garage',
      title: 'A garage conversion, drawn for your garage',
      body: [
        "None of Paramount's pre-approved plans is a garage conversion, so a conversion needs its own set. A garage you convert keeps the setbacks it has, and you don't replace its parking.",
        "Converted space isn't held to the City's size limits, and Paramount allows up to 150 extra square feet for a way in and out. The City has a guideline sheet for converting a detached garage. The sheet itself says it is not a substitute for accurate drawings prepared for each project.",
      ],
      need: [
        'A plan set drawn for your garage',
        'Mechanical, electrical, plumbing and structural sheets, as they apply',
        'Title 24 energy calculations',
      ],
      next: 'Call us with the address and tell us whether the garage is attached or detached.',
    },
    {
      pick: 'A room inside the house',
      title: 'A junior ADU',
      body: [
        'A junior ADU is up to 500 square feet inside the walls of the house. An attached garage counts. It needs a small kitchen, and it can have its own bathroom or share one with the house.',
        "Paramount's FAQ and code still say the owner has to live on the property for any junior ADU. Under state law, the owner has to live on the property only when the junior ADU shares a bathroom with the main house. The City's code also calls for a deed restriction recorded against the property.",
      ],
      need: ['A plan set drawn for your house', 'A separate outside entrance', 'A small kitchen'],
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
    heading: "What Paramount's pre-approved plans cover",
    intro: "The City's Plan-It Paramount program offers four plan sets. All four are new one-story detached units. None is a garage conversion.",
    head: ['Plan', 'What it is', 'Size'],
    rows: [
      ['ADU-Studio', 'Studio, one bathroom', '447 sq ft'],
      ['ADU-1', 'One bedroom, one bathroom', '630 sq ft'],
      ['ADU-2', 'Two bedrooms, two bathrooms', '744 sq ft'],
      ['ADU-3', 'Three bedrooms, two bathrooms', '1,000 sq ft'],
    ],
    leaves: [
      'Each set is the drawings of the unit itself. Its title sheet marks what is left out: the structural sheets, which it says must be created by a licensed structural or civil engineer for site-specific conditions, and the Title 24 energy calculations. You also supply a complete plot plan of your lot, and the solar plan goes in separately.',
      "The City allows no changes to these plans, and a project that uses one still has to meet Paramount's ADU ordinance for setbacks, height and building separation. The sheets are dated May 31, 2024 and list the 2022 building codes. The City's Building and Safety page now lists the 2025 codes, so ask the Planning Division whether a set is current before you count on it.",
      'Our sets include the structural drawings and calculations, prepared with a licensed structural engineer, and the Title 24 energy calculations.',
    ],
    source: { label: 'City of Paramount ADU Resources', url: ADU },
  },
  steps: [
    ['Call, or check your lot', "Give us the address. We look up the lot and tell you what likely fits, and whether one of the City's plans suits it."],
    ['We measure', 'Someone from our office measures the site and the garage or the house.'],
    ['We draw, you review', 'A custom set, or the sheets that complete a City plan. You see everything before it goes in.'],
    ["Planning's ADU application", "Paramount has a Planning application for ADUs, called an Administrative Action. It is filed online. The form says to attach the site plan, floor plan and elevations after consulting with a planner. The City's building permit application then asks for the planning approval."],
    ['The set goes to Building and Safety', "Permit applications go in through the City's online portal, or at the counter. The City's FAQ says a first plan check typically takes about 10 business days, and a resubmittal about 5 to 7. Once the application is complete, the City has 60 days to act on it."],
    ['Permit, then your contractor builds', "We work any corrections on the way. We don't build, and we take no commission from any contractor."],
  ],
  costs: {
    rows: [
      ['Our plan set', 'From $4,800', 'Priced by your project. A full ADU set typically runs $9,000 to $14,000, with structural and Title 24 energy calculations included.'],
      ["The City's pre-approved plans", 'No cost', "According to the City's ADU page, for plans the City designed. You still pay the City's fees and supply the plot plan, structural sheets and energy calculations."],
      ['Planning application (Administrative Action)', '$1,610', "On the City's ADU application form and its fee schedule, effective February 1, 2025."],
      ['City plan check and building permit', 'Set by the project valuation', "From the valuation table on the City's master fee schedule, effective February 1, 2025."],
      ['Impact fees', 'None at 750 sq ft or less', 'Larger ADUs pay in proportion to the main house.'],
    ],
    note: "City fees are the City's and can change. Ask for the current schedule before you settle on a size. Paramount's code also names a Paramount Unified School District fee for an ADU larger than 500 square feet. Ask the district for its current rate. Construction is your contractor's price.",
    source: { label: 'City of Paramount Master Fee Schedule, effective February 1, 2025', url: FEES },
  },
  rules: {
    items: [
      "A new ADU sits at least 4 feet from the side and rear property lines. A garage you convert keeps the setbacks it has, and you don't replace its parking.",
      "Paramount's code caps a new ADU at 850 square feet for a studio or one bedroom, and 1,000 with two or more bedrooms. Converted space isn't held to those limits. There is no minimum lot size.",
      "An ADU attached to the house is also tied to the size of the house. When the house is 1,600 square feet or more, the code allows half its size, up to 1,000 square feet. When it is smaller, the City's FAQ allows an attached ADU of up to 800.",
      'A detached ADU can be 16 feet tall, or 18 within a half mile walk of a major transit stop. One attached to the house can go to 25 feet. Two stories at most.',
      "The City's FAQ asks for one parking space for a new ADU. None is needed within a half mile walk of public transit, or for a conversion.",
      'The code asks an ADU to match the house in design, exterior materials, window style, roof slope and color. The amendment the City took up in fall 2026 keeps that rule for new attached ADUs and for detached ADUs larger than 800 square feet.',
      'A property with an ADU keeps one driveway and one driveway approach, unless the driveway connects to an alley. Rentals have to run 30 days or longer.',
    ],
    caveat:
      "Paramount is amending its ADU chapter after a state review dated July 1, 2026. The City Council introduced the changes on October 27, 2026 and had them on its November 10 agenda for adoption. The state rules won't move. The City's own limits may, so check with us or with the City before you settle on a size.",
    source: { label: 'Paramount Ordinance No. 1191, chapter 17.104 (City Council agenda)', url: CODE },
  },
  cityHall: {
    lines: [
      'City Hall: 16400 Colorado Avenue, Paramount',
      'Planning and Building: 562-220-2036',
      'Counter open Monday to Thursday, 8 to 5:30, and Friday, 8 to 5. Building and Safety closes Wednesdays from 11:30 to 2:30',
    ],
    links: [
      { label: 'City of Paramount ADU Resources', url: ADU },
      { label: 'Building and Safety online services', url: ONLINE },
      { label: 'Preguntas frecuentes sobre ADU en español (Ciudad de Paramount)', url: FAQ_ES, lang: 'es' },
    ],
  },
  faqs: [
    ["Are Paramount's pre-approved ADU plans free?", "The City says the plans it designed are available at no cost, and its ADU page has four of them. They can't be changed. You still pay the City's fees, and you still need a plot plan, structural sheets made for your site and Title 24 energy calculations."],
    ['Can I convert my garage in Paramount?', "Likely yes. A garage you convert keeps the setbacks it has, and you don't replace its parking. None of the City's pre-approved plans is a garage conversion, so it needs its own set."],
    ['How many ADUs can I build on my Paramount lot?', "The City's 2023 FAQ says one ADU and one junior ADU on a lot with a single-family home. On July 1, 2026 the state told the City its ordinance has to allow more combinations than that, and the City Council took up an amendment in October and November 2026. Ask the City, or call us with the address, before you plan around one number."],
    ['How long does Paramount take?', "The City's Building and Safety FAQ says a first plan check typically takes about 10 business days, and a resubmittal about 5 to 7. Paramount's code gives the City 60 days to approve or deny a complete ADU application. The building permit application asks for the planning approval, so allow for the Planning step as well. Corrections add time, which is why a complete set matters."],
  ],
  allowTerms: [
    'licensed structural or civil engineer',
    'a licensed structural engineer',
  ],
  sources: [
    { label: 'City of Paramount ADU Resources (Plan-It Paramount pre-approved plans)', url: ADU },
    { label: 'City ADU FAQs, July 2023', url: FAQ_EN },
    { label: 'Building and Safety online services (ADU plan submittal requirements)', url: ONLINE },
    { label: 'Building and Safety resources (plan check times)', url: BS_RESOURCES },
    { label: 'Planning permits and applications (Administrative Action for ADUs)', url: PLANNING_FORMS },
    { label: 'Master Fee Schedule, effective February 1, 2025', url: FEES },
    { label: 'Ordinance No. 1191, chapter 17.104 (City Council agenda, December 17, 2024)', url: CODE },
    { label: "State review of Paramount's ADU ordinance, July 1, 2026 (California HCD)", url: STATE_REVIEW },
    { label: 'Ordinance No. 1220 staff report, October 27, 2026', url: AMENDMENT },
  ],
};
