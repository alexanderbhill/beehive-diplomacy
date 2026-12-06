// Beehive Diplomacy — content data
// Every story is drafted from the Beehive Diplomacy blog plan. Status "Outline" means the
// article itself is still to be written; the text here is the pitch, not the finished piece.

window.BD = {};

BD.pillars = {
  gov:  { name: "Governance & Policy", short: "Governance", color: "#6CB4EE" },
  soft: { name: "Soft Power: Church, Culture, Missionaries", short: "Soft Power", color: "#E8849E" },
  hard: { name: "Hard Power: Military, Intelligence, Defense", short: "Hard Power", color: "#E0704F" },
  econ: { name: "Economic Diplomacy", short: "Economic", color: "#F2B33D" }
};

// Places on the Utah map. lon/lat are approximate.
BD.sites = [
  { id: "capitol", name: "Utah State Capitol", place: "Salt Lake City", lon: -111.888, lat: 40.777 },
  { id: "temple-square", name: "Temple Square", place: "Salt Lake City", lon: -111.894, lat: 40.770 },
  { id: "welfare-square", name: "Welfare Square", place: "Salt Lake City", lon: -111.917, lat: 40.752 },
  { id: "downtown", name: "Downtown financial district", place: "Salt Lake City", lon: -111.891, lat: 40.762 },
  { id: "uofu", name: "University of Utah", place: "Salt Lake City", lon: -111.842, lat: 40.765 },
  { id: "fort-douglas", name: "Fort Douglas", place: "Salt Lake City", lon: -111.830, lat: 40.770 },
  { id: "inland-port", name: "Utah Inland Port", place: "Northwest Quadrant, SLC", lon: -112.03, lat: 40.76 },
  { id: "west-valley", name: "Pacific Islander community", place: "West Valley & Rose Park", lon: -111.99, lat: 40.70 },
  { id: "granite-vault", name: "Granite Mountain Records Vault", place: "Little Cottonwood Canyon", lon: -111.763, lat: 40.573 },
  { id: "hill-afb", name: "Hill Air Force Base", place: "Layton", lon: -111.973, lat: 41.124 },
  { id: "dugway", name: "Dugway Proving Ground", place: "Tooele County", lon: -112.93, lat: 40.20 },
  { id: "bluffdale", name: "NSA Utah Data Center", place: "Bluffdale", lon: -111.933, lat: 40.429 },
  { id: "draper-guard", name: "Utah National Guard HQ & 300th MI Brigade", place: "Draper / Camp Williams", lon: -111.86, lat: 40.50 },
  { id: "spor", name: "Spor Mountain beryllium mine", place: "Juab County", lon: -113.23, lat: 39.72 },
  { id: "promontory", name: "Northrop Grumman Promontory", place: "Box Elder County", lon: -112.44, lat: 41.66 },
  { id: "tooele", name: "Tooele Army Depot", place: "Tooele", lon: -112.30, lat: 40.53 },
  { id: "kennecott", name: "Bingham Canyon Mine (Kennecott)", place: "Salt Lake County", lon: -112.15, lat: 40.52 },
  { id: "white-mesa", name: "White Mesa Mill", place: "near Blanding", lon: -109.47, lat: 37.49 },
  { id: "uintas", name: "High Uintas", place: "Duchesne & Summit Counties", lon: -110.37, lat: 40.78 },
  { id: "topaz", name: "Topaz internment camp", place: "near Delta", lon: -112.77, lat: 39.42 },
  { id: "millard", name: "Alfalfa country", place: "Millard County", lon: -112.35, lat: 39.05 },
  { id: "gsl", name: "Great Salt Lake", place: "Northern Utah", lon: -112.55, lat: 41.15 },
  { id: "byu", name: "BYU & the Missionary Training Center", place: "Provo", lon: -111.649, lat: 40.252 },
  { id: "uvu", name: "Utah Valley University", place: "Orem", lon: -111.714, lat: 40.278 },
  { id: "mlm", name: "Direct-sales headquarters", place: "Utah County", lon: -111.74, lat: 40.36 },
  { id: "lehi", name: "Silicon Slopes", place: "Lehi", lon: -111.89, lat: 40.43 },
  { id: "usu", name: "Utah State University", place: "Logan", lon: -111.81, lat: 41.745 },
  { id: "park-city", name: "U.S. Ski & Snowboard Center of Excellence", place: "Park City", lon: -111.498, lat: 40.646 }
];

// Countries use ISO 3166-1 numeric codes (matching world-atlas ids).
BD.countries = {
  "504": { name: "Morocco", flag: "🇲🇦", summary: "The Utah National Guard's partner nation under the State Partnership Program, established around the time of the 2002 Games.", ties: ["State Partnership Program: 100+ joint engagements across two decades", "Disaster-response training in the Atlas Mountains"], research: "Add: Guard engagement timeline, Moroccan delegations to Utah, trade data" },
  "528": { name: "Netherlands", flag: "🇳🇱", summary: "Dutch F-35A jets and airmen have trained at Hill Air Force Base.", ties: ["Royal Netherlands Air and Space Force F-35 training at Hill AFB"], research: "Add: trade figures, other Dutch–Utah ties" },
  "578": { name: "Norway", flag: "🇳🇴", summary: "A fellow F-35 nation, and a winter-sports rival that watches Park City closely.", ties: ["F-35 pilots training on the same jet as Hill's wings", "Winter-sports science exchange with Park City"], research: "Add: specific Norwegian training rotations" },
  "392": { name: "Japan", flag: "🇯🇵", summary: "Linked to Utah through the F-35, the Shingo Prize, the White Mesa Mill, and the memory of Topaz.", ties: ["F-35 alliance training", "Shingo Institute manufacturing standards", "Nuclear material processed at White Mesa Mill", "Topaz and Japanese American memory"], research: "Add: Japan–Utah trade, sister relationships" },
  "380": { name: "Italy", flag: "🇮🇹", summary: "An F-35 partner, and the homeland of World War II prisoners held at Fort Douglas.", ties: ["F-35 alliance training", "Italian POWs held in Utah during WWII"], research: "Add: POW interview, current Italian ties" },
  "036": { name: "Australia", flag: "🇦🇺", summary: "A Five Eyes partner that trains with Hill's 388th Fighter Wing.", ties: ["Joint training with the 388th Fighter Wing (Talisman Sabre)", "Five Eyes intelligence partner"], research: "Add: trade data" },
  "826": { name: "United Kingdom", flag: "🇬🇧", summary: "A Five Eyes partner, and the site of FamilySearch's joint records project with the National Archives of Scotland.", ties: ["Five Eyes intelligence partner", "FamilySearch partnership with the National Archives of Scotland"], research: "Add: trade data" },
  "124": { name: "Canada", flag: "🇨🇦", summary: "A Five Eyes intelligence partner.", ties: ["Five Eyes intelligence partner"], research: "Add: Utah's largest export markets; Canada likely ranks high" },
  "554": { name: "New Zealand", flag: "🇳🇿", summary: "A Five Eyes partner with deep Pacific ties to Utah's Polynesian communities.", ties: ["Five Eyes intelligence partner", "Pacific diaspora connections"], research: "Add: Māori and Pacific community ties" },
  "604": { name: "Peru", flag: "🇵🇪", summary: "Where the missionary-as-diplomat argument starts: on dirt roads in the northern desert, far from Machu Picchu.", ties: ["Missionary service at the household level", "Spanish and cultural fluency brought back to Utah"], research: "Add: number of Utah missionaries serving in Peru, trade data" },
  "360": { name: "Indonesia", flag: "🇮🇩", summary: "Where Lt. Gov. Olene Walker trained women in politics, and where fish farms depend on Great Salt Lake brine shrimp.", ties: ["Olene Walker's 2002 International Republican Institute training", "Aquaculture that relies on Great Salt Lake artemia"], research: "Add: trade figures" },
  "704": { name: "Vietnam", flag: "🇻🇳", summary: "Fish farmers here ask about the Great Salt Lake's water level because their harvest depends on it.", ties: ["Aquaculture that relies on Great Salt Lake artemia"], research: "Add: brine shrimp export volumes" },
  "356": { name: "India", flag: "🇮🇳", summary: "A destination for Utah officials' diplomacy and for Utah-funded microlending.", ties: ["Visit by Utah state leaders (McCay)", "Microlending to women entrepreneurs"], research: "Add: details of the visit, trade data" },
  "410": { name: "South Korea", flag: "🇰🇷", summary: "Home of the University of Utah Asia Campus in Incheon, about 30 miles from the North Korean border.", ties: ["University of Utah Asia Campus in Incheon", "Korean is a core language of the 300th MI Brigade"], research: "Add: alumni network size, trade data" },
  "408": { name: "North Korea", flag: "🇰🇵", summary: "The militarized border that sits within sight of a Utah degree program.", ties: ["Proximity of the U of U Asia Campus"], research: "" },
  "156": { name: "China", flag: "🇨🇳", summary: "A buyer of Utah alfalfa, a practitioner of its own subnational diplomacy, and the alternative supplier if Utah's beryllium runs out.", ties: ["Alfalfa exports: are we exporting our water?", "Land purchases near sensitive sites", "Strategic audience for the Sentinel ICBM program", "Chinese students at the U of U Asia Campus"], research: "Add: alfalfa export volumes, LELC testimony details" },
  "643": { name: "Russia", flag: "🇷🇺", summary: "Reads northern Utah's missile work as a statement of American resolve; once heard the Tabernacle Choir behind the Iron Curtain.", ties: ["Strategic audience for the Sentinel ICBM program", "Russian is a hard language Utah supplies"], research: "Add: choir tour history" },
  "364": { name: "Iran", flag: "🇮🇷", summary: "Lake Urmia researchers share a problem with Great Salt Lake scientists: a dying saline lake.", ties: ["Science diplomacy on dying saline lakes", "Persian is a core language of the 300th MI Brigade"], research: "Add: named research collaborations" },
  "398": { name: "Kazakhstan", flag: "🇰🇿", summary: "On the shores of the Aral Sea, a cautionary tale for the Great Salt Lake.", ties: ["Aral Sea science diplomacy"], research: "Add: named research collaborations" },
  "860": { name: "Uzbekistan", flag: "🇺🇿", summary: "Shares the Aral Sea, and its lessons, with Kazakhstan.", ties: ["Aral Sea science diplomacy"], research: "" },
  "004": { name: "Afghanistan", flag: "🇦🇫", summary: "Utah's deserts and high mountains stood in for its terrain before deployments.", ties: ["Special Forces terrain rehearsal in Utah"], research: "Add: Camp Williams report and slides" },
  "032": { name: "Argentina", flag: "🇦🇷", summary: "Where the Tabernacle Choir's recent world tour included meetings with government leaders.", ties: ["Tabernacle Choir world tour and government meetings"], research: "Add: tour dates and officials met" },
  "222": { name: "El Salvador", flag: "🇸🇻", summary: "Where a U.S. ambassador told BYU student volunteers that they were America's real ambassadors.", ties: ["BYU student volunteers with Warner Woodworth (2003)"], research: "" },
  "320": { name: "Guatemala", flag: "🇬🇹", summary: "A deployment site for linguists from Utah's 300th Military Intelligence Brigade.", ties: ["300th MI Brigade linguist deployment"], research: "" },
  "776": { name: "Tonga", flag: "🇹🇴", summary: "Part of the Pacific bloc that links Salt Lake City to the South Pacific.", ties: ["Large Tongan diaspora in Utah", "Aid, trade and visits outside Washington channels"], research: "Add: diaspora population, official visits" },
  "882": { name: "Samoa", flag: "🇼🇸", summary: "Part of the Pacific bloc that links Salt Lake City to the South Pacific.", ties: ["Large Samoan diaspora in Utah", "Aid, trade and visits outside Washington channels"], research: "Add: diaspora population, official visits" },
  "233": { name: "Estonia", flag: "🇪🇪", summary: "Has sent radioactive material to Utah's White Mesa Mill for processing.", ties: ["Material processed at White Mesa Mill"], research: "" },
  "484": { name: "Mexico", flag: "🇲🇽", summary: "Factories here manage their lines by a standard set in Logan.", ties: ["Shingo Institute manufacturing standards", "Spanish-speaking missionary and immigrant ties"], research: "Add: trade data (likely a top export market)" },
  "040": { name: "Austria", flag: "🇦🇹", summary: "Its coaches study Park City's winter-sports science.", ties: ["Winter-sports science exchange with Park City"], research: "" },
  "756": { name: "Switzerland", flag: "🇨🇭", summary: "Its coaches study Park City's winter-sports science.", ties: ["Winter-sports science exchange with Park City"], research: "" },
  "276": { name: "Germany", flag: "🇩🇪", summary: "The fall of the Berlin Wall launched BYU's work advising new democracies on religious liberty.", ties: ["Origins of BYU's law and religion center", "Tabernacle Choir tours behind the Iron Curtain"], research: "" }
};

// Key moments for the timeline strip.
BD.timeline = [
  { year: 1894, label: "Utah Army National Guard federally recognized", story: "morocco-paradox" },
  { year: 1942, label: "Topaz opens in the Sevier Desert", story: "topaz" },
  { year: 1968, label: "Dugway sheep incident", story: "dugway" },
  { year: 2000, label: "BYU law and religion center founded", story: "iclrs" },
  { year: 2002, label: "Salt Lake Winter Olympics", story: "olympics" },
  { year: 2010, label: "The Utah Compact is signed", story: "utah-compact" },
  { year: 2014, label: "NSA Utah Data Center completed", story: "nsa" },
  { year: 2018, label: "Utah Inland Port Authority created", story: "inland-port" },
  { year: 2034, label: "Salt Lake City hosts the Winter Games again", story: "olympics" }
];

BD.stories = [
  // ---------- Pillar 1: Governance ----------
  {
    id: "state-by-state", pillar: "gov", site: "capitol", countries: [],
    title: "State by State: The Case Against Country-to-Country Diplomacy",
    dek: "The blog's thesis: America's most durable ties abroad don't run through Washington.",
    body: [
      "Federal foreign policy swings with every administration. The relationships that last are the ones between Guard units, campuses, congregations and city halls, and Utah may have more of them per person than any other state.",
      "This is the anchor essay. It uses CIDOB's research on U.S. subnational diplomacy as its backbone and lays out the argument the rest of the map illustrates."
    ],
    question: "If states keep building their own foreign relationships, who keeps them consistent with national policy?",
    sources: [
      ["CIDOB: Subnational Diplomacy in the U.S.", "https://www.cidob.org/en/publications/subnational-diplomacy-united-states-practice-still-expanding"],
      ["American Ambassadors Live: subnational diplomacy podcast", "https://www.americanambassadorslive.org/post/sub-national_diplomacy_podcast"],
      ["AFSA: conversation with Special Representative Nina Hachigian", "https://afsa.org/subnational-diplomacy-conversation-special-representative-nina-hachigian"],
      ["University of Melbourne: Subnational Diplomacy Toolkit (2025)", "https://www.unimelb.edu.au/__data/assets/pdf_file/0004/5338534/Subnational-Diplomacy-Toolkit-Full-Report-July-2025.pdf"],
      ["Harvard Journal on Legislation: Subnational Diplomacy", "https://journals.law.harvard.edu/jol/2022/05/30/subnational-diplomacy-the-key-to-strengtheningu-s-international-relations/"]
    ]
  },
  {
    id: "how-utah-wins", pillar: "gov", site: "capitol", countries: [],
    title: "America and the World: How Utah Wins",
    dek: "To foreign trade partners, there isn't one United States. There are fifty economies.",
    body: [
      "A Latin American ambassador once put it bluntly: for marketing purposes, the United States doesn't exist; fifty state economies do. Each one carries its own history, geography and people into the global economy.",
      "This piece looks at how Utah has played that hand, and why states now share responsibility with Washington for both trade and security."
    ],
    question: "What does Utah do differently from other states that compete for the same markets?",
    sources: [["eScholarship: states in the global economy", "https://escholarship.org/uc/item/2wb6b8pn"], ["Gardner Policy Institute: Conservative Utah's successful globalism", "https://gardner.utah.edu/blog/conservative-utahs-successful-globalism/"]]
  },
  {
    id: "utah-compact", pillar: "gov", site: "capitol", countries: ["484"],
    title: "The Utah Compact at 15: A Model the Nation Can't Copy",
    dek: "Police, business and religious leaders signed it in 2010. Why did it hold, and is it still holding?",
    body: [
      "The Utah Compact is still one of the most studied state immigration documents in the country. As federal enforcement swings wildly, it's worth asking what the Compact actually said and why it lasted.",
      "The diplomatic angle: a reputation for welcoming immigrants and refugees is soft power. It tells the world Americans can be reasonable even when Washington isn't. The critical angle: has that reputation survived the pressures of the 2020s? The piece draws on Sharon Eubank and Patrick Kearon."
    ],
    question: "Is the Compact a living model or a crumbling monument?",
    sources: [["The 2010 Utah Compact (original text)", "https://en.wikipedia.org/wiki/Utah_Compact"]]
  },
  {
    id: "olympics", pillar: "gov", site: "park-city", countries: ["504"],
    title: "What the 2034 Olympics Could Mean, If Utah Lets It",
    dek: "2002 remade Utah's reputation. 2034 is a second chance to treat the Games as a diplomatic instrument.",
    body: [
      "The 2002 Games arrived just as the Guard's partnership with Morocco was taking shape, and gave cover for deeper engagement. Eight years out from 2034, Utah can choose which relationships to build on purpose.",
      "The piece profiles Utah Global Diplomacy and World Trade Center Utah, which already think about the Games strategically, and the skiing diplomacy of John W. Gallivan."
    ],
    question: "What should Utah build now so 2034 leaves diplomatic infrastructure, not just venues?",
    sources: [["John W. Gallivan", "https://en.wikipedia.org/wiki/John_W._Gallivan"]]
  },
  {
    id: "statecrafters", pillar: "gov", site: "capitol", countries: ["360", "356"],
    title: "State Leaders as Statecrafters",
    dek: "A root beer mistranslation in Indonesia, and the case for state-led diplomacy missions.",
    body: [
      "In 2002, Lt. Gov. Olene Walker volunteered as a trainer for the International Republican Institute in Indonesia. Telling a room of Muslim women that she'd paid her junior-high campaign staff in root beer and pizza, she watched the translation land as plain beer. A colleague, Thomas Garrett, stepped in to fix it.",
      "From that story, the piece builds the governance case for governor-led trade missions, the lieutenant governor's international mandate, and visits like McCay's to India."
    ],
    question: "Should states fund their officials' diplomacy the way they fund trade promotion?",
    sources: [["IRI newsletter, 2002 Vol. 13 Issue 2 (p. 6)", "https://www.iri.org/wp-content/uploads/legacy/iri.org/2002%20Vol.%2013%20Issue%202.pdf"]]
  },
  {
    id: "chinese-threat", pillar: "gov", site: "capitol", countries: ["156"],
    title: "The Chinese Threat: Subnational Diplomacy in Reverse",
    dek: "China uses the same playbook, including land purchases near sensitive sites.",
    body: [
      "The piece opens with testimony from the Senate Law Enforcement Legislative Committee hearing on March 4, 2026, and examines how foreign governments work at the state level too.",
      "Planned: an interview with Rep. Candice Pierucci on Utah's response."
    ],
    question: "How does a state defend itself in a foreign policy arena it was never designed for?",
    sources: []
  },

  // ---------- Pillar 2: Soft power ----------
  {
    id: "missionaries", pillar: "soft", site: "byu", countries: ["604", "484", "410"],
    title: "The Diplomatic Corps of 18-Year-Olds",
    dek: "From a dirt road in Peru to Foggy Bottom: Utah produces ground-level cultural fluency at scale.",
    body: [
      "Tourists see Machu Picchu. Missionaries see the end of the alley, the third-floor apartment and the everyday family. Brigham Young predicted Salt Lake City would become a \"great highway of the nations\"; it turned out to be an on-ramp too.",
      "The piece follows a returned missionary into federal service and weighs the idea that one bad impression takes ten good ones to undo. It is honest that immersion isn't expertise, and asks whether missionary work is real exchange or a one-way export."
    ],
    question: "Should the federal government formalize this pipeline, and what would it risk if it did?",
    sources: [["BYU Kennedy Center: International diplomacy and the Church", "https://kennedy.byu.edu/alumni/bridges/features/international-diplomacy-and-the-church"]]
  },
  {
    id: "language-map", pillar: "soft", site: "byu", countries: ["156", "643", "364", "410", "604"],
    title: "The Language Map",
    dek: "Missionary countries laid over the State Department's critical-language list.",
    body: [
      "A visual argument: put Utah's missionary deployments on top of the Critical Language Shortage list and the CIA's hard-language priorities, and Provo looks strategically important.",
      "This one is built to be a map more than an essay. Toggle \"Language reach\" on the world map to see the countries involved."
    ],
    question: "Which hard languages does Utah supply, and which does it not?",
    sources: []
  },
  {
    id: "familysearch", pillar: "soft", site: "granite-vault", countries: ["826"],
    title: "The Diplomacy of the Dead",
    dek: "How FamilySearch negotiates with governments the State Department can't reach.",
    body: [
      "FamilySearch crews photograph records around the world, and its content team visits archives in about 20 countries a year. Every visit is a negotiation, sometimes with governments on poor terms with Washington.",
      "The archive covers more than 11.5 billion people, free to the public. That makes a Salt Lake nonprofit the keeper of what may be the world's largest collection of national identity records."
    ],
    question: "Who doesn't benefit when a Utah nonprofit holds a nation's vital records?",
    sources: [["National Archives digitization partnerships", "https://www.archives.gov/digitization/partnerships"]]
  },
  {
    id: "church-diplomacy", pillar: "soft", site: "temple-square", countries: [],
    title: "We Think We Export the Church. Utah Comes With It.",
    dek: "The Church's international offices, choir tours and missionaries as one diplomatic network.",
    body: [
      "An overview of the Church's formal international relations work, alongside the informal diplomacy of choir tours and missionary service.",
      "The core idea: when the Church goes abroad, Utah's culture, habits and people go too."
    ],
    question: "Where does religious outreach end and state influence begin?",
    sources: [["BYU RSC: International diplomacy and the Church", "https://rsc.byu.edu/lengthening-our-stride/international-diplomacy-church"]]
  },
  {
    id: "iclrs", pillar: "soft", site: "byu", countries: ["276"],
    title: "Constitutional Consultants: BYU and the World's Religious Freedom Laws",
    dek: "A Provo law center helps governments draft religious liberty statutes.",
    body: [
      "BYU's International Center for Law and Religion Studies grew out of Cole Durham's consulting in Eastern Europe after the Berlin Wall fell, and was founded in 2000. Its annual symposium draws delegates from roughly 50 countries.",
      "The piece also looks at UVU's constitutional work and the religious-liberty practice at Kirton McConkie."
    ],
    question: "Is a private religious university the right adviser to pluralistic democracies?",
    sources: [["ICLRS", "https://www.iclrs.org"]]
  },
  {
    id: "topaz", pillar: "soft", site: "topaz", countries: ["392"],
    title: "The Topaz Question",
    dek: "What Utah's history of exclusion teaches about the limits of hospitality.",
    body: [
      "About 8,000 Japanese Americans were imprisoned at Topaz during World War II. Yoshiko Uchida wrote of her family becoming a number overnight, and of arriving to find local Boy Scouts playing music under a sign reading \"Welcome to Topaz.\"",
      "That kindness didn't undo the injustice. But Utah's soft power is most believable when it owns its failures, and many of those imprisoned went on to shape Utah's economic and cultural life."
    ],
    question: "Can a place that imprisoned its neighbors credibly sell itself as welcoming?",
    sources: [["Topaz Museum", "https://topazmuseum.org"], ["Yoshiko Uchida, Desert Exile (book)", "https://en.wikipedia.org/wiki/Yoshiko_Uchida"]]
  },
  {
    id: "choir", pillar: "soft", site: "temple-square", countries: ["032", "643", "276"],
    title: "America's Choir",
    dek: "A Salt Lake choir with steadier access to heads of state than many ambassadors.",
    body: [
      "The news hook: the Tabernacle Choir's recent world tour, including meetings with government leaders in Argentina.",
      "The history: tours behind the Iron Curtain, when few American institutions could get in at all."
    ],
    question: "What does it mean when a religious choir opens doors that embassies can't?",
    sources: []
  },
  {
    id: "humanitarian", pillar: "soft", site: "welfare-square", countries: ["222"],
    title: "The Soft Power of Zion: Humanitarian Aid as Diplomacy",
    dek: "The Church's humanitarian arm, CHOICE Humanitarian and others as de facto diplomats.",
    body: [
      "Utah's volunteer and charity footprint creates a brand of American goodwill that traditional diplomats struggle to match.",
      "In 2003, after meeting Warner Woodworth's BYU volunteers in El Salvador, the U.S. ambassador told them they were America's real ambassadors."
    ],
    question: "Does goodwill from private charity accrue to the United States, or only to Utah?",
    sources: []
  },
  {
    id: "science", pillar: "soft", site: "gsl", countries: ["364", "398", "860"],
    title: "Scientific Diplomacy: The Dying Lakes Alliance",
    dek: "Great Salt Lake researchers find common cause with scientists at Lake Urmia and the Aral Sea.",
    body: [
      "Saline lakes are shrinking across the world, and the scientists studying them face the same problems. That shared problem crosses borders that politics can't.",
      "The piece explores alliances between Utah researchers and counterparts in Iran and Central Asia."
    ],
    question: "Can science keep a channel open with a government the U.S. treats as an adversary?",
    sources: []
  },
  {
    id: "dli", pillar: "soft", site: "capitol", countries: ["156", "076", "250"],
    title: "The Immersion Generation: A National Security Asset",
    dek: "Utah's public schools are raising kids fluent in Mandarin, Portuguese and French.",
    body: [
      "Utah's K-12 Dual Language Immersion program is building, in public schools, the language workforce federal agencies struggle to recruit.",
      "The piece looks at the source of the pipeline rather than the recruiters at the end of it."
    ],
    question: "Will these students choose public service, or will the skills go elsewhere?",
    sources: []
  },
  {
    id: "pacific", pillar: "soft", site: "west-valley", countries: ["776", "882", "554"],
    title: "The Pacific Powerhouse",
    dek: "Utah's Pacific Islander communities are a bridge to Tonga and Samoa.",
    body: [
      "Utah has one of the largest Pacific Islander populations in the continental U.S.",
      "The piece shows how Utah leaders use those diaspora ties for aid, trade and visits that skip Washington."
    ],
    question: "How do diaspora communities want their ties used, and by whom?",
    sources: []
  },
  {
    id: "shingo", pillar: "soft", site: "usu", countries: ["484", "392"],
    title: "The Shingo Standard: Teaching the World to Build",
    dek: "A Logan institute awards the \"Nobel Prize of Manufacturing.\"",
    body: [
      "USU's Shingo Institute sets a global benchmark for operational excellence, shaping how factories in Mexico, Japan and Europe run.",
      "Planned interview: Franz Kolb."
    ],
    question: "",
    sources: []
  },
  {
    id: "updb", pillar: "soft", site: "uofu", countries: [],
    title: "The Genetic Goldmine",
    dek: "The Utah Population Database and Utah's gift to global medicine.",
    body: [
      "Genealogy plus low migration gave Utah one of the world's most complete family medical histories.",
      "International researchers come to Utah to find markers for cancer and heart disease, so cures elsewhere often start with Utah families."
    ],
    question: "Who should control data that started as family history?",
    sources: []
  },
  {
    id: "uvu-un", pillar: "soft", site: "uvu", countries: [],
    title: "The UN of the Wasatch",
    dek: "An open-enrollment university hosts the world's sustainable development conversation.",
    body: [
      "Utah Valley University has built a partnership with the United Nations and hosts major international conferences, putting Orem students in rooms with global dignitaries."
    ],
    question: "",
    sources: []
  },
  {
    id: "park-city", pillar: "soft", site: "park-city", countries: ["040", "756", "578"],
    title: "The Gold Medal Factory",
    dek: "Why foreign coaches call Park City the Silicon Valley of Snow.",
    body: [
      "The U.S. Ski and Snowboard Center of Excellence sets the standard for winter-sports physiology, influencing training in Austria, Switzerland and Norway."
    ],
    question: "",
    sources: []
  },

  // ---------- Pillar 3: Hard power ----------
  {
    id: "dugway", pillar: "hard", site: "dugway", countries: [],
    title: "The Sentinel of the Desert: Dugway",
    dek: "800,000 acres where the U.S. and its allies test defenses against chemical and biological weapons.",
    body: [
      "Dugway tests U.S. and allied chem-bio defenses and trains multinational forces and first responders. Its labs now work with AI, autonomous vehicles and advanced sensors.",
      "The honest history is part of the story: open-air nerve agent tests, bioweapons research, and the 1968 incident that killed thousands of sheep."
    ],
    question: "Does a dark past make a facility more credible today, or less?",
    sources: [["Utah History to Go: chemical weapons", "https://historytogo.utah.gov"]]
  },
  {
    id: "nsa", pillar: "hard", site: "bluffdale", countries: ["826", "124", "036", "554"],
    title: "The Eye of Providence: The NSA's Utah Data Center",
    dek: "What a Bluffdale data center has to do with the Five Eyes.",
    body: [
      "Completed in 2014 for about $1.5 billion, the center was chosen over 38 other sites. Gov. Huntsman lobbied in person and Sen. Hatch helped close the deal.",
      "Allied intelligence flows through facilities like this one, raising questions about digital sovereignty and the trust behind Western intelligence partnerships."
    ],
    question: "Whose data is stored in Utah, and under whose laws?",
    sources: [["Utah Data Center", "https://en.wikipedia.org/wiki/Utah_Data_Center"]]
  },
  {
    id: "hill-afb", pillar: "hard", site: "hill-afb", countries: ["528", "578", "392", "380", "036"],
    title: "The Fighter Jet United Nations: Hill AFB as NATO's Classroom",
    dek: "When allied pilots fly the same jet in the same sky, they learn to think alike.",
    body: [
      "Hill's 388th and 419th Fighter Wings were the Air Force's first combat-ready F-35 units. Dutch F-35s have trained there, and the 388th has trained with Australia.",
      "As the F-35 becomes the shared platform of Western air power, Hill becomes a standardization center for allied tactics. That interoperability builds alliances in a way treaties can't."
    ],
    question: "What happens to that shared language if allies start buying different jets?",
    sources: [["388th Fighter Wing news", "https://www.388fw.acc.af.mil"]]
  },
  {
    id: "beryllium", pillar: "hard", site: "spor", countries: ["156"],
    title: "Beryllium Valley",
    dek: "A Juab County mine supplies most of the world's beryllium, and it won't last forever.",
    body: [
      "Spor Mountain produces roughly 65 to 70 percent of global beryllium, a critical mineral in missiles, satellites and fighter jets. One company, Materion, runs the only significant U.S. mine.",
      "Reserves are finite. When they run out, the alternative may be China."
    ],
    question: "What is Utah's plan for the day the mine closes?",
    sources: [["USGS beryllium statistics", "https://www.usgs.gov/centers/national-minerals-information-center/beryllium-statistics-and-information"]]
  },
  {
    id: "sentinel", pillar: "hard", site: "promontory", countries: ["643", "156"],
    title: "The Trillion-Dollar Reset",
    dek: "Northern Utah is the engineering floor for America's next nuclear deterrent.",
    body: [
      "The Sentinel ICBM, replacing the Minuteman III, centers on northern Utah: Northrop Grumman's Promontory boosters, Hill's logistics and Tooele's ammunition backbone.",
      "Decisions made along the Wasatch Front are read in Moscow and Beijing as signals of American resolve."
    ],
    question: "Do Utahns know what's being built in their backyard?",
    sources: []
  },
  {
    id: "tooele", pillar: "hard", site: "tooele", countries: [],
    title: "Tooele Army Depot: The Conventional Backbone",
    dek: "The ammunition link in northern Utah's defense corridor.",
    body: ["Covered within the Sentinel piece: Tooele as the conventional ammunition backbone of the northern Utah corridor."],
    question: "", sources: [], related: "sentinel"
  },
  {
    id: "linguists", pillar: "hard", site: "draper-guard", countries: ["364", "410", "320"],
    title: "The Tower of Babel in Draper",
    dek: "Why is the nation's only linguist brigade in Utah?",
    body: [
      "The 300th Military Intelligence Brigade has about 1,400 soldiers, roughly 90 percent of them trained linguists, with a focus on Arabic, Persian and Korean. Its soldiers speak more than 50 languages.",
      "The answer to why it's in Utah runs straight through the missionary network. As one soldier deployed to Guatemala put it, linguists tie two countries together."
    ],
    question: "",
    sources: [["INSCOM: 300th MI Brigade", "https://www.inscom.army.mil"]]
  },
  {
    id: "morocco-paradox", pillar: "hard", site: "draper-guard", countries: ["504"],
    title: "The Morocco Paradox",
    dek: "One of America's most religiously uniform states built its most durable military bond with a Muslim nation.",
    body: [
      "The Utah Guard's State Partnership Program with Morocco has logged more than 100 joint engagements over 20 years. The piece opens with a Guard sergeant doing disaster-response training in the Atlas Mountains.",
      "A culture of respectful engagement with other faiths turns out to be a strategic asset."
    ],
    question: "What happens to the partnership if federal budgets cut the program?",
    sources: [["eScholarship: states in the global economy", "https://escholarship.org/uc/item/2wb6b8pn"]]
  },
  {
    id: "sdl", pillar: "hard", site: "usu", countries: [],
    title: "Eyes in Orbit: The Space Dynamics Lab",
    dek: "USU builds the sensors that watch for missiles.",
    body: ["USU's Space Dynamics Laboratory specializes in sensors and small satellites for intelligence, thermal imaging and missile tracking, making Logan part of the story of militarized space."],
    question: "", sources: []
  },
  {
    id: "copper", pillar: "hard", site: "kennecott", countries: [],
    title: "The Copper Key",
    dek: "Bingham Canyon as a geopolitical asset in the green transition.",
    body: ["As electric vehicles and renewables drive copper demand, Rio Tinto Kennecott reduces U.S. reliance on foreign copper and secures a green-energy supply chain."],
    question: "", sources: []
  },
  {
    id: "white-mesa", pillar: "hard", site: "white-mesa", countries: ["233", "392"],
    title: "The Nuclear Dustbin: White Mesa",
    dek: "The only operating conventional uranium mill in the U.S. processes material from around the world.",
    body: ["Material from places like Estonia and Japan ends up near Blanding, making rural Utah a node in the global nuclear fuel cycle and the waste debate."],
    question: "Who decides what rural Utah accepts on the world's behalf?", sources: []
  },
  {
    id: "afghan", pillar: "hard", site: "uintas", countries: ["004"],
    title: "The Afghan Simulacrum",
    dek: "Utah's deserts and high Uintas as a rehearsal space for war.",
    body: ["Before deploying to the Hindu Kush, Special Forces trained in Utah's western deserts and the High Uintas, a topographic double for Central Asia. Planned source: a Camp Williams report and slides."],
    question: "", sources: []
  },
  {
    id: "fort-douglas", pillar: "hard", site: "fort-douglas", countries: ["380"],
    title: "Fort Douglas and Its Prisoners of War",
    dek: "Italian and other POWs held in Salt Lake City during World War II.",
    body: ["Planned: interviews with Fort Douglas historians and with an Italian descendant about the POWs held here."],
    question: "", sources: []
  },

  // ---------- Pillar 4: Economic ----------
  {
    id: "brine-shrimp", pillar: "econ", site: "gsl", countries: ["704", "360"],
    title: "The Brine Shrimp Barometer",
    dek: "Fish farmers in Vietnam watch the Great Salt Lake's water level.",
    body: [
      "The Great Salt Lake produces up to 45 percent of the world's artemia. About 170 Utah jobs support an estimated 10 million metric tons of seafood, mostly on family fish farms in Asia, Latin America and Africa.",
      "So when Utah legislators vote on water, they are also voting on protein supplies in villages they'll never see."
    ],
    question: "Should Utah's water policy account for food security abroad?",
    sources: [["UN FAO aquaculture", "https://www.fao.org/aquaculture"]]
  },
  {
    id: "goldman", pillar: "econ", site: "downtown", countries: [],
    title: "Wall Street of the West",
    dek: "How the industrial loan charter put Goldman Sachs's second-largest Americas office in Salt Lake.",
    body: [
      "Utah's Industrial Loan Company charter lets commercial firms own banks, which almost no other state allows. Goldman Sachs, American Express, BMW and Target all bank in Utah.",
      "A regulatory quirk turned a landlocked state into a node in global capital flows, and a backstage venue for foreign investment."
    ],
    question: "",
    sources: [["FDIC: Industrial loan companies", "https://www.fdic.gov"]]
  },
  {
    id: "inland-port", pillar: "econ", site: "inland-port", countries: ["156", "410", "392"],
    title: "The Inland Empire",
    dek: "Can Salt Lake City become America's interior port?",
    body: [
      "Created in 2018, the Utah Inland Port Authority wants Salt Lake to clear goods moving between Pacific ports and the interior, giving Utah its own leverage with Asian partners.",
      "The opposition is substantive: west-side air quality, wetlands and displacement fears."
    ],
    question: "Can the port win its diplomatic upside without paying for it on the west side?",
    sources: []
  },
  {
    id: "alfalfa", pillar: "econ", site: "millard", countries: ["156"],
    title: "Exporting Our Water",
    dek: "Alfalfa is on the Governor's mansion, and on ships bound for China.",
    body: ["Alfalfa is a state symbol. Shipping it abroad means shipping the water that grew it. Are we exporting the Great Salt Lake one bale at a time?"],
    question: "", sources: []
  },
  {
    id: "asia-campus", pillar: "econ", site: "uofu", countries: ["410", "156", "408"],
    title: "Seoul Mates",
    dek: "A Utah campus about 30 miles from the North Korean border.",
    body: [
      "The University of Utah Asia Campus in Incheon teaches a Utah curriculum to South Korean, Chinese and other Asian students within sight of one of the world's most militarized borders.",
      "Those alumni carry U of U degrees into East Asian business and government."
    ],
    question: "Does the U of U have a deliberate strategy to cultivate that network?",
    sources: []
  },
  {
    id: "sister-cities", pillar: "econ", site: "downtown", countries: [],
    title: "The Sister City Economy",
    dek: "How World Trade Center Utah quietly outpaced the State Department.",
    body: [
      "While federal trade talks stall, World Trade Center Utah builds direct pipelines through sister cities, trade missions and business councils.",
      "The honest accounting: some sister cities are ceremonial, others are real economic engines. The piece should tell the difference."
    ],
    question: "What is Utah's return on a sister city?",
    sources: [["Gardner Policy Institute", "https://gardner.utah.edu/blog/conservative-utahs-successful-globalism/"]]
  },
  {
    id: "cyber", pillar: "econ", site: "lehi", countries: [],
    title: "Silicon Slopes, Global Stakes",
    dek: "The cybersecurity side of Utah's tech boom.",
    body: ["Utah's private cybersecurity firms and defense contracts are turning Silicon Slopes into a backend for global cyber-defense, including NATO and banking systems."],
    question: "", sources: []
  },
  {
    id: "microlending", pillar: "econ", site: "downtown", countries: ["356"],
    title: "Microlending to the World",
    dek: "Salt Lake capital funding women entrepreneurs in India and Africa.",
    body: ["Where Utah banking meets Utah humanitarianism: microlending nonprofits and impact investors building a \"Utah model\" of poverty alleviation. Includes Warner Woodworth's role in early microloans."],
    question: "", sources: []
  },
  {
    id: "mlm", pillar: "econ", site: "mlm", countries: ["360", "484"],
    title: "The Direct Sales Diaspora",
    dek: "Utah exports a business model, not just products.",
    body: ["Companies like Nu Skin and doTERRA are reshaping labor markets in Southeast Asia and Latin America by exporting a particular version of American entrepreneurship."],
    question: "Is it opportunity or extraction?", sources: []
  }
];

// Fill in countries referenced in stories but not yet described.
BD.countries["076"] = BD.countries["076"] || { name: "Brazil", flag: "🇧🇷", summary: "Portuguese is one of the languages taught in Utah's immersion schools.", ties: ["Portuguese dual language immersion"], research: "Add: missionary and trade ties" };
BD.countries["250"] = BD.countries["250"] || { name: "France", flag: "🇫🇷", summary: "French is one of the languages taught in Utah's immersion schools.", ties: ["French dual language immersion"], research: "" };
