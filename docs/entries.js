/* ============================================================
   EVERYTHING ON THE SITE IS LISTED HERE.
   To add work, copy an entry, change the words, save, refresh.

   An entry can have:
     title   the name of the piece (leave out for just a link)
     meta    a short line under it, such as a year
     text    one or two sentences
     more    a longer description, folded behind "Read more"
     image   a small picture;  full: the large version it opens
     link    where it goes;    linkText: the words on the link

   A building can have:
     lot     [column, row], where it stands (see README.md)
     style   what it looks like: tower, campus, studio or lot
             (the landmarks have styles of their own)
     color   its paint
     blank   true = white block for future work. Delete the line
             (or set it to false) and the building is painted.
   ============================================================ */

const SITE = {
  name: "Connor Wolosewicz",
  tagline: "Urban planning student at UIC",
  sign: "My Portfolio", // under your name on the green sign, which opens Contact
  nav: ["about", "projects", "papers", "personal", "contact"],
};

const BUILDINGS = [
  {
    id: "about", name: "About me!", color: "#4f9f94",
    lot: [1, 1], style: "townhall", seeAlso: ["work"],
    entries: [
      {
        title: "Hi, I’m Connor.",
        image: "photos/connor.jpg", portrait: true, alt: "Connor in graduation robes near the Washington Monument",
        text: "I’m an aspiring urban planner in the Chicago area hoping to make cities more sustainable. I recently graduated summa cum laude from George Washington University with a BS in Environmental and Sustainability Science and a second major in Political Science with a focus in Public Policy. Starting in January 2027, I will be pursuing a Master’s in Urban Planning and Policy from the University of Illinois Chicago.",
        more: "At GW, I gained a comprehensive understanding of socio-ecological systems and the policy levers available to govern them. I’ve applied this in my research on DC’s regulations on green infrastructure, including the progressive Green Area Ratio, and the interaction between roadside stormwater gardens and rodent infestation. While studying abroad in Sydney, I used GIS and Microsoft Suite to improve the legibility of planning codes with an AI tool.\n\nUltimately, I aim to bring these skills and a cosmopolitan understanding of urban ecology to work as an environmental municipal planner or consultant. I am also keen on exploring the world of urban development and real estate.",
      },
      { link: "cv.html", linkText: "Read my CV here" },
      { link: "#list", linkText: "Prefer the website as a list?" },
    ],
  },
  {
    id: "projects", name: "Projects", color: "#5fae5c",
    lot: [0, 1], style: "garden", seeAlso: ["gis"],
    entries: [
      {
        title: "The Green Area Ratio: Nature-Based Solutions Regulation in Washington DC",
        meta: "Sustainability, August 2026. Co-author.",
        text: "After more than a decade, DC’s performance-based zoning tool has produced approximately 184 hectares of green infrastructure on privately owned land. We carried out the only systematic assessment of this type of regulation that we know of.",
        more: "During my final semester as an undergraduate, I worked with Dr. Melissa Keeley, Andrea Krug of the DOEE, and my peers Nils Berglund and Ali Sorrels to examine the performance of the Green Area Ratio. Using statistical and spatial analysis, we looked at which landscape elements were used most often and where. The GAR proved to be a flexible and versatile tool for urban greening, and our data is a case study for other jurisdictions considering a similar approach.",
        link: "https://doi.org/10.3390/su18168179", linkText: "Read the open-access article",
      },
    ],
  },
  {
    id: "gis", name: "GIS maps", color: "#5fae5c", group: "projects",
    lot: [1, 0], style: "maptower", seeAlso: ["projects"],
    entries: [
      {
        title: "A Walking Tour of the National Mall",
        meta: "ArcGIS Pro, March 2023",
        image: "maps/walking-tour-national-mall-small.jpg", full: "maps/walking-tour-national-mall.jpg",
        alt: "Map of a walking route past ten museums and memorials on the National Mall",
      },
      {
        title: "Sustainable Forestry Regions in Ethiopia",
        meta: "ArcGIS Pro, April 2023",
        image: "maps/sustainable-forestry-ethiopia-small.jpg", full: "maps/sustainable-forestry-ethiopia.jpg",
        alt: "Map of sustainable forestry regions, major markets and Ethiopian wolf habitat in southwest Ethiopia",
      },
      {
        title: "Risk Analysis of Northern European Accident",
        meta: "ArcGIS Pro, April 2023",
        image: "maps/northern-europe-accident-risk-small.jpg", full: "maps/northern-europe-accident-risk.jpg",
        alt: "Map of schools, hospitals, airports and government seats within 400 kilometers of an accident",
      },
    ],
  },
  {
    id: "papers", name: "Papers", color: "#3d78b8",
    lot: [1, 2], style: "library",
    entries: [
      {
        title: "How Green Space and Violence are Mediated by Networks: A Case Study in Chicago",
        meta: "2026",
        text: "A comparative social network analysis of three Chicago community areas that investigated the correlation between park quality and violence rates.",
        more: "Using previous literature and city data on park programming, green space, and violence, I argue that the conventional explanations on urban violence (income, policing, disinvestment) are incomplete. Rather, parks that nurture dense and various cross-generational events draw residents into repeated, low-stakes encounters with people outside their immediate social cluster. These encounters generate the weak, bridging ties that sustain collective efficacy and informal social control, complicating the narrative that simple access to green space is a silver bullet for troubled communities.",
        link: "papers/green-space-violence-networks-chicago.pdf", linkText: "Read the paper (PDF)",
      },
      {
        title: "A Site Visit and Urban Analysis of King Street, Alexandria, VA",
        meta: "2024",
        text: "Between zoning ordinances, demographic data, and direct observation, I examined how Jane Jacobs’s principles of safe, mixed-use urbanism interact with Neil Smith’s frontier imagery on this commercial strip.",
        more: "I argue that King Street’s pedestrian vitality is successful, but that this success is increasingly mediated by corporate occupancy of colonial-era buildings and the city’s commodification of its own heritage. The public space works, but who counts as the public has been narrowed.",
        link: "papers/king-street-alexandria-site-visit.pdf", linkText: "Read the paper (PDF)",
      },
      {
        title: "How Law Can Promote a More Sustainable Fashion Industry Through Incorporating the Interests of Governments, Businesses, and Consumers",
        meta: "2022. Featured in GW’s Spring 2023 University Writing and Research Conference.",
        text: "A legal analysis of how fast fashion’s environmental and humanitarian harms might be regulated by the often-competing interests of governments, businesses, and consumers.",
        more: "Drawing on contemporary garment legislation, corporate social responsibility frameworks, and antitrust policy, I argue that voluntary commitments and consumer awareness alone cannot offset the scale of the industry’s pollution. Law must act as a moderating force, as seen with EU greenwashing rules, to translate stated sustainability values into enforceable industry practice.",
        link: "papers/law-sustainable-fashion.pdf", linkText: "Read the paper (PDF)",
      },
    ],
  },
  {
    id: "work", name: "Work experience", color: "#4f9f94", group: "about",
    lot: [2, 1], style: "office", seeAlso: ["about"],
    entries: [
      {
        title: "Server / Bartender, Chicago Highlands",
        meta: "Westchester, IL. Summer 2026 to present.",
        text: "Personalized food and beverage service in an upscale private club, and private events of 30+ people.",
      },
      {
        title: "Dock Manager, Freedom Boat Club",
        meta: "Chicago, IL. Summer 2022 to summer 2026.",
        text: "I began as Dock Master, supervising 5 team members, and was promoted to Dock Manager, training and managing a staff of 11.",
        more: "I managed daily logistics for 20+ reservations a day, oversaw cash handling and budget tracking, developed onboarding materials and process documentation, and achieved the top corporate inspection score among Chicago-area locations. I also responded to on-water emergencies, including piloting out to tow stranded passengers.",
      },
      {
        title: "Server / Bartender, Él Bebe",
        meta: "Washington, DC. Fall 2025 to spring 2026.",
        text: "Service in a fast-paced environment, with expertise on 50+ tequila varieties and at times 35+ guests.",
      },
      {
        title: "Front of House Team Member, Tap99",
        meta: "Washington, DC. Fall 2024 to summer 2025.",
        text: "I introduced guests to a novel self-serve concept, supported event setup, and hosted weekly trivia for 30+ guests.",
      },
      {
        title: "Intern, PropCode",
        meta: "Sydney, Australia. Spring 2025.",
        text: "I worked closely with the CEO and co-founder of an urban planning AI startup to collect, review and organize zoning, land use and planning regulations across multiple jurisdictions.",
        more: "I translated complex regulatory content into structured spreadsheets and clear written summaries, and used QGIS to produce property-based spatial datasets integrating jurisdictional planning data with site-level analysis.",
      },
      {
        title: "Research, education and more",
        link: "cv.html", linkText: "Read the full CV",
      },
    ],
  },

  /* ---------- Personal ---------- */
  {
    id: "travel", name: "Travel", color: "#e9b949", group: "personal",
    lot: [2, 4], style: "airport",
    intro: "Photography from places I have been. More is on the way.",
    entries: [
      {
        title: "Sydney Opera House", meta: "Sydney, Australia",
        image: "photos/sydney-opera-house-small.jpg", full: "photos/sydney-opera-house.jpg", alt: "Sydney Opera House",
      },
      {
        title: "Sunrise at Bondi Beach", meta: "Sydney, Australia",
        image: "photos/bondi-sunrise-small.jpg", full: "photos/bondi-sunrise.jpg", alt: "Cloudy sunrise at Bondi Beach",
      },
    ],
  },
  {
    id: "baking", name: "Baking", color: "#e9b949", group: "personal",
    lot: [2, 3], style: "bakery",
    intro: "Pictures of what I like to bake are coming soon.",
    entries: [],
  },
  {
    id: "dance", name: "Dance", color: "#e9b949", group: "personal",
    lot: [2, 0], style: "theater",
    intro: "Photos and stories are coming soon.",
    entries: [],
  },
  /* ---------- Blank buildings for future work ---------- */
  {
    id: "uic", name: "UIC", color: "#c8553d",
    lot: [2, 2], style: "studio", blank: true,
    intro: "Coursework from my Master of Urban Planning and Policy at UIC will go here. The program begins in January 2027.",
    entries: [],
  },
  {
    id: "lot-a", name: "Open lot", color: "#d08c4a", spare: true,
    lot: [0, 0], style: "tower", blank: true, entries: [],
  },
  {
    id: "lot-b", name: "Open lot", color: "#4a90a4", spare: true,
    lot: [1, 3], style: "campus", blank: true, entries: [],
  },
  {
    id: "lot-c", name: "Open lot", color: "#7d6bb0", spare: true,
    lot: [0, 3], style: "lot", blank: true, entries: [],
  },
];

/* Panels in the menu that do not have a building of their own.
   "near" is the building the city moves to when they open. */
const EXTRA_PANELS = [
  { id: "personal", name: "Personal", color: "#e9b949", near: "travel", listGroup: "personal" },
  {
    id: "contact", name: "Contact", color: "#1d2b3a", near: "about",
    intro: "For any inquiries, please reach out by email or LinkedIn.",
    entries: [
      { title: "Email", link: "mailto:connorwolosewicz@gmail.com", linkText: "connorwolosewicz@gmail.com" },
      { title: "LinkedIn", link: "https://linkedin.com/in/connor-wolosewicz", linkText: "linkedin.com/in/connor-wolosewicz" },
      { link: "#list", linkText: "Prefer the website as a list?" },
    ],
  },
];
