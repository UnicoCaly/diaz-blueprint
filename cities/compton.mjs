// City page data: Compton (the incorporated City of Compton, not the unincorporated County
// areas around it). Facts read on 2026-12-04 and 2026-12-05 from the City's ADU ordinance, its
// Building and Safety forms and its website (see `sources`). Where the City's FAQ differs from
// the ordinance, the ordinance is used.
//
// comptoncity.org refuses automated requests. Its pages were read in a browser, by eye, on
// 2026-12-05. Its PDFs (four plan sets and two fact sheets) download instead of opening; with
// Carlos's go-ahead they were fetched in the browser the same day and their text read there.
// Plan sizes, bedroom and bath counts, the code year and the fact-sheet claims below come from
// those files. Where the City's web labels differ from the title sheets (Plan 447 is labelled
// "one bedroom" but drawn as a studio), the title sheets are used.
const SITE = 'https://www.comptoncity.org/departments';
const ADU = `${SITE}/community-development/accessory-dwelling-units`;
const FAQ = `${SITE}/community-development/accessory-dwelling-units/faq`;
const FACT_SHEET = 'https://www.comptoncity.org/home/showpublisheddocument/10924/638549017433730000';
const FACT_SHEET_ES = 'https://www.comptoncity.org/home/showpublisheddocument/10926/638549018259530000';
const BUILDING = `${SITE}/building-and-safety`;
const PLANNING = `${SITE}/community-development`;
const ORDINANCE = 'https://ecode360.com/CO4057/laws/LF1531862.pdf';
const CHECKLIST = 'https://www.citizenserve.com/Documents/202/Form%20B-029%20-%20ADU%20Plans%20Requirements%20Building%20and%20Safety%20(Revised%2001-5-26).pdf';
const PLAN_FORM = 'https://www.citizenserve.com/Portal/Documents/202/FormB_029ADUPlansRequirementsBuildingandSafety.pdf';
const SUBMITTAL = 'https://www.citizenserve.com/Documents/202/Form%20B-006%20-%20Residential%20Plan%20Check%20Submittal%20Requirements%20(New).pdf';
const STATE_REVIEW = 'https://www.hcd.ca.gov/sites/default/files/docs/policy-and-research/ordinance-review-letters/compton-adu-findings-040925.pdf';

export default {
  slug: 'compton',
  name: 'Compton',
  updated: 'December 2026',
  title: 'ADU Plans in Compton, CA | Diaz Blueprint',
  description:
    "ADU and garage conversion plans for Compton homes, from $4,800. See what the City's free plan sets cover and what your lot needs. Hablamos Español. 323.566.8096",
  lede:
    "Compton posts four ADU plan sets that are free to use: a studio and one, two and three bedroom units, all new detached construction. The City says they come without a site plan, structural details or energy calculations, and that you add your own. For some lots they are the right place to start. For others you need a set drawn for your house.",
  glance: [
    ["The City's free plan sets", '4, all new detached units'],
    ['What they leave to you', 'Site plan, structural details, energy calculations'],
    ['Largest detached ADU in the City ordinance', '850 sq ft, or 1,000 with more than one bedroom'],
    ['No separate Planning application', 'Conversions, junior ADUs, new units up to 800 sq ft'],
    ['Garage conversion plan from the City', 'None posted'],
    ['City Hall', 'Monday to Thursday. Closed Fridays'],
  ],
  chooser: [
    {
      pick: 'Open space in the yard',
      title: "One of the City's plan sets, or a set of your own",
      body: [
        "Compton's four plan sets are a studio of 447 square feet, a one-bedroom of 630, a two-bedroom of about 744 and a three-bedroom of 1,000. All are new detached units, and the City lists a slab and a raised foundation version of each.",
        "The City's page says they can't be changed and must be used as is. The first three need a building permit review only. The three-bedroom also needs a Planning review. For a different size or shape you need a set of your own. The ordinance allows a detached ADU of up to 850 square feet, or 1,000 with more than one bedroom.",
      ],
      need: [
        'A site plan of your lot',
        'Structural sheets prepared by an engineer for your site',
        'Title 24 energy calculations',
        'Enough clear yard for the unit and its 4-foot setbacks',
      ],
      next: 'Run the free Lot Check, or call us with the address. We will tell you whether a City plan set is likely to fit.',
    },
    {
      pick: 'A garage',
      title: 'A garage conversion, drawn for your garage',
      body: [
        "The City's plan sets are all new detached units, so a garage conversion needs its own set. A garage you convert keeps the setbacks it has, and you don't replace its parking. Compton's ordinance lets a converted accessory building grow by up to 150 square feet, only to make a way in and out.",
        'One Compton rule to know first: once a garage becomes an ADU, the ordinance limits later additions to the main house to 300 square feet.',
      ],
      need: [
        'A plan set drawn for your garage',
        'Structural plans for any structural changes',
        'Title 24 energy calculations',
      ],
      next: 'Call us with the address and tell us whether the garage is attached or detached.',
    },
    {
      pick: 'A room inside the house',
      title: 'A junior ADU',
      body: [
        "A junior ADU is up to 500 square feet inside the single-family house. Compton's ordinance sets the smallest at 150 square feet. It needs its own outside entrance and an efficiency kitchen, and no added parking.",
        "It can have its own bathroom or share one with the house. Compton's ordinance still asks the owner to live on the property whenever there is a junior ADU. State law now asks that only when the junior ADU shares a bathroom with the main house.",
      ],
      need: ['A plan set drawn for your house', 'A separate outside entrance', 'An efficiency kitchen'],
      next: 'Call us with the address. We will tell you what the house can likely take.',
    },
    {
      pick: "I'm not sure yet",
      title: 'Start with the address',
      body: [
        'That is the usual place to start. Type your address into the free Lot Check and you get a first answer in a few seconds. Or call, and we look the lot up with you.',
        'Some addresses that say Compton are in unincorporated Los Angeles County, where the County reviews the plans and not the City. This page covers the City of Compton, so check which one you are in before you start.',
      ],
      need: ['Your property address', 'A rough idea of who the unit is for'],
      next: 'Check your lot above, or call 323.566.8096.',
    },
  ],
  cityPlans: {
    heading: "What the City's plan sets cover",
    intro: 'The City of Compton posts four conceptual ADU plan sets, prepared with the Southern California Association of Governments. They are free to use, and all four are new detached units.',
    head: ['Plan', 'What it is', 'Size', 'City review'],
    rows: [
      ['Plan 447', 'Studio, one bath', '447 sq ft', 'Building permit review only'],
      ['Plan 650', 'One bedroom, one bath', '630 sq ft', 'Building permit review only'],
      ['Plan 750', 'Two bedrooms, two baths', 'About 744 sq ft', 'Building permit review only'],
      ['Plan 1000', 'Three bedrooms, two baths', '1,000 sq ft', 'Also needs a Planning review'],
    ],
    leaves: [
      'The City\'s page says the sets do not include a site plan, structural details or energy calculations, and that you prepare your own and attach them. On each title sheet the structural sheets carry the note "Must be created by licensed structural or civil engineer for site-specific conditions."',
      'The same page says there can be no changes to the sets. If you need a different size, a different layout or a garage conversion, you need a set of your own.',
      "The sets are dated May 31, 2024 and list the 2022 building codes. The City's ADU checklist, revised January 5, 2026, asks for the 2025 codes, and the sets themselves say standard plans are renewed at every code cycle. The City recommends talking with Building and Safety about how to use the sets. Do that before you count on one.",
      'Our sets include the structural drawings and calculations, prepared with a licensed structural engineer, and the Title 24 energy calculations.',
    ],
    source: { label: 'City of Compton Accessory Dwelling Units page', url: ADU },
  },
  steps: [
    ['Call, or check your lot', "Give us the address. We look up the lot and tell you what likely fits, and whether one of the City's plan sets suits it."],
    ['We measure', 'Someone from our office measures the site and the garage or the house.'],
    ['We draw, you review', 'A custom set, or the sheets that complete a City plan set. You see everything before it goes in.'],
    ['The set goes to Building and Safety', "By the City's ordinance, a conversion, a junior ADU or a new detached ADU of 800 square feet or less needs a building permit application and no separate Planning application. Other ADUs, such as a larger detached unit, get a Planning review as well. The City's forms ask for one complete set, at least 24 by 36 inches, signed by the preparer on every page, and for a new address secured before you apply."],
    ['Review and corrections', "Once the application is complete, the City has 60 days to act on it. We work any corrections. The City's submittal sheet warns that a submittal expires if plan review comments go unanswered."],
    ['Permit, then your contractor builds', "We don't build, and we take no commission from any contractor."],
  ],
  costs: {
    rows: [
      ['Our plan set', 'From $4,800', 'Priced by your project. A full ADU set typically runs $9,000 to $14,000, with structural and Title 24 energy calculations included.'],
      ["The City's plan sets", 'Free to use', "According to the City's ADU page. The site plan, structural details and energy calculations are yours to add, and the City's review and permit fees still apply."],
      ['Impact fees', 'None at 750 sq ft or less', 'Larger ADUs pay in proportion to the main house.'],
      ['Compton Unified school fee', 'Projects over 500 sq ft', "The City's ADU form says the district's fee applies to a project over 500 square feet. Under state law it doesn't apply to an ADU under 500. Ask the district for the current rate."],
    ],
    note: "City fees are the City's and can change. Ask Building and Safety for the current figures before you settle on a size. Construction is your contractor's price.",
    source: { label: 'Compton Ordinance 2341, fees and utility connections', url: ORDINANCE },
  },
  rules: {
    items: [
      "A new ADU sits at least 4 feet from the side and rear property lines. A garage you convert keeps the setbacks it has, and you don't replace its parking.",
      "Compton's ordinance caps a detached ADU at 850 square feet, or 1,000 with more than one bedroom. A junior ADU runs from 150 to 500 square feet.",
      'A detached ADU can be 16 feet tall.',
      'Parking is one off-street space per ADU, and it can be tandem or in the side or rear setback. None is needed within a half mile walk of public transit, when the ADU is part of the house or an existing accessory building, or for a junior ADU.',
      'An ADU that goes through the Planning review has design rules. Its materials and colors match the house, the roof pitch is at least 3 in 12, the main entrance has a covered porch, and entrances sit on the side or rear, out of view from the street.',
      'If you convert the garage to an ADU, the ordinance limits later additions to the main house to 300 square feet.',
      'The City says there is no minimum lot size. Rentals have to run 30 days or longer.',
    ],
    caveat:
      "These come from Compton's Ordinance 2341, adopted December 28, 2021, which the City's ADU page links. In April 2025 the state housing department reviewed it and found that parts of it do not comply with state ADU law. The state rules won't move. The City's own limits may, so check with us or with the City before you settle on a size.",
    source: { label: 'Compton Ordinance 2341, Municipal Code section 30-11.2', url: ORDINANCE },
  },
  cityHall: {
    lines: [
      'City Hall: 205 S. Willowbrook Avenue, Compton',
      'Building and Safety: (310) 605-5509. Monday to Thursday, 7 to 6',
      'Planning: (310) 605-5532. Counter open Monday to Thursday, 7:30 to 5:30. City Hall is closed every Friday',
    ],
    links: [
      { label: 'City of Compton Accessory Dwelling Units page', url: ADU },
      { label: 'ADU plan requirements, Form B-029 (revised January 5, 2026)', url: CHECKLIST },
      { label: 'Planos de UVA Preaprobados, Hoja Informativa (Ciudad de Compton)', url: FACT_SHEET_ES, lang: 'es' },
    ],
  },
  faqs: [
    ['Does Compton have free or pre-approved ADU plans?', "Yes. The City posts four plan sets and says they are free to use: a studio and one, two and three bedroom units, all new detached construction. They come without a site plan, structural details or energy calculations, so you still need those drawn for your lot. The City's fact sheet describes five plans with structural sheets and energy calculations included. The four sets posted on its ADU page don't have them."],
    ["Can I change one of the City's plan sets?", "The City's ADU page says no: the sets must be used as is. Its fact sheet allows small changes, such as a different water heater or changes to the doors and windows, and says other changes will most likely send the application through a standard plan check. If you need a different layout, plan on a set of your own."],
    ['Who can draw ADU plans in Compton?', "The ADU plan requirements form linked from the City's ADU page says plans may be drawn by a licensed Architect or Engineer, the Property Owner/Builder, Design Consultant, licensed Contractor or other qualified person, and that the person who prepares them signs them. It asks for structural plans for a detached ADU and for any structural change. Our sets include the structural drawings and calculations, prepared with a licensed structural engineer."],
    ['Can I convert my garage in Compton?', "Likely yes. A garage you convert keeps the setbacks it has, and you don't have to replace its parking. The City's free plan sets are all new detached units, so a conversion needs its own set. Once the garage is an ADU, Compton's ordinance limits later additions to the main house to 300 square feet."],
  ],
  allowTerms: [
    'a licensed Architect or Engineer, the Property Owner/Builder, Design Consultant, licensed Contractor or other qualified person',
    'licensed structural or civil engineer',
    'a licensed structural engineer',
  ],
  sources: [
    { label: 'City of Compton Accessory Dwelling Units page (the four plan sets)', url: ADU },
    { label: 'City of Compton ADU FAQ', url: FAQ },
    { label: 'Compton Ordinance 2341, Municipal Code section 30-11.2 (adopted December 28, 2021)', url: ORDINANCE },
    { label: 'ADU plan requirements, Form B-029 (revised January 5, 2026)', url: CHECKLIST },
    { label: 'ADU plan requirements form linked from the ADU page (who may draw plans, school fee)', url: PLAN_FORM },
    { label: 'Residential plan check submittal requirements, Form B-006 (January 5, 2026)', url: SUBMITTAL },
    { label: 'Pre-Approved ADU Plans fact sheet (City of Compton)', url: FACT_SHEET },
    { label: 'City of Compton Building and Safety Department (phone and hours)', url: BUILDING },
    { label: 'City of Compton Community Development Department (Planning counter hours)', url: PLANNING },
    { label: "California HCD review of Compton's ADU ordinance, April 9, 2025", url: STATE_REVIEW },
  ],
};
