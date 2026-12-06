// Beehive Diplomacy: content
// Every article is researched and sourced. Figures are as reported by the linked sources.

window.BD = {};

BD.pillars = {
  gov:    { name: "Governance & Policy", short: "Governance", color: "#5FA8E8" },
  soft:   { name: "Soft Power: Church, Culture, Campus", short: "Soft Power", color: "#E8849E" },
  hard:   { name: "Hard Power: Military, Intelligence, Defense", short: "Hard Power", color: "#E0704F" },
  econ:   { name: "Economic Diplomacy", short: "Economic", color: "#E9A92E" },
  people: { name: "People", short: "People", color: "#3FB8AF" }
};

// Places on the Utah map (approximate lon/lat).
BD.sites = [
  { id: "capitol", name: "Utah State Capitol", place: "Salt Lake City", lon: -111.888, lat: 40.777 },
  { id: "temple-square", name: "Temple Square", place: "Salt Lake City", lon: -111.894, lat: 40.770 },
  { id: "welfare-square", name: "Welfare Square", place: "Salt Lake City", lon: -111.917, lat: 40.752 },
  { id: "downtown", name: "Downtown financial district", place: "Salt Lake City", lon: -111.891, lat: 40.762 },
  { id: "uofu", name: "University of Utah", place: "Salt Lake City", lon: -111.842, lat: 40.765 },
  { id: "fort-douglas", name: "Fort Douglas", place: "Salt Lake City", lon: -111.830, lat: 40.770 },
  { id: "inland-port", name: "Utah Inland Port", place: "Northwest Quadrant, SLC", lon: -112.03, lat: 40.76 },
  { id: "west-valley", name: "Pacific Islander community", place: "West Valley & Salt Lake County", lon: -111.99, lat: 40.70 },
  { id: "granite-vault", name: "Granite Mountain Records Vault", place: "Little Cottonwood Canyon", lon: -111.763, lat: 40.573 },
  { id: "hill-afb", name: "Hill Air Force Base", place: "Layton", lon: -111.973, lat: 41.124 },
  { id: "dugway", name: "Dugway Proving Ground", place: "Tooele County", lon: -112.93, lat: 40.20 },
  { id: "bluffdale", name: "NSA Utah Data Center", place: "Bluffdale", lon: -111.933, lat: 40.429 },
  { id: "camp-williams", name: "Camp Williams", place: "Bluffdale / Riverton", lon: -111.96, lat: 40.44 },
  { id: "draper-guard", name: "Utah National Guard HQ & 300th MI Brigade", place: "Draper", lon: -111.86, lat: 40.50 },
  { id: "spor", name: "Spor Mountain beryllium mine", place: "Juab County", lon: -113.23, lat: 39.72 },
  { id: "promontory", name: "Promontory", place: "Box Elder County", lon: -112.44, lat: 41.66 },
  { id: "tooele", name: "Tooele Army Depot", place: "Tooele County", lon: -112.30, lat: 40.53 },
  { id: "kennecott", name: "Bingham Canyon Mine (Kennecott)", place: "Salt Lake County", lon: -112.15, lat: 40.52 },
  { id: "white-mesa", name: "White Mesa Mill", place: "near Blanding", lon: -109.47, lat: 37.49 },
  { id: "topaz", name: "Topaz", place: "near Delta", lon: -112.77, lat: 39.42 },
  { id: "millard", name: "Alfalfa country", place: "Millard County & beyond", lon: -112.35, lat: 39.05 },
  { id: "gsl", name: "Great Salt Lake", place: "Northern Utah", lon: -112.55, lat: 41.15 },
  { id: "byu", name: "BYU & the Missionary Training Center", place: "Provo", lon: -111.649, lat: 40.252 },
  { id: "uvu", name: "Utah Valley University", place: "Orem", lon: -111.714, lat: 40.278 },
  { id: "mlm", name: "Direct-sales headquarters", place: "Provo", lon: -111.658, lat: 40.234 },
  { id: "lehi", name: "Silicon Slopes", place: "Lehi", lon: -111.89, lat: 40.43 },
  { id: "usu", name: "Utah State University", place: "Logan", lon: -111.81, lat: 41.745 },
  { id: "park-city", name: "Park City & Utah Olympic Park", place: "Summit County", lon: -111.498, lat: 40.646 }
];

// Countries keyed by ISO 3166-1 numeric code (matches world-atlas ids).
const T24 = ["Kem C. Gardner Policy Institute: Utah exports in 2024", "https://gardner.utah.edu/news/utah-exported-18-2-billion-of-goods-in-2024-supporting-over-70000-jobs"];
BD.countries = {
  "826": { name: "United Kingdom", flag: "🇬🇧", summary: "Utah's largest export market on paper, mostly because of refined gold, and a Five Eyes partner.", ties: ["$7.9 billion in Utah exports in 2024, about $7.6 billion of it unwrought gold", "Five Eyes intelligence partner", "David M. Kennedy served his mission in Liverpool"], sources: [T24] },
  "124": { name: "Canada", flag: "🇨🇦", summary: "Utah's second-largest goods market, and the destination of Gov. Cox's April 2025 trade mission.", ties: ["$1.5 billion in Utah exports in 2024", "Gov. Cox's trade mission to Montréal and Toronto, April 2025, the first by a U.S. governor after new tariffs", "Five Eyes intelligence partner"], sources: [T24, ["Deseret News: Cox meets Ontario premier", "https://www.deseret.com/politics/2025/04/11/utah-governor-spencer-cox-meets-with-ontario-premier-doug-ford-about-donald-trump-tariffs"]] },
  "156": { name: "China", flag: "🇨🇳", summary: "A top-three export market, the main buyer of Utah hay, and the focus of Utah's foreign land-ownership laws.", ties: ["$1.1 billion in Utah exports in 2024", "About two-thirds of Utah's 2020 hay exports went to China", "Utah laws restrict land purchases by entities tied to China's government", "More than 12,000 Chinese workers helped build the railroad that met at Promontory"], sources: [T24] },
  "484": { name: "Mexico", flag: "🇲🇽", summary: "Utah's third-largest trade partner overall, with deep family, faith and language ties.", ties: ["$1.1 billion in Utah exports in 2024", "Joint Utah-Mexico Partnership (JUMP) with the Mexican Consulate and WTC Utah", "First Mexican winner of USU's Shingo Prize (1997)"], sources: [T24, ["Utah GOEO: International Trade & Diplomacy", "https://business.utah.gov/?p=817"]] },
  "392": { name: "Japan", flag: "🇯🇵", summary: "Utah's oldest sister-city partner and a steady export market.", ties: ["$0.7 billion in Utah exports in 2024", "Salt Lake City's first sister city: Matsumoto, for more than 65 years", "Gov. Cox's 2024 trade mission to Tokyo and Seoul", "Topaz and the memory of Japanese American incarceration"], sources: [T24, ["Consulate General of Japan in Denver: Utah", "https://www.denver.us.emb-japan.go.jp/itpr_en/bilateralUT.html"]] },
  "410": { name: "South Korea", flag: "🇰🇷", summary: "Home of the University of Utah's only overseas campus.", ties: ["University of Utah Asia Campus in Incheon, opened 2014", "Gov. Cox's 2024 trade mission to Seoul and Tokyo generated $76.7 million in potential deals", "Korean is a core language of the 300th MI Brigade"], sources: [["Utah GOEO: 2024 Korea/Japan mission results", "https://business.utah.gov/news/utah-trade-delegation-travels-to-montreal-and-toronto-to-strengthen-economic-ties"]] },
  "504": { name: "Morocco", flag: "🇲🇦", summary: "The Utah National Guard's State Partnership Program partner since 2003.", ties: ["State Partnership Program since 2003", "Utah Guard medics provide care during the African Lion exercise", "Partnership has grown to include civilian and academic leaders"], sources: [["National Guard: Utah joins African Lion", "https://www.nationalguard.mil/News/Article-View/Article/3073046/utah-national-guard-joins-african-lion-exercise-in-morocco/"]] },
  "528": { name: "Netherlands", flag: "🇳🇱", summary: "Its largest-ever F-35 deployment came to Hill Air Force Base in 2026.", ties: ["Exercise Lightning Forge at Hill AFB, March 2026", "Dutch members grew relief potatoes after WWII under Ezra Taft Benson's direction"], sources: [["388th FW: Dutch F-35s train at Hill", "https://www.aflcmc.af.mil/NEWS/Article/4439437/dutch-f-35s-visit-hill-afb-to-integrate-and-train-with-388th-fw/"]] },
  "036": { name: "Australia", flag: "🇦🇺", summary: "A Five Eyes partner and the second stop of Utah's 2025 Pacific trade mission.", ties: ["Gov. Cox's October 2025 trade mission to Sydney", "Five Eyes intelligence partner", "Tabernacle Choir served as official cultural ambassador for Australia's 1988 bicentenary"], sources: [["Deseret News: Cox on the Australia mission", "https://www.deseret.com/utah/2025/10/24/cox-deseret-news-interview-on-australia-trade-mission"]] },
  "554": { name: "New Zealand", flag: "🇳🇿", summary: "A Five Eyes partner with deep Pacific ties to Utah.", ties: ["Gov. Cox met Prime Minister Christopher Luxon during the October 2025 trade mission", "Five Eyes intelligence partner", "Shared Polynesian communities"], sources: [["Deseret News: Utah trade mission to NZ and Australia", "https://www.deseret.com/opinion/2025/10/21/utah-trade-mission-new-zealand-australia"]] },
  "372": { name: "Ireland", flag: "🇮🇪", summary: "The destination of Utah's October 2026 trade mission.", ties: ["Gov. Cox met Taoiseach Micheál Martin in Dublin, October 2026", "A top-five Utah export market in 2025"], sources: [["Deseret News: Cox meets Irish prime minister", "https://www.deseret.com/politics/2026/10/23/utah-governor-meets-with-prime-minister-of-ireland/"], ["USTR: Utah trade data", "https://ustr.gov/countries-regions/united-states-trade-data/utah"]] },
  "604": { name: "Peru", flag: "🇵🇪", summary: "A sister city, a choir tour stop, and a classic missionary field.", ties: ["Salt Lake City's sister city: Trujillo", "Tabernacle Choir concerts in Lima, February 2025", "A long-standing mission field for young Utahns"], sources: [["Salt Lake City Sister Cities", "https://www.slc.gov/ed/sister-cities-program"]] },
  "032": { name: "Argentina", flag: "🇦🇷", summary: "Where the Tabernacle Choir marked 100 years of the Church in South America.", ties: ["Choir concerts in Buenos Aires, August 2025", "Church leaders met President Javier Milei at the Casa Rosada"], sources: [["Church Newsroom: meeting with President Milei", "https://newsroom.churchofjesuschrist.org/article/see-what-elder-cook-talked-about-with-the-president-of-argentina"]] },
  "643": { name: "Russia", flag: "🇷🇺", summary: "The Choir's 1991 Bolshoi concert coincided with official recognition of the Church; Jon Huntsman Jr. later served as ambassador.", ties: ["1991 Tabernacle Choir concerts in Moscow and Leningrad", "Jon Huntsman Jr., U.S. ambassador, 2017–2019", "Salt Lake City's sister city: Izhevsk (currently inactive)", "Strategic audience for the Sentinel ICBM"], sources: [["Ensign: 1991 tour milestones", "https://www.lds.org/ensign/1991/10/an-encore-of-the-spirit/tour-milestones?lang=eng"]] },
  "276": { name: "Germany", flag: "🇩🇪", summary: "From postwar relief to a temple behind the Iron Curtain.", ties: ["Ezra Taft Benson's 1946 relief mission", "Freiberg Temple in East Germany (1985)", "Missionaries admitted to East Germany after Monson's 1988 meeting with Honecker", "Gov. Cox trade mission to Switzerland and Germany"], sources: [["Dialogue: the 1988 Monson–Honecker meeting", "https://www.dialoguejournal.com/?p=10254"]] },
  "616": { name: "Poland", flag: "🇵🇱", summary: "Reached by Benson's relief convoys in 1946 and later opened to the Church with David M. Kennedy's help.", ties: ["Ezra Taft Benson visited Polish members in 1946", "Church recognized in Poland with help from David M. Kennedy"], sources: [["Saints, Vol. 3: Brothers and Sisters", "https://www.churchofjesuschrist.org/study/history/saints-v3/part-4/32-brothers-and-sisters?lang=eng"]] },
  "620": { name: "Portugal", flag: "🇵🇹", summary: "David M. Kennedy secured legal recognition for the Church here in 1974.", ties: ["Recognition by decree of Portugal's new government, 1974", "First mission opened December 1974"], sources: [["BYU RSC: the Kimball administration", "https://rsc.byu.edu/firm-foundation/events-changes-during-administration-spencer-w-kimball"]] },
  "051": { name: "Armenia", flag: "🇦🇲", summary: "Jon Huntsman Sr. rebuilt here for 25 years after the 1988 earthquake.", ties: ["Huntsman concrete plant in Yerevan (1991)", "About $50 million in Huntsman aid over 25 years", "USU scholarships for Armenian students"], sources: [["Philanthropy Roundtable: Armenia after the earthquake", "https://www.philanthropyroundtable.org/almanac/a-cool-billion-after-armenia-s-earthquake/"]] },
  "158": { name: "Taiwan", flag: "🇹🇼", summary: "Where a young Jon Huntsman Jr. learned Mandarin as a missionary.", ties: ["Salt Lake City's sister city: Keelung", "Huntsman Jr.'s mission, the start of his diplomatic career"], sources: [["Britannica: Jon Huntsman Jr.", "https://www.britannica.com/biography/Jon-Huntsman-Jr"]] },
  "702": { name: "Singapore", flag: "🇸🇬", summary: "Jon Huntsman Jr. became ambassador here at 32.", ties: ["Huntsman Jr., U.S. ambassador, 1992–1993"], sources: [["Wikipedia: Jon Huntsman Jr.", "https://en.wikipedia.org/wiki/Jon_Huntsman_Jr."]] },
  "608": { name: "Philippines", flag: "🇵🇭", summary: "Utah artillery fought here in 1898; BYU microcredit took root here a century later.", ties: ["Utah Light Artillery in the Manila campaign, 1898–99", "Warner Woodworth's Academy for Creating Enterprise (1999)", "Sister city: Quezon City", "Tabernacle Choir tour stop, 2024"], sources: [["Utah History to Go: Utah in the Spanish-American War", "https://historytogo.utah.gov/utah-spanish-american-war"]] },
  "804": { name: "Ukraine", flag: "🇺🇦", summary: "A sister city and a buyer of Utah defense technology.", ties: ["Salt Lake City's sister city: Chernivtsi", "Utah companies have sold more than $100 million in technology to Ukraine since 2022"], sources: [["KSL: defense experts on strategic uncertainty", "https://www.ksl.com/article/51163796/us-and-utah-are-in-a-moment-of-strategic-uncertainty-defense-experts-say"]] },
  "380": { name: "Italy", flag: "🇮🇹", summary: "An Olympic sister city, and the homeland of WWII prisoners held in Utah.", ties: ["Salt Lake City's sister city: Torino, host of the 2006 Winter Games", "Italian POWs held in Utah during WWII; 12 are buried at Fort Douglas"], sources: [["Wikipedia: Prisoners of war in Utah during WWII", "https://en.wikipedia.org/wiki/Prisoners_of_war_in_Utah_during_World_War_II"]] },
  "360": { name: "Indonesia", flag: "🇮🇩", summary: "Fish farms here rely on Great Salt Lake brine shrimp; Lt. Gov. Olene Walker trained women politicians here.", ties: ["Major destination for Great Salt Lake brine shrimp cysts", "Olene Walker's 2002 International Republican Institute training"], sources: [] },
  "764": { name: "Thailand", flag: "🇹🇭", summary: "One of the biggest users of Great Salt Lake brine shrimp in shrimp hatcheries.", ties: ["Major destination for Great Salt Lake brine shrimp cysts"], sources: [] },
  "218": { name: "Ecuador", flag: "🇪🇨", summary: "Its shrimp farms feed on Great Salt Lake brine shrimp.", ties: ["Major destination for Great Salt Lake brine shrimp cysts"], sources: [] },
  "704": { name: "Vietnam", flag: "🇻🇳", summary: "Part of the Asian aquaculture belt that depends on brine shrimp.", ties: ["Aquaculture that relies on brine shrimp from saline lakes"], sources: [] },
  "364": { name: "Iran", flag: "🇮🇷", summary: "Lake Urmia's researchers work with Utah State University on a shared problem.", ties: ["USU–Iran research on restoring Lake Urmia", "Persian is a core language of the 300th MI Brigade", "Restricted from owning Utah land under state law"], sources: [["USU: US and Iranian researchers collaborate", "https://engineering.usu.edu/news/main-feed/2021/us-and-iranian-researchers-collaborate-on-lake-urmia-restoration"]] },
  "398": { name: "Kazakhstan", flag: "🇰🇿", summary: "Shares the Aral Sea, the world's cautionary tale for shrinking saline lakes.", ties: ["Aral Sea parallels to the Great Salt Lake", "A major source of beryllium concentrate"], sources: [] },
  "860": { name: "Uzbekistan", flag: "🇺🇿", summary: "Its Aral Sea harvesters compete with, and learn from, Great Salt Lake brine shrimpers.", ties: ["Aral Sea brine shrimp harvest and research"], sources: [["Salt Lake Tribune: Who will feed the world if the Great Salt Lake collapses?", "https://sltrib.com/news/environment/2024/01/22/who-will-feed-world-if-great-salt"]] },
  "004": { name: "Afghanistan", flag: "🇦🇫", summary: "Camp Williams built a mock Afghan village to train troops before deployment.", ties: ["Pre-deployment training at Camp Williams", "Utah's 19th Special Forces Group served there"], sources: [] },
  "222": { name: "El Salvador", flag: "🇸🇻", summary: "Where a U.S. ambassador told BYU volunteers they were America's real ambassadors.", ties: ["BYU student volunteers with Warner Woodworth (2003)", "Microcredit offices founded by Utahns"], sources: [] },
  "320": { name: "Guatemala", flag: "🇬🇹", summary: "Utah linguists and microlenders both work here.", ties: ["300th MI Brigade linguist deployments", "Microcredit offices founded by Utahns"], sources: [] },
  "288": { name: "Ghana", flag: "🇬🇭", summary: "Home to a Church missionary training center and Utah-founded microcredit work.", ties: ["Microcredit offices founded by Utahns"], sources: [] },
  "776": { name: "Tonga", flag: "🇹🇴", summary: "One in four Tongan Americans lives in Utah.", ties: ["Salt Lake County has the nation's largest Tongan population", "Church and Methodist congregations sustain Tongan culture in Utah"], sources: [["Gardner Institute: 2020 Census race and ethnicity insights", "https://gardner.utah.edu/blog-new-detailed-race-and-ethnic-group-insights-from-2020-census"]] },
  "882": { name: "Samoa", flag: "🇼🇸", summary: "Samoans make up about 30 percent of Utah's Pacific Islanders.", ties: ["Large Samoan community in Salt Lake County"], sources: [["Gardner Institute: Utah's Pacific Islander population", "https://gardner.utah.edu/?p=22693"]] },
  "233": { name: "Estonia", flag: "🇪🇪", summary: "Sent uranium-bearing material to the White Mesa Mill and received rare earth concentrate in return.", ties: ["Silmet plant material processed at White Mesa", "Rare earth carbonate exported to Estonia for separation"], sources: [["Salt Lake Tribune: White Mesa and Estonia", "https://www.sltrib.com/news/2021/03/22/now-utah-uranium-mill/"]] },
  "040": { name: "Austria", flag: "🇦🇹", summary: "Its Nordic combined team has trained at the Utah Olympic Park.", ties: ["Ski Austria training camp in Park City, 2021"], sources: [["TownLift: Park City sports diplomacy", "https://townlift.com/2021/08/park-citys-prime-example-of-international-sports-diplomacy"]] },
  "756": { name: "Switzerland", flag: "🇨🇭", summary: "Swiss skiers train in Park City; Sharon Eubank has spoken at the UN in Geneva.", ties: ["Swiss World Cup team at Utah Olympic Park, 2025", "Gov. Cox trade mission to Switzerland and Germany", "Sharon Eubank at the UN in Geneva, 2019"], sources: [] },
  "578": { name: "Norway", flag: "🇳🇴", summary: "Norway's World Cup speed team trains in Park City.", ties: ["Norwegian alpine team at Utah Olympic Park, March 2025"], sources: [["KPCW: World Cup teams at UOP", "https://www.kpcw.org/sports/2025-03-18/top-alpine-athletes-train-in-park-city-ahead-of-world-cup-finals"]] },
  "250": { name: "France", flag: "🇫🇷", summary: "A language of Utah's immersion schools and a fast-growing export market.", ties: ["French dual language immersion", "Utah exports to France rose more than 200% from 2014 to 2023"], sources: [] },
  "076": { name: "Brazil", flag: "🇧🇷", summary: "Portuguese-speaking Utahns built software for Goldman's push into Brazil.", ties: ["Portuguese dual language immersion", "Goldman Sachs' Salt Lake office helped build tools for Brazil's wealth market"], sources: [] },
  "056": { name: "Belgium", flag: "🇧🇪", summary: "NATO headquarters, where Utahn David M. Kennedy served as U.S. ambassador.", ties: ["David M. Kennedy, U.S. ambassador to NATO, 1972–73"], sources: [] },
  "203": { name: "Czechia", flag: "🇨🇿", summary: "Reached by Benson's relief mission and the Choir's 1991 tour.", ties: ["Ezra Taft Benson's 1946 travels", "Tabernacle Choir in Prague, 1991"], sources: [] },
  "400": { name: "Jordan", flag: "🇯🇴", summary: "More than 600 Church humanitarian projects since 1990.", ties: ["600+ Latter-day Saint humanitarian projects since 1990"], sources: [["Church Newsroom: humanitarian work in Jordan", "https://newsroom.churchofjesuschrist.org/article/humanitarian-work-jordan-cambodia-mongolia"]] }
};

// Timeline
BD.timeline = [
  { year: 1850, label: "First Utah missionaries land in the Kingdom of Hawai‘i", story: "cannon" },
  { year: 1869, label: "Golden Spike at Promontory; Chinese crews built the western line", story: "golden-spike" },
  { year: 1898, label: "Utah Light Artillery fights in the Manila campaign", story: "fort-douglas" },
  { year: 1942, label: "Topaz opens in the Sevier Desert", story: "topaz" },
  { year: 1946, label: "Ezra Taft Benson leads relief across postwar Europe", story: "benson" },
  { year: 1960, label: "Army forms a Utah linguist company for returned missionaries", story: "linguists" },
  { year: 1968, label: "Nerve agent kills thousands of sheep near Dugway", story: "dugway" },
  { year: 1974, label: "David M. Kennedy becomes the Church's ambassador-at-large", story: "kennedy" },
  { year: 1985, label: "A temple opens behind the Iron Curtain in Freiberg", story: "monson" },
  { year: 1988, label: "Armenian earthquake; Jon Huntsman Sr. steps in", story: "huntsman-sr" },
  { year: 1991, label: "Choir sings at the Bolshoi as Russia recognizes the Church", story: "choir" },
  { year: 2002, label: "Salt Lake City hosts the Winter Olympics", story: "olympics" },
  { year: 2003, label: "Utah Guard partners with Morocco", story: "morocco-paradox" },
  { year: 2008, label: "Utah creates dual language immersion", story: "dli" },
  { year: 2010, label: "The Utah Compact is signed", story: "utah-compact" },
  { year: 2012, label: "Tooele finishes destroying its chemical weapons", story: "tooele" },
  { year: 2014, label: "University of Utah opens its Asia Campus", story: "asia-campus" },
  { year: 2019, label: "First UN Civil Society Conference held outside New York", story: "uvu-un" },
  { year: 2024, label: "IOC awards Salt Lake City the 2034 Games", story: "olympics" },
  { year: 2026, label: "Largest-ever Dutch F-35 deployment lands at Hill", story: "hill-afb" },
  { year: 2034, label: "The Winter Games return", story: "olympics" }
];

BD.stories = [
  // ================= GOVERNANCE =================
  {
    id: "state-by-state", pillar: "gov", site: "capitol", countries: [],
    title: "State by State: Diplomacy Below the Nation-State",
    dek: "Washington finally built an office for city and state diplomacy. Utah had been doing it for decades.",
    body: [
      "In October 2022 the State Department created a Subnational Diplomacy Unit and named Nina Hachigian, a former Los Angeles deputy mayor, its first special representative for city and state diplomacy. Her definition was simple: the official dealings of cities, counties and states across international borders.",
      "Hachigian argued that when relations between national capitals freeze, ties between cities and states can become the most active channel left. That is the thesis of this site. Utah's Guard partnership with Morocco, its sister cities, its campuses abroad and its missionary network all predate the federal office, and most of them would outlast a change of administration.",
      "Hachigian left the post in January 2025. Whether the office survives is uncertain, which strengthens the argument: the durable relationships are the ones that never depended on it."
    ],
    question: "If states keep building their own foreign relationships, who makes sure they stay consistent with national policy?",
    sources: [
      ["AFSA: Subnational Diplomacy with Nina Hachigian", "https://afsa.org/subnational-diplomacy-conversation-special-representative-nina-hachigian"],
      ["Foreign Service Journal, March 2025 (Hachigian interview)", "https://afsa.org/sites/default/files/flipping_book/0325/33/"],
      ["Stanford Law: Hachigian appointed", "https://law.stanford.edu/?p=435722"],
      ["CIDOB: Subnational Diplomacy in the U.S.", "https://www.cidob.org/en/publications/subnational-diplomacy-united-states-practice-still-expanding"],
      ["University of Melbourne: Subnational Diplomacy Toolkit (2025)", "https://www.unimelb.edu.au/__data/assets/pdf_file/0004/5338534/Subnational-Diplomacy-Toolkit-Full-Report-July-2025.pdf"]
    ]
  },
  {
    id: "how-utah-wins", pillar: "gov", site: "capitol", countries: ["826", "124", "156", "484", "392", "410", "036", "554", "372"],
    title: "America and the World: How Utah Wins",
    dek: "$18.2 billion in exports to 201 countries, and a governor who keeps getting on planes.",
    body: [
      "Utah shipped $18.2 billion in goods to 201 countries in 2024, supporting more than 70,000 jobs, according to the Gardner Policy Institute. The headline number needs a caveat: the United Kingdom tops the list at $7.9 billion, and about $7.6 billion of that is unwrought gold. The more telling markets are Canada ($1.5 billion), China and Mexico ($1.1 billion each) and Japan ($0.7 billion).",
      "The state runs its own trade diplomacy. The Governor's Office of Economic Opportunity hosts more than 40 diplomatic visits a year and partners with World Trade Center Utah on trade missions. Gov. Spencer Cox led missions to Japan and South Korea in 2024 (reporting $76.7 million in potential deals), to Canada in April 2025 just after new federal tariffs, to New Zealand and Australia that October with about 80 delegates, and to Ireland in October 2026.",
      "Each mission is a small act of foreign policy. In Toronto, a U.S. consular officer noted Cox was the first governor to visit Canada that year."
    ],
    question: "How much of Utah's export story is real economic diplomacy, and how much is gold passing through a refinery?",
    sources: [
      T24,
      ["USTR: Utah trade data", "https://ustr.gov/countries-regions/united-states-trade-data/utah"],
      ["Utah GOEO: International Trade & Diplomacy", "https://business.utah.gov/?p=817"],
      ["Deseret News: Cox meets Ontario premier", "https://www.deseret.com/politics/2025/04/11/utah-governor-spencer-cox-meets-with-ontario-premier-doug-ford-about-donald-trump-tariffs"],
      ["Deseret News: legislators on the NZ/Australia mission", "https://www.deseret.com/utah/2025/10/23/utah-legislators-part-of-trade-mission-to-australia-and-new-zealand"],
      ["Deseret News: Cox meets Irish prime minister", "https://www.deseret.com/politics/2026/10/23/utah-governor-meets-with-prime-minister-of-ireland/"]
    ]
  },
  {
    id: "utah-compact", pillar: "gov", site: "capitol", countries: ["484"],
    title: "The Utah Compact at 15",
    dek: "In 2010, Utah answered Arizona's immigration crackdown with five sentences. They still hold, mostly.",
    body: [
      "On November 11, 2010, about 120 business, law enforcement, religious and civic leaders signed the Utah Compact on the Capitol grounds. Arizona had just passed SB 1070, and Utah looked likely to copy it. The Compact laid out five principles instead: immigration is a federal issue, police should focus on crime rather than civil violations, families matter, immigrants strengthen the economy, and Utah should remain a free and welcoming society.",
      "The Church of Jesus Christ of Latter-day Saints didn't sign but endorsed it publicly. The New York Times praised it in an editorial. Signers gathered again in 2019 to reaffirm it, and in 2025 Gov. Cox called the Compact alive and well, even as national immigration enforcement swung hard.",
      "For a diplomat, the Compact is soft power. It tells the world, and the Mexican consulate down the street, that Americans can be reasonable about migration when Washington isn't."
    ],
    question: "Is the Compact still a working model, or a monument people cite without following?",
    sources: [
      ["Wikipedia: Utah Compact", "https://en.wikipedia.org/wiki/Utah_Compact"],
      ["KSL: Immigration 2025, the Utah Compact then and now", "https://www.ksl.com/article/51302473/immigration-2025-the-utah-compact-then-and-now"],
      ["Deseret News: Revisiting the Utah Compact (2024)", "https://www.deseret.com/politics/2024/07/07/revisiting-the-utah-compact/"],
      ["Obama White House: Jason Mathis, Champion of Change", "https://obamawhitehouse.archives.gov/blog/2013/03/29/better-angels-our-nature"],
      ["American Immigration Council: Church and business endorse the Compact", "https://www.americanimmigrationcouncil.org/blog/2010/11/15/mormon-church-business-leaders-endorse-utah-compact-for-immigration-reform/"]
    ]
  },
  {
    id: "olympics", pillar: "gov", site: "park-city", countries: ["380"],
    title: "What 2034 Could Mean, If Utah Lets It",
    dek: "The IOC gave Salt Lake City the Games, and showed how Olympic diplomacy really works.",
    body: [
      "On July 24, 2024, in Paris, the International Olympic Committee voted 83 to 6 to award the 2034 Winter Games to Salt Lake City, the only candidate. Gov. Cox, Mayor Erin Mendenhall, USOPC president Gene Sykes and bid leader Fraser Bullock led the delegation. The plan uses existing or temporary venues.",
      "The vote came with a twist. The IOC added a clause to the host contract pressing Utah officials to help end a federal investigation into an alleged doping cover-up. The AP called it a stunning power move: a sports body asking state officials to lobby their own government. It was a reminder that hosting is diplomacy whether a state plans for it or not.",
      "Utah has a head start. Salt Lake's sister city Torino hosted in 2006, and city leaders have already met to compare Olympic legacies. The 2002 Games, the first big international event in the U.S. after 9/11, remade the state's image. Eight years out, the question is what relationships 2034 leaves behind."
    ],
    question: "What should Utah build now so 2034 leaves lasting diplomatic ties, not just venues?",
    sources: [
      ["IOC: Salt Lake City-Utah 2034 elected", "https://www.olympics.com/ioc/news/ioc-elects-salt-lake-city-utah-2034-as-olympic-and-paralympic-winter-games-host"],
      ["AP via AJC: IOC pushes Utah officials on FBI probe", "https://www.ajc.com/sports/state-sports/ioc-awards-2034-winter-games-to-utah-pushes-state-officials-to-help-end-fbi-investigation/STC3QREE3RBFDFXMHSD3STNLPQ/"],
      ["Boston Globe (AP): Salt Lake celebrates", "https://www.bostonglobe.com/2024/07/24/sports/salt-lake-city-celebrates-expected-announcement-that-it-will-host-2034-winter-olympics/"],
      ["Salt Lake City Sister Cities: Torino and the Olympic legacy", "https://sistercities.slc.gov/happenings/"],
      ["Wikipedia: John W. Gallivan", "https://en.wikipedia.org/wiki/John_W._Gallivan"]
    ]
  },
  {
    id: "statecrafters", pillar: "gov", site: "capitol", countries: ["360", "124", "554"],
    title: "State Leaders as Statecrafters",
    dek: "A lieutenant governor, a mistranslation in Indonesia, and the case for state-led diplomacy.",
    body: [
      "In 2002, Lt. Gov. Olene Walker volunteered as a trainer for the International Republican Institute in Indonesia. Speaking to Muslim women about campaigning, she joked that her first campaign staff were her junior-high students, paid in root beer and pizza. The translation came out as beer. Thomas Garrett, who was in the room, stepped in to fix it, and the session carried on.",
      "The story is funny, and it also makes a point: state officials abroad carry real weight, and real risk. Today that work is formal. The National Governors Association cites Gov. Cox's 2025 Canada trip as an example of governors leading economic diplomacy, and Cox pledged to urge other governors to follow.",
      "A governor can't sign treaties, but can open doors a trade office can't, and can be a steady presence when federal relationships wobble."
    ],
    question: "Should states fund their leaders' diplomacy the way they fund trade promotion?",
    sources: [
      ["IRI newsletter, 2002 Vol. 13 Issue 2 (p. 6)", "https://www.iri.org/wp-content/uploads/legacy/iri.org/2002%20Vol.%2013%20Issue%202.pdf"],
      ["NGA: Governors leading economic development", "https://www.nga.org/news/commentary/governors-leading-economic-development/"],
      ["Deseret News: Cox leads trade mission to Canada", "https://www.deseret.com/politics/2025/04/03/utah-governor-spencer-cox-visits-canada-after-trump-tariffs-spark-trade-ward"]
    ]
  },
  {
    id: "chinese-threat", pillar: "gov", site: "capitol", countries: ["156", "364", "643"],
    title: "Not For Sale: Utah's Foreign Land Laws",
    dek: "How a state legislature turned land records into a national security tool.",
    body: [
      "In 2023, Rep. Candice Pierucci sponsored a law barring Chinese military companies on a federal Defense Department list from owning land in Utah. In 2024 her HB 516 widened it to companies owned or controlled by the governments of China, Iran, North Korea and Russia. A 2026 bill tightened the rules on agricultural land.",
      "The law has teeth. In July 2025 Gov. Cox announced the state had blocked a land purchase near Provo Airport by Cirrus Aircraft, which is majority-owned by the Chinese state defense contractor AVIC, even though the project promised hundreds of jobs. Utah has since forced the sale of land held by restricted entities, including a motorsports park in Tooele County, an area dense with military test ranges.",
      "The policy has won praise from defense officials. It also raises a question legal scholars are asking: what happens when states take on national security duties the federal government usually handles?"
    ],
    question: "Where does a state's vigilance end and federal foreign policy begin?",
    sources: [
      ["Utah Governor: Land purchase near Provo Airport blocked", "https://governor.utah.gov/?p=21577"],
      ["Utah Legislature: HB 516 (2024)", "https://le.utah.gov/~2024/bills/hbillenr/HB0516.pdf"],
      ["Salt Lake Tribune: 2023 bills on foreign land", "https://sltrib.com/news/environment/2023/02/10/bills-would-restrict-foreign"],
      ["KSL: Utah forces sale of Tooele motorsports park", "https://www.ksl.com/article/51447764/utah-forces-chinese-company-to-sell-motorsports-park-in-tooele-county"],
      ["National Agricultural Law Center: HB 291 (2026)", "https://nationalaglawcenter.org/soil-for-sale-utah-amends-state-foreign-ownership-law/"],
      ["Bloomberg Law: States taking on national security duties", "https://news.bloomberglaw.com/legal-exchange-insights-and-commentary/states-taking-on-national-security-duties-create-role-conflicts"]
    ]
  },

  // ================= SOFT POWER =================
  {
    id: "missionaries", pillar: "soft", site: "byu", countries: ["604", "158", "484", "410"],
    title: "The Diplomatic Corps of 18-Year-Olds",
    dek: "Provo trains young Americans in more than 50 languages, then sends them to live with ordinary families abroad.",
    body: [
      "The Provo Missionary Training Center teaches more than 50 languages, and most instructors learned theirs on their own missions. The Church reported more than 72,000 full-time missionaries in late 2023, serving in more than 150 countries. The program grew from a 1961 language institute into the 1962 Language Training Mission and then the MTC in 1978.",
      "Tourists see the landmarks. Missionaries see the end of the dirt road, the third-floor apartment and the family dinner. Two years of that builds cultural fluency that classrooms struggle to match. Jon Huntsman Jr. learned Mandarin as a missionary in Taiwan and later became ambassador to China. The Army built a Utah linguist unit around returned missionaries.",
      "The honest caveats: immersion isn't expertise, and missionary work is persuasion, not neutral exchange. Many hosts see it as an export. Still, a generation of Utahns comes home thinking of some faraway country as theirs."
    ],
    question: "Should the government formally tap this pipeline, and what would it cost the missionaries' credibility if it did?",
    sources: [
      ["Church Newsroom: Missionary training centers", "https://newsroom.churchofjesuschrist.org/topic/missionary-training-centers"],
      ["Church Newsroom: How the missionary force has grown", "https://newsroom.churchofjesuschrist.org/article/how-the-global-missionary-force-has-grown-in-a-year"],
      ["Provo MTC: historical background", "https://churchofjesuschrist.org/callings/missionary/provo-missionary-training-center?lang=spa"],
      ["BYU Kennedy Center: International diplomacy and the Church", "https://kennedy.byu.edu/alumni/bridges/features/international-diplomacy-and-the-church"]
    ]
  },
  {
    id: "language-map", pillar: "soft", site: "byu", countries: ["156", "643", "364", "410", "604", "484", "250"],
    title: "The Language Map",
    dek: "Where Utah's missionaries, schools and soldiers overlap with America's hardest language needs.",
    body: [
      "The Utah National Guard says Utah has the most foreign-language speakers per capita in the nation. That claim lines up with three pipelines: the MTC's 50-plus languages, public schools teaching Mandarin, Spanish, French, Portuguese, German and Russian, and the 300th Military Intelligence Brigade.",
      "When the 300th hosts its Best Linguist Competition, the test languages are Arabic, Chinese, Farsi, French, Korean, Russian and Spanish, close to a list of America's strategic priorities.",
      "Pick the \"Language reach\" thread on the world map to see the overlap country by country."
    ],
    question: "Which hard languages does Utah supply, and which gaps does it leave?",
    sources: [
      ["Utah National Guard: Col. Joseph Green profile", "https://ut.ng.mil/Site-Management/News-Article-View/Article/1865533/joseph-green-fully-committed/"],
      ["Utah National Guard: Best Linguist Competition", "https://guard.utah.gov/?p=6461"],
      ["Utah State Board of Education: Why Immersion?", "https://www.schools.utah.gov/curr/dualimmersion/resources/WhyImmersion.pdf"]
    ]
  },
  {
    id: "familysearch", pillar: "soft", site: "granite-vault", countries: ["826"],
    title: "The Diplomacy of the Dead",
    dek: "A Salt Lake nonprofit holds the vital records of billions of people. Getting them took decades of negotiation.",
    body: [
      "FamilySearch began microfilming records in 1938. In September 2021 it finished digitizing all 2.4 million rolls, covering more than 11.5 billion people from over 200 countries and principalities in more than 100 languages. The originals sit in climate-controlled storage in the granite of Little Cottonwood Canyon.",
      "The work never stopped. More than 300 digital cameras now replace the old microfilm units, and FamilySearch says it partners with more than 10,000 record custodians, from parish churches to national archives such as Denmark's. Every partnership is a negotiation with a foreign government or institution, often offering free preservation in exchange for access.",
      "That makes FamilySearch quietly diplomatic, and powerful. It may hold the world's largest collection of documents about who people are and where they came from."
    ],
    question: "When a Utah nonprofit holds a nation's vital records, who controls that nation's memory?",
    sources: [
      ["FamilySearch: Digitization of microfilm completed", "https://www.familysearch.org/en/newsroom/familysearch-completes-digitization-of-massive-microfilm-collection"],
      ["Church News: Microfilm project complete", "https://www.thechurchnews.com/2021/9/21/23216724/familysearch-microfilm-digitization-project-complete/"],
      ["FamilySearch: Free record preservation services", "https://www.familysearch.org/ms/archives/"],
      ["Church News: FamilySearch discontinuing microfilm", "https://www.churchofjesuschrist.org/church/news/familysearch-discontinuing-microfilm-most-records-now-digitized?lang=eng"]
    ]
  },
  {
    id: "church-diplomacy", pillar: "soft", site: "temple-square", countries: ["620", "616", "276", "032"],
    title: "When the Church Goes Abroad, Utah Goes With It",
    dek: "A church headquartered in Salt Lake runs something close to its own foreign service.",
    body: [
      "In 1974 the Church named former Treasury Secretary David M. Kennedy its special representative to foreign governments. Over 16 years he helped win legal recognition in places from Portugal to Poland. Thomas S. Monson spent two decades working with East Germany's communist government, which led to a temple there and, in 1988, permission for missionaries.",
      "The machinery is still running. In August 2025 a Church apostle, Tabernacle Choir president Mike Leavitt and Church Hosting director Gordon Smith, a former U.S. senator, met Argentina's President Javier Milei. Smith said meeting a head of state sends a message to the whole government that the Church counts.",
      "Each recognition, temple or meeting also carries Utah's people, habits and institutions abroad."
    ],
    question: "Where does religious outreach end and the projection of American influence begin?",
    sources: [
      ["Ensign: David M. Kennedy, Ambassador for the Kingdom (1986)", "https://churchofjesuschrist.org/study/ensign/1986/06/david-m-kennedy-ambassador-for-the-kingdom"],
      ["Ensign: Kennedy released as special representative (1990)", "https://www.lds.org/ensign/1990/05/news-of-the-church/david-m-kennedy-released-as-special-representative-of-the-first-presidency?lang=eng"],
      ["Church Newsroom: Meeting with President Milei", "https://newsroom.churchofjesuschrist.org/article/see-what-elder-cook-talked-about-with-the-president-of-argentina"],
      ["BYU RSC: International diplomacy and the Church", "https://rsc.byu.edu/lengthening-our-stride/international-diplomacy-church"]
    ]
  },
  {
    id: "iclrs", pillar: "soft", site: "byu", countries: ["276", "616"],
    title: "Constitutional Consultants",
    dek: "A Provo law center has helped governments write religious freedom laws in dozens of countries.",
    body: [
      "When the Berlin Wall fell, BYU law professor W. Cole Durham began helping new governments in Eastern Europe draft constitutions and laws on religion. To give that work a base, BYU founded the International Center for Law and Religion Studies on January 1, 2000. Durham now also leads the G20 Interfaith Forum.",
      "The center reviews draft legislation, runs conferences around the world and hosts an annual symposium in Provo. Its 25th-anniversary report counts 1,275 events in 95 countries, and the October 2025 symposium was its 32nd.",
      "Critics ask whether a center at a private religious university is a neutral adviser on religious liberty. Supporters answer that it defends minority faiths of every kind, and that its own church learned the hard way what persecution looks like."
    ],
    question: "Is a religious university the right adviser to pluralistic democracies on religious freedom?",
    sources: [
      ["ICLRS: 25 Years of Impact", "https://www.iclrs.org/app/uploads/2026/06/26-008-ICLRS-25th-Anniversary-Final_web-version.pdf"],
      ["ICLRS: 32nd annual symposium", "https://www.iclrs.org/32nd-annual-international-law-and-religion-symposium"],
      ["Ke Alaka‘i (BYU–Hawaii): In the pursuit of freedom", "https://kealakai.byuh.edu/in-the-pursuit-of-freedom"],
      ["Wikipedia: Cole Durham", "https://en.wikipedia.org/wiki/Cole_Durham"]
    ]
  },
  {
    id: "topaz", pillar: "soft", site: "topaz", countries: ["392"],
    title: "The Topaz Question",
    dek: "Every claim about Utah's hospitality has to be measured against a camp in the west desert.",
    body: [
      "Topaz opened on September 11, 1942, and closed on October 31, 1945. The government processed 11,212 Japanese Americans through the camp, most from the San Francisco Bay Area; at its peak it was among the largest cities in Utah. In April 1943 a guard shot and killed James Wakasa, 63, near the fence.",
      "Writer Yoshiko Uchida later recalled arriving in the dust to find local Boy Scouts playing music under a sign welcoming the newcomers. It was a small kindness inside a large injustice, one the federal government formally apologized for, with compensation, in 1990.",
      "Topaz became a National Historic Landmark in 2007. The museum in Delta, which grew out of a teacher's classroom assignment, opened in 2017. Utah's soft power is most believable when it remembers its failures, and that history matters to audiences in Asia."
    ],
    question: "Can a place that imprisoned its neighbors credibly sell itself as welcoming?",
    sources: [
      ["Topaz Museum: Facts about the camp", "https://topazmuseum.org/topaz-history/facts-about-topaz/"],
      ["Topaz Museum: About the museum", "https://topazmuseum.org/topaz-history/about-topaz-museum/"],
      ["National Park Service: Central Utah Relocation Center", "https://www.nps.gov/places/central-utah-relocation-center-site.htm"],
      ["Visit Utah: The story of the Topaz Museum", "https://www.visitutah.com/articles/story-of-topaz-museum"],
      ["Wikipedia: Yoshiko Uchida", "https://en.wikipedia.org/wiki/Yoshiko_Uchida"]
    ]
  },
  {
    id: "choir", pillar: "soft", site: "temple-square", countries: ["643", "276", "203", "032", "604", "036"],
    title: "America's Choir",
    dek: "A volunteer choir from Salt Lake City has sung its way into rooms most ambassadors can't enter.",
    body: [
      "The Tabernacle Choir first toured Europe in 1955. In June 1991 it went further, performing in Warsaw, Prague, Budapest, Leningrad and Moscow. Soviet officials, led by former ambassador Yuri Dubinin, negotiated the visit. The Bolshoi concert came six days after Russia's first popular election, and at the state dinner afterward the Russian Republic's vice president announced the Church had been officially recognized.",
      "The choir has served as an official cultural ambassador before, for Australia's 1988 bicentenary. On its 2025 \"Songs of Hope\" tour it sang in Lima and Buenos Aires to mark 100 years of the Church in South America, and Church leaders met President Milei at the Casa Rosada.",
      "Music gets past suspicion that a policy speech can't."
    ],
    question: "What does it mean when a religious choir opens doors that embassies can't?",
    sources: [
      ["BYU RSC: The Choir's European tours", "https://rsc.byu.edu/regional-studies-latter-day-saint-church-history-europe/mormon-tabernacle-choirs-european-tours"],
      ["Ensign: Choir to visit USSR (1990)", "https://www.lds.org/ensign/1990/08/news-of-the-church/tabernacle-choir-to-visit-ussr-during-1991-tour?lang=eng"],
      ["Ensign: Tour milestones (1991)", "https://www.lds.org/ensign/1991/10/an-encore-of-the-spirit/tour-milestones?lang=eng"],
      ["Utah History Encyclopedia: Mormon Tabernacle Choir", "https://www.uen.org/utah_history_encyclopedia/m/MORMON_TABERNACLE_CHOIR.shtml"],
      ["Church News: Choir in Argentina", "https://www.thechurchnews.com/living-faith/2025/08/24/tabernacle-choir-orchestra-songs-of-hope-argentina-centennial-south-america/"]
    ]
  },
  {
    id: "humanitarian", pillar: "soft", site: "welfare-square", countries: ["400", "222"],
    title: "The Soft Power of Zion",
    dek: "A Salt Lake–based church now spends more than a billion dollars a year on aid in nearly every country.",
    body: [
      "The Church of Jesus Christ of Latter-day Saints reported $1.45 billion in welfare and humanitarian spending in 2024, with 3,836 humanitarian projects in 192 countries and territories, up from $906 million in 2021. Its 2025 report lists 3,514 projects, from health care and clean water to emergency relief.",
      "Some relationships run deep. The Church has done more than 600 projects in Jordan since 1990. Its humanitarian arm keeps a two-year reserve so it can move quickly in a crisis. In 2025, as Washington pulled back foreign aid, humanitarian director Sharon Eubank urged individuals to step up.",
      "Private Utahns add to it. In 2003 a U.S. ambassador in El Salvador told Warner Woodworth's BYU volunteers that they, not he, were America's real ambassadors."
    ],
    question: "Does goodwill from church aid accrue to the United States, to Utah, or only to the Church?",
    sources: [
      ["Church Newsroom: 2024 Caring for Those in Need", "https://newsroom.churchofjesuschrist.org/article/2024-caring-for-those-in-need-summary"],
      ["Church: 2025 humanitarian projects report", "https://www.churchofjesuschrist.org/serve/caring/report/humanitarian-projects?lang=eng"],
      ["Salt Lake Tribune: Church aid totals", "https://www.sltrib.com/religion/2025/03/25/lds-church-vowed-up-its/"],
      ["Church Newsroom: Jordan, Cambodia and Mongolia", "https://newsroom.churchofjesuschrist.org/article/humanitarian-work-jordan-cambodia-mongolia"],
      ["Salt Lake Tribune: Q&A with Sharon Eubank (2025)", "https://www.sltrib.com/religion/2025/09/16/qa-with-sharon-eubank-director-lds/"]
    ]
  },
  {
    id: "science", pillar: "soft", site: "gsl", countries: ["364", "398", "860"],
    title: "Sister Lakes: Science Diplomacy with Iran",
    dek: "Utah and Iranian researchers are working together on two dying lakes.",
    body: [
      "Lake Urmia in northwestern Iran and the Great Salt Lake were once remarkably similar in size, depth and salinity. Over two decades Urmia lost nearly 95 percent of its volume. Its salinity jumped from about 190 to more than 350 grams per liter, and dust from the dry bed threatens five million people.",
      "In 2021 Utah State University's David Rosenberg and Iranian engineer Somayeh Sima published a study combining 40 years of data. Its warning: no single target water level will fix the lake. They shared their data and code openly, and the work fed into Iran's $1 billion restoration program. USU scientists call Urmia the Great Salt Lake on fast-forward.",
      "Washington and Tehran barely speak. Their lake scientists do."
    ],
    question: "Can science keep a channel open with a government the U.S. treats as an adversary?",
    sources: [
      ["USU Engineering: US and Iranian researchers collaborate", "https://engineering.usu.edu/news/main-feed/2021/us-and-iranian-researchers-collaborate-on-lake-urmia-restoration"],
      ["EurekAlert: Rare exchange between Iran and Utah", "https://www.eurekalert.org/news-releases/644063"],
      ["USU: Great Salt Lake on path to hyper-salinity", "https://www.usu.edu/today/story/great-salt-lake-on-path-to-hyper-salinity-mirroring-iranian-lake-new-research-shows"],
      ["Water (MDPI): Two sister lakes compared", "https://mdpi.com/2073-4441/14/19/3005"],
      ["Utah State Magazine: Uniting to save saline lakes", "https://utahstatemagazine.usu.edu/field-notes/uniting-to-save-saline-lakes"]
    ]
  },
  {
    id: "dli", pillar: "soft", site: "capitol", countries: ["156", "076", "250", "643"],
    title: "The Immersion Generation",
    dek: "Utah's public schools are raising children who learn half their day in Mandarin, Spanish, French, Portuguese, German or Russian.",
    body: [
      "In 2008 the Legislature passed SB 41, sponsored by Sen. Howard Stephenson, and Gov. Jon Huntsman Jr., himself a Mandarin speaker, signed it. It created a dual language immersion pilot with $270,000. Students spend half the school day in English and half in the partner language.",
      "The program started with Chinese, French and Spanish and added Portuguese, German and Russian. By the early 2020s it was in about 23 percent of Utah's schools, and Wikipedia counts more than 270. Teachers recruited from abroad bring their own countries' ties into Utah classrooms.",
      "If even a fraction of these students go into public service, Utah will have built a language workforce federal agencies struggle to recruit."
    ],
    question: "Will these students carry their languages into public service, or will the skills fade by college?",
    sources: [
      ["Utah Legislature: SB 41 (2008)", "https://le.utah.gov/~2008/bills/sbillenr/SB0041.pdf"],
      ["USBE: Why Immersion?", "https://www.schools.utah.gov/curr/dualimmersion/resources/WhyImmersion.pdf"],
      ["USBE: DLI program growth request (2023)", "https://www.utah.gov/pmn/files/876147.pdf"],
      ["Wikipedia: Utah dual language immersion", "https://en.wikipedia.org/wiki/Utah_dual_language_immersion"]
    ]
  },
  {
    id: "pacific", pillar: "soft", site: "west-valley", countries: ["776", "882", "554"],
    title: "The Pacific Powerhouse",
    dek: "One in four Tongan Americans lives in Utah. That is a diplomatic asset.",
    body: [
      "Utah has one of the oldest Pacific Islander communities in the continental U.S. Today Utah has more than 60,000 Pacific Islanders, the third-largest share of any state. Tongans are the largest group, followed by Samoans, and Salt Lake County's Tongan community of about 12,859 is the largest of any county in the nation.",
      "The roots go back to 1850, when Utah missionaries landed in the Kingdom of Hawai‘i. Congregations, Mormon and Methodist alike, keep Tongan and Samoan languages and traditions alive in Utah, and island leaders know the state well.",
      "When Gov. Cox opened his 2025 trade mission in Auckland, he greeted the crowd in Māori."
    ],
    question: "How do diaspora communities want their ties used, and by whom?",
    sources: [
      ["Gardner Institute: Utah's Pacific Islander population", "https://gardner.utah.edu/?p=22693"],
      ["Gardner Institute: 2020 Census insights", "https://gardner.utah.edu/blog-new-detailed-race-and-ethnic-group-insights-from-2020-census"],
      ["Utah Division of Multicultural Affairs: Pacific Islander communities", "https://multicultural.utah.gov/?p=10109"],
      ["Utah History Encyclopedia: South Sea Islanders in Utah", "https://uen.org/utah_history_encyclopedia/s/SOUTH_SEA_ISLANDERS_IN_UTAH.shtml"],
      ["KSL: Cox calls for more trade with New Zealand", "https://www.ksl.com/article/51392665"]
    ]
  },
  {
    id: "golden-spike", pillar: "soft", site: "promontory", countries: ["156"],
    title: "The Golden Spike's Forgotten Builders",
    dek: "America's continent was joined in Utah, largely by Chinese hands.",
    body: [
      "On May 10, 1869, the Central Pacific and Union Pacific met at Promontory Summit. More than 12,000 Chinese workers, mostly from Guangdong, built much of the Central Pacific line. As they neared Promontory they set a track-laying record on April 28, 1869.",
      "Thirteen years later, the Chinese Exclusion Act shut the door on them. At the 1969 centennial, their role was barely mentioned.",
      "At the 150th anniversary in 2019, descendants reenacted the famous photograph with themselves in the frame, and Chinese state media covered it as a story about China. It's a reminder that history at a Utah landmark can be soft power for someone else."
    ],
    question: "Who gets to tell the story of a shared monument?",
    sources: [
      ["National Park Service: Chinese labor and the iron road", "https://home.nps.gov/gosp/learn/historyculture/chinese-labor-and-the-iron-road.htm"],
      ["NPR: Remembering Chinese immigrants' contribution", "https://www.npr.org/transcripts/722550989"],
      ["China Daily: US railroad's China connection", "https://www.chinadaily.com.cn/global/2019-05/13/content_37468081.htm"],
      ["NBC News: Recovering an erased history", "https://www.nbcnews.com/news/asian-america/recovering-erased-history-chinese-railroad-workers-who-helped-connect-country-n991136"]
    ]
  },
  {
    id: "shingo", pillar: "soft", site: "usu", countries: ["484", "392", "156", "250"],
    title: "The Shingo Standard",
    dek: "A Logan institute hands out what BusinessWeek called the Nobel Prize of manufacturing.",
    body: [
      "In 1988 Utah State University gave an honorary doctorate to Shigeo Shingo, the Japanese engineer behind many of the ideas in the Toyota Production System, and created a prize in his name. In 1997 it went to its first Mexican winner. By 2000 BusinessWeek was calling it the Nobel Prize of manufacturing.",
      "Today the Shingo Prize is global. Recent recipients include a Smith & Nephew plant in Suzhou, China, a BHP copper operation in Chile and a Baxter medical-device site in France. Examiners from Logan visit each one.",
      "It is soft power in the plainest sense: factories around the world measure themselves against a standard set in northern Utah."
    ],
    question: "",
    sources: [
      ["Wikipedia: Shingo Prize", "https://en.wikipedia.org/wiki/Shingo_Prize"],
      ["Shingo Institute: About", "https://shingo.org/about-the-shingo-institute/"],
      ["USU: Smith & Nephew Suzhou wins", "https://www.usu.edu/today/story/smith-amp-nephew-medical-suzhou-limited-awarded-shingo-prize"],
      ["USU: Escondida BHP wins", "https://www.usu.edu/today/story/shingo-prize-awarded-escondida--bhp-in-chile-for-organizational-excellence"]
    ]
  },
  {
    id: "updb", pillar: "soft", site: "uofu", countries: [],
    title: "The Genetic Goldmine",
    dek: "Family trees plus medical records gave Utah one of the world's richest research databases.",
    body: [
      "In the 1970s University of Utah researchers, including Mark Skolnick, began linking genealogies of about 170,000 Utah families to vital and medical records. The Utah Population Database now connects millions of people to tens of millions of records.",
      "It helped find genes behind inherited colon cancer (APC), breast and ovarian cancer (BRCA1), melanoma and a heart arrhythmia. Huntsman Cancer Institute says about 250,000 people worldwide are tested for BRCA1 and BRCA2 every year. Nearly every country appears in the database as someone's birthplace.",
      "The discoveries also raised hard questions. A 2009 lawsuit against Myriad Genetics and the university's research foundation challenged patents on that work."
    ],
    question: "Who should control discoveries that started as one community's family history?",
    sources: [
      ["Huntsman Cancer Institute: Utah Population Database", "https://uofuhealth.utah.edu/huntsman/utah-population-database"],
      ["Huntsman Cancer Institute: Looking past clues to prevent cancer", "https://healthcare.utah.edu/huntsmancancerinstitute/news/2022/03/looking-past-clues-prevent-cancer"],
      ["Genetic Science Learning Center: Genetics in Utah", "https://learn.genetics.utah.edu/content/science/utah"],
      ["Continuum (U of U): genetics and the Myriad case", "https://continuum.utah.edu/?p=7264"]
    ]
  },
  {
    id: "uvu-un", pillar: "soft", site: "uvu", countries: [],
    title: "The UN of the Wasatch",
    dek: "An open-enrollment university in Orem brought a major UN conference to Utah.",
    body: [
      "Utah Valley University is Utah's only UN-accredited university. Its chief international officer, Baldomero Lago, pitched Salt Lake City's mayor on hosting the UN Civil Society Conference, which usually alternates between New York and cities abroad.",
      "It worked. In August 2019 the 68th conference came to Salt Lake City, the first time it met in the U.S. outside New York. More than 5,000 people from 130 nations attended, the largest international gathering in the city since 2002.",
      "Lago said UN officials first asked, why Salt Lake City? His answer was the state's volunteer culture and global ties."
    ],
    question: "",
    sources: [
      ["UVU: UN Civil Society Conference recap", "https://uvu.edu/news/2019/09/09032019_unitednations_recap.html"],
      ["UVU Magazine: A united future", "https://www.uvu.edu/news/magazine/2019/fall2019_unitedfuture.html"],
      ["Gardner Institute: UN conference impact", "https://gardner.utah.edu/blog/blog-un-civil-society-conference"],
      ["UN News: Salt Lake City conference", "https://news.un.org/en/node/1041772"]
    ]
  },
  {
    id: "park-city", pillar: "soft", site: "park-city", countries: ["578", "756", "040", "250"],
    title: "The Gold Medal Factory",
    dek: "America's ski team lives in Park City, and the world's teams come to train beside it.",
    body: [
      "U.S. Ski & Snowboard opened its Center of Excellence in Park City on May 1, 2009: 85,000 square feet of gyms, sports science and recovery space for ten national teams. About 60 percent of its roughly 240 athletes live in the Park City or Salt Lake area.",
      "Foreign teams come too. In March 2025 Norway's men's World Cup speed team trained at the Utah Olympic Park, followed by Swiss and French teams. In 2021 Ski Austria sent Nordic combined athletes for a two-week camp, a visit local press called sports diplomacy.",
      "By 2034 the same slopes will host the world again."
    ],
    question: "",
    sources: [
      ["U.S. Ski & Snowboard: Center of Excellence", "https://usskiandsnowboard.org/news/ussa-center-excellence"],
      ["Daily Utah Chronicle: Park City's Olympic dreams", "https://dailyutahchronicle.com/2025/01/05/slopes-park-city-olympic-dreams/"],
      ["KPCW: World Cup teams at Utah Olympic Park", "https://www.kpcw.org/sports/2025-03-18/top-alpine-athletes-train-in-park-city-ahead-of-world-cup-finals"],
      ["TownLift: Park City's sports diplomacy", "https://townlift.com/2021/08/park-citys-prime-example-of-international-sports-diplomacy"]
    ]
  },

  // ================= HARD POWER =================
  {
    id: "dugway", pillar: "hard", site: "dugway", countries: [],
    title: "The Sentinel of the Desert",
    dek: "Dugway tests America's defenses against chemical and biological weapons. Its history includes a disaster the Army denied for decades.",
    body: [
      "Dugway Proving Ground, founded in 1941, is where the U.S. and its allies test defenses against chemical and biological weapons. Before 1968, the Army ran at least 1,100 documented chemical tests there.",
      "On March 13, 1968, an F-4 Phantom flew a VX nerve agent test. Within days, about 6,000 sheep were dead in nearby Skull Valley. The Army denied responsibility, settled with ranchers and buried the carcasses. A 1970 Army report that found VX in snow and grass samples did not become public until 1998.",
      "The incident helped spark a national debate on chemical weapons testing. Dugway's credibility today rests partly on having to answer for that history."
    ],
    question: "Does a dark past make a defense facility more trustworthy today, or less?",
    sources: [
      ["Utah History to Go: Chemical weapons testing at Dugway", "https://historytogo.utah.gov/chemical-weapons-testing"],
      ["Smithsonian: How the death of 6,000 sheep spurred debate", "https://www.smithsonianmag.com/history/how-death-6000-sheep-spurred-american-debate-chemical-weapons-cold-war-180968717/"],
      ["Salt Lake Tribune (1998, via NRC): Army report on nerve agent", "https://www.nrc.gov/docs/ML0037/ML003729062.pdf"],
      ["Axios Salt Lake City: Flashback", "https://www.axios.com/local/salt-lake-city/2024/03/11/dugway-sheep-nerve-gas-weapons-testing-1968-utah"]
    ]
  },
  {
    id: "nsa", pillar: "hard", site: "bluffdale", countries: ["826", "124", "036", "554"],
    title: "The Eye of Providence",
    dek: "A million-square-foot NSA data center on a Guard post in Bluffdale.",
    body: [
      "The NSA and the Army Corps of Engineers broke ground on a $1.2 billion data center at Camp Williams, and it was completed in 2014. Bluffdale annexed more than 500 acres so the site would have reliable water for cooling. The building covers about 1 million square feet and draws about 65 megawatts. Records show it used more than 128 million gallons of water in a single year.",
      "Sen. Orrin Hatch helped bring it to Utah. Today the state hosts dozens of data centers, but this one is different: it serves an agency at the center of the Five Eyes alliance with Britain, Canada, Australia and New Zealand.",
      "That makes a suburb south of Salt Lake part of the trust architecture of Western intelligence."
    ],
    question: "Whose data sits in Utah, and under whose laws?",
    sources: [
      ["Wikipedia: Utah Data Center", "https://en.wikipedia.org/wiki/Utah_Data_Center"],
      ["Data Center Knowledge: Annexation boosts cooling", "https://www.datacenterknowledge.com/cooling/annexation-boosts-cooling-for-nsa-data-center"],
      ["Standard-Examiner: Data center water use", "https://www.standard.net/news/environment/2022/jul/11/yes-data-centers-use-a-lot-of-water-one-utah-company-shows-it-doesnt-have-to-be-that-way/"],
      ["Gardner Institute: Data center growth in Utah (2026)", "https://le.utah.gov/interim/2026/pdf/00003188.pdf"]
    ]
  },
  {
    id: "hill-afb", pillar: "hard", site: "hill-afb", countries: ["528"],
    title: "NATO's Classroom in the Desert",
    dek: "In 2026 the Netherlands sent its biggest-ever F-35 deployment to Hill Air Force Base.",
    body: [
      "Hill is home to the 388th and Reserve 419th Fighter Wings, the Air Force's first combat-capable F-35A units. In 2023 the base employed nearly 4,900 active-duty airmen and almost 14,800 federal civilians.",
      "On February 27, 2026, Royal Netherlands Air and Space Force F-35s arrived for Exercise Lightning Forge, the Dutch service's largest F-35 deployment to date. Through March they flew two waves of sorties a day with live and inert weapons over the Utah Test and Training Range. One Dutch commander contrasted its rugged terrain and realistic threat simulators with his pancake-flat homeland.",
      "When allies train on the same jet in the same airspace, they learn the same tactics. That interoperability builds an alliance in ways a treaty can't."
    ],
    question: "What happens to that shared language if allies start buying different jets?",
    sources: [
      ["AFLCMC: Dutch F-35s visit Hill AFB", "https://www.aflcmc.af.mil/NEWS/Article/4439437/dutch-f-35s-visit-hill-afb-to-integrate-and-train-with-388th-fw/"],
      ["Hill AFB: Night flying scheduled", "https://www.hill.af.mil/News/Article-Display/Article/4419349/night-flying-scheduled-through-much-of-march"],
      ["Defensie.nl: F-35 personnel train in Utah", "https://www.defensie.nl/actueel/nieuws/2026/03/02/f-35-personeel-traint-verdediging-navo-met-amerikanen-in-utah"],
      ["UK Defence Journal: Dutch F-35s deploy", "https://ukdefencejournal.org.uk/dutch-f-35s-deploy-to-us-for-high-tempo-combat-training/"],
      ["Gardner Institute: Utah's defense industry", "https://gardner.utah.edu/news/utahs-defense-industry-contributed-173000-jobs-and-22-2-billion-in-state-gdp-in-2023"]
    ]
  },
  {
    id: "beryllium", pillar: "hard", site: "spor", countries: ["156", "398"],
    title: "Beryllium Valley",
    dek: "A Juab County mine anchors America's grip on a metal every fighter jet needs.",
    body: [
      "Beryllium was found at Spor Mountain in 1959, and Materion (formerly Brush Wellman) has mined it since 1969. The Defense Department classes beryllium as strategic and critical; it goes into satellites, missiles and fighter jets. Materion calls itself the world's only fully integrated beryllium supplier, and the Pentagon co-funded a high-purity processing plant in Ohio completed in 2011.",
      "The U.S. Geological Survey estimates U.S. mine output at about 180 metric tons in 2024, roughly 40 percent of world production. That share is often overstated, but the strategic picture holds: it is one of the few critical minerals America dominates, and much of the rest moves through China and Kazakhstan.",
      "That dominance rests on one remote mine in one Utah county."
    ],
    question: "What is America's plan for the day Spor Mountain runs out?",
    sources: [
      ["USGS Mineral Commodity Summaries 2025: Beryllium", "https://pubs.usgs.gov/periodicals/mcs2025/mcs2025-beryllium.pdf"],
      ["USGS Mineral Commodity Summaries 2026: Beryllium", "https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-beryllium.pdf"],
      ["National Academies: Materion on beryllium", "https://www.nationalacademies.org/cdn/materials/9fba08e8-4d33-424f-b493-297aa4b43048"],
      ["InvestorNews: The one metal America still dominates", "https://investornews.com/critical-minerals-rare-earths/the-one-metal-america-still-dominates-for-now/"]
    ]
  },
  {
    id: "sentinel", pillar: "hard", site: "promontory", countries: ["643", "156"],
    title: "The Trillion-Dollar Reset",
    dek: "America's next nuclear missile is being engineered and tested in northern Utah, at a soaring price.",
    body: [
      "Sentinel will replace the Minuteman III ICBM. In March 2023 the Air Force fired the first full-scale Sentinel stage-one rocket motor at Northrop Grumman's facility in Promontory. Northrop received $3.5 billion of Utah's $5.9 billion in defense contracts in 2023, and is building a prototype silo in the state.",
      "The program's projected cost rose 81 percent, from $77.7 billion to nearly $141 billion, forcing a Pentagon review. During the restructuring, work paused at a former Peacekeeper launch facility at Hill and a security test site at Dugway. The Air Force now aims for a key milestone decision by the end of 2026 and a test launch in 2027.",
      "Decisions made along the Wasatch Front are read in Moscow and Beijing as signals of American resolve."
    ],
    question: "Do Utahns know what's being built in their backyard, and what it costs?",
    sources: [
      ["U.S. Air Force: Sentinel restructure to complete in 2026", "https://www.af.mil/News/Article-Display/Article/4407679/delivering-deterrence-sentinel-restructure-to-complete-in-2026-initial-capabili/"],
      ["Air & Space Forces: Work halted at Hill and Dugway", "https://www.airandspaceforces.com/air-force-orders-halt-some-work-sentinel-icbm/"],
      ["Defense One: Promontory test fire and work pause", "https://www.defenseone.com/defense-systems/2025/02/air-force-halted-work-parts-new-icbm-program/402897/"],
      ["Air & Space Forces: Restructure brings more capability faster", "https://www.airandspaceforces.com/sentinel-icbm-restructure-more-capability-faster"],
      ["Gardner Institute: Utah's defense industry", "https://gardner.utah.edu/news/utahs-defense-industry-contributed-173000-jobs-and-22-2-billion-in-state-gdp-in-2023"]
    ]
  },
  {
    id: "tooele", pillar: "hard", site: "tooele", countries: [],
    title: "Tooele: Keeping a Treaty Promise",
    dek: "Utah stored nearly half of America's chemical weapons, then destroyed them.",
    body: [
      "Tooele Ordnance Depot opened in 1942. Its south area, later Deseret Chemical Depot, stored chemical munitions from World War II on and eventually held about 44 percent of the U.S. chemical stockpile.",
      "Under the Chemical Weapons Convention, the Army began destroying it in 1996. On January 21, 2012, workers finished the last of it, within the treaty's extended deadline. The depot closed in 2013 and its land returned to Tooele Army Depot.",
      "Today the depot handles ammunition logistics from production to destruction. Its biggest diplomatic contribution may be what it got rid of: proof that the U.S. kept its word on one of the world's most important arms-control treaties."
    ],
    question: "",
    sources: [
      ["U.S. Army: CMA completes destruction at Deseret", "https://www.army.mil/article/73089/agency_completes_mission_to_destroy_chemical_weapons"],
      ["Wikipedia: Tooele Chemical Agent Disposal Facility", "https://en.wikipedia.org/wiki/Tooele_Chemical_Agent_Disposal_Facility"],
      ["U.S. Army: Tooele Army Depot", "https://www.army.mil/TooeleArmyDepot"],
      ["U.S. Army: TEAD-South after closure", "https://www.army.mil/article/169671/tooele_army_depot_south_to_destroy_recovered_munitions"]
    ]
  },
  {
    id: "linguists", pillar: "hard", site: "draper-guard", countries: ["364", "410", "320"],
    title: "The Tower of Babel in Draper",
    dek: "Why the Pentagon's only linguist brigade is in Utah.",
    body: [
      "In 1960 the Army created the 142nd Military Intelligence linguist company in Utah specifically to recruit returned missionaries. Its first 90 members spoke 14 languages, and about 95 percent had served missions. Their vocabulary leaned more toward faith than artillery at first.",
      "In 1988 the unit grew into the 300th Military Intelligence Brigade, still the only linguist brigade in the Department of Defense. It now has more than 2,000 soldiers across six states, with skills in more than 50 languages, deploying to about a dozen countries a year. During COVID and the 2020 earthquakes, its linguists translated public messages into a dozen languages for Utahns.",
      "The Church says it has no role in the brigade. It doesn't need one: the missionary pipeline does the recruiting."
    ],
    question: "What does it mean for a church's volunteers to become a national intelligence asset?",
    sources: [
      ["Deseret News: Military intelligence battalion marks 50th (2010)", "https://www.deseret.com/2010/2/28/20099060/utah-guard-s-military-intelligence-battalion-marks-50th"],
      ["Deseret News: Linguistics brigade will reside in Draper (1988)", "https://www.deseret.com/1988/4/10/18763003/the-word-is-out-linguistics-brigade-of-national-guard-will-reside-in-draper"],
      ["Utah National Guard: 300th MI Brigade", "https://ut.ng.mil/ABOUT/Units/300th-Military-Intelligence-Brigade"],
      ["Utah National Guard: Breaking the language barrier", "https://ut.ng.mil/NEWS/Article/1882489/breaking-the-language-barrier"],
      ["National Guard: Linguists overcome language gap during pandemic", "https://www.nationalguard.mil/News/Article/2140477/utah-guard-linguists-overcome-language-gap-during-pandemic/"]
    ]
  },
  {
    id: "morocco-paradox", pillar: "hard", site: "draper-guard", countries: ["504"],
    title: "The Morocco Paradox",
    dek: "One of America's most religiously uniform states built a lasting military bond with a Muslim kingdom.",
    body: [
      "Utah's National Guard joined Morocco in the Defense Department's State Partnership Program in 2003. A year later the U.S. named Morocco a major non-NATO ally. Two decades on, the Guard calls it a model partnership.",
      "Its showcase is African Lion, U.S. Africa Command's largest exercise. In 2021, 253 Utah Guard members joined 7,800 troops from ten nations. Each year Utah medics set up field clinics alongside Moroccan forces, treating thousands of rural residents for medical, dental and veterinary needs, most recently at El Faid in spring 2026. The partnership now also brings Moroccan and Utah civilian and academic leaders together, plus a youth exchange.",
      "Respectful engagement with other faiths, practiced in congregations across Utah, turns out to be a strategic asset."
    ],
    question: "What happens to the partnership if federal budgets cut the State Partnership Program?",
    sources: [
      ["National Guard: Utah joins African Lion (2022)", "https://www.nationalguard.mil/News/Article-View/Article/3073046/utah-national-guard-joins-african-lion-exercise-in-morocco/"],
      ["Air National Guard: African Lion 21", "https://www.ang.af.mil/Media/Article-Display/Article/2663977/african-lion-national-guard-supports-continents-largest-military-exercise/"],
      ["Utah National Guard: Humanitarian mission media invite (2024)", "https://ut.ng.mil/NEWS/Article/3763776/utah-national-guard-to-participate-in-humanitarian-medical-mission-in-morocco-m"],
      ["National Guard: Medical care in African Lion 26", "https://www.nationalguard.mil/News/State-Partnership-Program/Article/4495897/utah-guard-morocco-partners-provide-medical-care-in-african-lion/"],
      ["Utah National Guard: State Partnership Program", "https://guard.utah.gov/spp"]
    ]
  },
  {
    id: "sdl", pillar: "hard", site: "usu", countries: [],
    title: "Eyes in Orbit",
    dek: "Logan builds the sensors that help America watch the sky.",
    body: [
      "USU's Space Dynamics Laboratory traces back to 1959, when the Air Force awarded its first contract. During the Cold War its infrared sensor research fed into missile detection and early warning. The lab took its current form in 1982, and in 1996 became one of the Defense Department's original six University Affiliated Research Centers.",
      "Today about 1,400 people work there. SDL has built sensors for more than 430 payloads, including the Missile Defense Agency's Midcourse Space Experiment and a subsystem for the James Webb Space Telescope. Each year small-satellite builders from around the world come to Logan for the field's largest conference."
    ],
    question: "",
    sources: [
      ["SDL: History", "https://www.sdl.usu.edu/company/history/"],
      ["Utah State Magazine: SDL has shaped space exploration", "https://utahstatemagazine.usu.edu/?p=12248"],
      ["USU: SDL's new DoD sponsorship", "https://www.usu.edu/today/story/space-dynamics-lab-receives-new-department-of-defense-sponsorship"],
      ["SpaceNews: Logan and the small-satellite world", "https://spacenews.com/?p=15883"]
    ]
  },
  {
    id: "copper", pillar: "hard", site: "kennecott", countries: [],
    title: "The Copper Key",
    dek: "Bingham Canyon is a strategic asset hiding in plain sight from Salt Lake City.",
    body: [
      "Kennecott has mined Bingham Canyon since 1903. It runs one of only two copper smelters in the United States, and in 2022 it became one of only two U.S. producers of tellurium, a byproduct used in thin-film solar panels. Washington classes both copper and tellurium as critical minerals.",
      "The tellurium circuit produces about 20 tons a year, refined by 5N Plus and supplied largely to First Solar. Rio Tinto has also opened underground mining that reached full production in 2025.",
      "In a contest over the supply chains for electrification, a mine visible from downtown Salt Lake is part of America's leverage."
    ],
    question: "",
    sources: [
      ["Rio Tinto: Kennecott", "https://www.riotinto.com/en/Operations/us/kennecott"],
      ["Ames Laboratory: Tellurium at Kennecott", "https://www.ameslab.gov/node/1476"],
      ["Rio Tinto via SEC: Tellurium production begins", "https://www.sec.gov/Archives/edgar/data/863064/000162828022015867/ex06d11kennecotttelluriummr.htm"]
    ]
  },
  {
    id: "white-mesa", pillar: "hard", site: "white-mesa", countries: ["233"],
    title: "The Nuclear Crossroads at White Mesa",
    dek: "America's last conventional uranium mill also processes foreign material and rare earths.",
    body: [
      "The White Mesa Mill near Blanding is the only operating conventional uranium mill in the U.S. Besides ore, its owner, Energy Fuels, accepts alternate feed: other uranium-bearing material, including about 2,000 tonnes arranged in 2020 from the Silmet rare-earth plant in Sillamäe, Estonia.",
      "The trade runs both ways. The mill has exported rare earth concentrate to Estonia for separation, and now produces neodymium-praseodymium oxide itself, part of the U.S. push to reduce dependence on China.",
      "The Ute Mountain Ute community of White Mesa, a few miles south, has long called for the mill to close. That makes rural San Juan County a central node in global supply chains, and in the argument over who bears their costs."
    ],
    question: "Who decides what rural Utah accepts on the world's behalf?",
    sources: [
      ["MIT Climate Portal: Utah's last conventional uranium mill", "https://climate.mit.edu/posts/utah-has-last-conventional-uranium-mill-country-what-does-it-do"],
      ["Salt Lake Tribune: Estonia material", "https://sltrib.com/news/2020/06/16/estonia-doesnt-want-cant"],
      ["Salt Lake Tribune: Rare earths to Estonia", "https://www.sltrib.com/news/2021/03/22/now-utah-uranium-mill/"],
      ["World Nuclear Association: US uranium mining", "https://world-nuclear.org/information-library/country-profiles/countries-t-z/us-uranium-mining.aspx"],
      ["Energy Fuels: White Mesa Mill", "https://energyfuels.com/white-mesa-mill"]
    ]
  },
  {
    id: "afghan", pillar: "hard", site: "camp-williams", countries: ["004"],
    title: "The Afghan Simulacrum",
    dek: "Utah's terrain stood in for the Hindu Kush.",
    body: [
      "Camp Williams, 25 miles south of Salt Lake City, offers desert, winter and mountain training, and during the war it built a simulated Afghan village to prepare soldiers for deployment.",
      "It's also home to the 19th Special Forces Group, one of two National Guard Special Forces groups, which trains in the camp's mountains. In 2017 Staff Sgt. Aaron Butler of the group's 1st Battalion was killed in combat in Afghanistan; the group's headquarters now bears his name.",
      "Geography is a strategic asset. Utah's deserts and peaks let America rehearse wars far from home."
    ],
    question: "",
    sources: [
      ["National Guard: Utah's mountains help prepare troops for Afghanistan", "https://www.nationalguard.mil/News/Article-View/Article/574278/utah-guard-soldiers-mountains-help-prepare-troops-for-afghanistan"],
      ["Utah National Guard: Units", "https://guard.utah.gov/units/"],
      ["Wikipedia: 19th Special Forces Group", "https://en.wikipedia.org/wiki/19th_Special_Forces_Group"],
      ["Utah National Guard: 2017 annual report", "https://guard.utah.gov/wp-content/uploads/2017-Annual-Report-updated.pdf"]
    ]
  },
  {
    id: "fort-douglas", pillar: "hard", site: "fort-douglas", countries: ["608", "380", "276"],
    title: "Fort Douglas: From Manila to Prisoners of War",
    dek: "A Civil War post above Salt Lake City that kept pulling Utah into the world's wars.",
    body: [
      "Fort Douglas was founded in 1862. On May 9, 1898, the Utah Light Artillery mustered into federal service there and shipped out for the Philippines, where its batteries helped capture Manila and fought on through the Philippine-American War.",
      "In both world wars the fort held prisoners. During World War II Utah held about 15,000 POWs, mostly German and Italian, in a dozen camps; Fort Douglas took the uncooperative ones. Its cemetery holds 21 German, 12 Italian and one Japanese prisoner from that war.",
      "Those graves are a small, permanent diplomatic presence: foreign soldiers buried in Utah soil, visited by their countries' representatives."
    ],
    question: "How should Utah remember enemies who died here?",
    sources: [
      ["Utah History to Go: Fort Douglas", "https://historytogo.utah.gov/historic-fort-douglas/"],
      ["National Guard: The Utah Light Artillery", "https://www.nationalguard.mil/Resources/Image-Gallery/Historical-Paintings/Heritage-Series/Utah-Light-Artillery"],
      ["Wikipedia: Prisoners of war in Utah during WWII", "https://en.wikipedia.org/wiki/Prisoners_of_war_in_Utah_during_World_War_II"],
      ["Utah Historical Quarterly: German and Italian POWs (1971)", "https://issuu.com/utah10/docs/uhq_volume39_1971_number1/s/109662"]
    ]
  },

  // ================= ECONOMIC =================
  {
    id: "brine-shrimp", pillar: "econ", site: "gsl", countries: ["764", "156", "360", "218", "704", "860"],
    title: "The Brine Shrimp Barometer",
    dek: "Shrimp farms half a world away watch the Great Salt Lake's water level.",
    body: [
      "The Great Salt Lake is the world's largest source of brine shrimp cysts, supplying about 40 percent of the global market. Harvest began in 1950, and by the 1980s farmers discovered the cysts were ideal food for farmed shrimp and fish. Most go to hatcheries in Asia and Latin America; a 1999 state study found about 80 percent went to Thailand, China, Indonesia and Ecuador.",
      "An industry of about 170 Utahns supports an estimated 10 million metric tons of seafood, much of it from small family farms. In 2022, record-low lake levels nearly collapsed the shrimp population. Uzbekistan's Aral Sea harvesters, working by hand in brutal winters, are the main alternative.",
      "That turns Utah's water votes into international food security decisions, made by legislators who may never think of them that way."
    ],
    question: "Should Utah's water policy account for food security abroad?",
    sources: [
      ["Salt Lake Tribune: Who will feed the world if the Great Salt Lake collapses?", "https://sltrib.com/news/environment/2024/01/22/who-will-feed-world-if-great-salt"],
      ["Standard-Examiner: The world needs to feed 10 billion people", "https://www.standard.net/news/environment/2023/dec/09/the-world-needs-to-feed-10-billion-people-the-great-salt-lake-could-teach-us-how/"],
      ["Deseret News: A critical international industry", "https://www.deseret.com/utah/2023/12/9/23989720/saving-great-salt-lake-important-for-a-critical-international-industry-harvesting-brine-shrimp/"],
      ["Utah DWR: Brine shrimp harvests", "https://wildlife.utah.gov/gslep/industries/brine-shrimp-harvests.html"],
      ["Utah library: GSL economic study (1999)", "https://collections.lib.utah.edu/details?id=1141125"]
    ]
  },
  {
    id: "goldman", pillar: "econ", site: "downtown", countries: ["076"],
    title: "Wall Street of the West",
    dek: "A charter quirk made Utah the home of almost all of America's industrial banks.",
    body: [
      "Utah's industrial banks, also called industrial loan companies, can be owned by commercial firms, which ordinary bank-holding rules mostly forbid. In 2019 Utah's 14 industrial banks held $140.6 billion in assets, 93.5 percent of the national total. BMW and Pitney Bowes own Utah banks, and Goldman Sachs and American Express began here as industrial banks.",
      "Goldman opened a small Salt Lake office in 2000. It grew into the firm's second-largest U.S. office and fourth-largest in the world. When Hurricane Sandy hit New York in 2012, executives said Salt Lake kept the firm running. Portuguese-speaking returned missionaries helped build software for Goldman's push into Brazil's private wealth market.",
      "A regulatory quirk turned a landlocked state into a node in global finance."
    ],
    question: "",
    sources: [
      ["Gardner Institute: Utah dominates industrial banking", "https://gardner.utah.edu/?p=20368"],
      ["Gardner Institute: Goldman Sachs in Salt Lake City", "https://gardner.utah.edu/?p=12035"],
      ["Salt Lake Tribune: Goldman's Salt Lake office", "https://www.sltrib.com/sltrib/money/56759646-79/goldman-lake-salt-office.html.csp"]
    ]
  },
  {
    id: "inland-port", pillar: "econ", site: "inland-port", countries: ["156", "410", "392"],
    title: "The Inland Empire",
    dek: "Utah is trying to become a port without a coast.",
    body: [
      "The Legislature created the Utah Inland Port Authority in 2018. It began with Salt Lake City's Northwest Quadrant and now spans 13 project areas in 16 counties, using tax increment financing and rail investment to pull logistics inland. BNSF opened an intermodal facility near the airport with Patriot Rail and the port authority.",
      "The idea is to let goods clear between Pacific ports and the interior here, giving Utah its own leverage with Asian trading partners.",
      "The opposition is substantive: residents keep raising water, air quality, the Great Salt Lake's wetlands and diverting future tax revenue at board meetings."
    ],
    question: "Can the port win its diplomatic upside without making the west side pay for it?",
    sources: [
      ["UIPA: 2025 Annual Report", "https://le.utah.gov/interim/2025/pdf/00004521.pdf"],
      ["UIPA board minutes, May 2025", "https://www.utah.gov/pmn/files/1314589.pdf"],
      ["UIPA: 2026 legislative presentation", "https://le.utah.gov/interim/2026/pdf/00003641.pdf"],
      ["UIPA board minutes, December 2025", "https://www.utah.gov/pmn/files/1371737.pdf"]
    ]
  },
  {
    id: "alfalfa", pillar: "econ", site: "millard", countries: ["156"],
    title: "Exporting Our Water?",
    dek: "Alfalfa uses most of Utah's water. Some of it ships to China, but less than people think.",
    body: [
      "Alfalfa and other hay take about 68 percent of the 5.1 million acre-feet of water Utah diverts each year, according to University of Utah economist Gabriel Lozada's research; a ton of alfalfa can take about 450,000 gallons. Utah exported $126 million of alfalfa in 2020, and by Lozada's estimate about two-thirds of that year's hay exports went to China.",
      "The full picture is more complicated. A 2025 study led by Brian Richter found about a third of cattle feed grown in the Great Salt Lake basin stays there; the rest goes to Idaho, California and overseas, mainly China and Saudi Arabia. Gov. Cox defends exports as a lifeline for rural Utah, and a 2026 Tribune analysis cautioned against making alfalfa the lake's only villain.",
      "Still, every bale shipped across the Pacific carries water Utah can't get back."
    ],
    question: "Should water-scarce states put conditions on exporting water-heavy crops?",
    sources: [
      ["Salt Lake Tribune: One crop uses more than half of Utah's water", "https://www.sltrib.com/news/environment/2022/11/24/one-crop-uses-more-than-half/"],
      ["Salt Lake Tribune: Should Utah be exporting its hay?", "https://sltrib.com/news/environment/2023/03/16/should-utah-be-exporting-its"],
      ["Lozada: Agricultural water use, hay and Utah's water future", "https://content.csbs.utah.edu/~lozada/Research/UtahAgWaterUseHay.docx"],
      ["UPR: Cutting back on alfalfa is essential, study finds", "https://www.upr.org/utah-news/2025-01-07/cutting-back-on-alfalfa-and-hay-crops-is-essential-to-helping-great-salt-lake-study-finds"],
      ["Salt Lake Tribune: Is Utah really exporting most of its alfalfa? (2026)", "https://sltrib.com/news/environment/2026/09/19/is-utah-drying-up-great-salt-lake"]
    ]
  },
  {
    id: "asia-campus", pillar: "econ", site: "uofu", countries: ["410", "156"],
    title: "Seoul Mates",
    dek: "The University of Utah opened a campus in Korea with 13 students. Ten years later it had more than 600.",
    body: [
      "On September 1, 2014, after six years of negotiation, the University of Utah opened its Asia Campus in Songdo, Incheon, as a founding member of the Incheon Global Campus alongside Ghent, George Mason and Stony Brook. Korea's government has put about $1 billion into the campus.",
      "It began with 13 students and three majors. By fall 2024, 620 students were enrolled in nine majors. Students spend about three years in Incheon and one in Salt Lake City and earn the same U degree. In May 2026 the campus graduated 135 students from seven countries.",
      "World Trade Center Utah and the governor's economic office have opened a business office at the campus. Its alumni carry Utah degrees into Korean, Chinese and wider Asian business and government."
    ],
    question: "Does the U have a deliberate strategy to cultivate that alumni network?",
    sources: [
      ["University of Utah Global: Asia Campus at 10", "https://global.utah.edu/?p=9894"],
      ["University of Utah: Asia Campus celebrates 10 years", "https://attheu.utah.edu/?p=106971"],
      ["University of Utah Global: Class of 2026", "https://www.global.utah.edu/?p=11642"],
      ["University of Utah Academic Affairs: Opening the Asia Campus", "https://academic-affairs.utah.edu/?p=8520"]
    ]
  },
  {
    id: "sister-cities", pillar: "econ", site: "downtown", countries: ["392", "158", "804", "643", "380", "604", "608"],
    title: "The Sister City Economy",
    dek: "Six active sister cities, one new rule about forced labor, and a lot of postcards.",
    body: [
      "Salt Lake City's first sister city was Matsumoto, Japan, more than 65 years ago. Today it has six active relationships: Matsumoto, Keelung (Taiwan), Chernivtsi (Ukraine), Izhevsk (Russia), Torino (Italy) and Trujillo (Peru). Board minutes in 2025 show the Izhevsk relationship has gone quiet, while Matsumoto keeps exchanging visits and the Torino relationship focuses on Olympic legacy.",
      "The city has also added a new rule: any proposed sister city must affirm that it has no businesses using forced labor.",
      "Some sister cities are ceremonial and others are real economic and civic engines. An honest accounting tells the difference."
    ],
    question: "What is Utah's real return on a sister city, and when should one be retired?",
    sources: [
      ["Salt Lake City: Sister Cities program", "https://www.slc.gov/ed/sister-cities-program"],
      ["Salt Lake City: Join the Sister Cities Board", "https://www.slc.gov/ed/?p=7189"],
      ["Salt Lake City Sister Cities: Happenings", "https://sistercities.slc.gov/happenings/"],
      ["SLC Sister Cities Advisory Board minutes, May 2025", "https://www.utah.gov/pmn/files/1295081.pdf"],
      ["SLC Sister Cities board notes on forced labor rule (2024)", "https://www.utah.gov/pmn/files/1106627.pdf"]
    ]
  },
  {
    id: "cyber", pillar: "econ", site: "lehi", countries: ["804"],
    title: "Silicon Slopes, Global Stakes",
    dek: "Utah's tech boom is turning toward defense, and toward Ukraine.",
    body: [
      "Utah's defense industry supported about 173,700 jobs and $22.2 billion in state GDP in 2023, the Gardner Institute found. Of $5.9 billion in defense contracts, 88 percent went to ten contractors, led by Northrop Grumman.",
      "A newer layer is growing around them. The 47G consortium of aerospace, defense and cyber companies says Utah firms had sold more than $100 million in technology to Ukraine since the war began. Startups are choosing Utah for defense work, and the state's tech economy is moving beyond software into hardware, energy and aerospace.",
      "Silicon Slopes is no longer just consumer apps. Some of it now runs on the front lines of other countries' wars."
    ],
    question: "",
    sources: [
      ["Gardner Institute: Utah's defense industry", "https://gardner.utah.edu/news/utahs-defense-industry-contributed-173000-jobs-and-22-2-billion-in-state-gdp-in-2023"],
      ["KSL: US and Utah in strategic uncertainty", "https://www.ksl.com/article/51163796/us-and-utah-are-in-a-moment-of-strategic-uncertainty-defense-experts-say"],
      ["Salt Lake Tribune: Why defense startups choose Utah", "https://www.sltrib.com/news/2026/07/08/why-utah-is-headquarters-some/"],
      ["KSL: Beyond Silicon Slopes", "https://www.ksl.com/article/51628831/beyond-silicon-slopes-utahs-next-tech-boom-is-getting-physical"]
    ]
  },
  {
    id: "microlending", pillar: "econ", site: "byu", countries: ["608", "288", "604", "484", "320", "222"],
    title: "Microlending to the World",
    dek: "A BYU professor helped turn microcredit into a Utah export.",
    body: [
      "Warner Woodworth started sending BYU students on microcredit internships in 1989; by 2002 he had sent more than 300. He helped found Enterprise Mentors (in the Philippines in 1990), Unitus, HELP International and, with his wife, the Academy for Creating Enterprise in the Philippines in 1999. BYU offered what he called the first university course on microcredit and published a Journal of Microfinance.",
      "Woodworth befriended Grameen Bank founder Muhammad Yunus in the early 1990s, and BYU became the first major U.S. university to host him. Woodworth later described one network with about 600 employees in a dozen offices from the Philippines to Ghana, Peru, Mexico, Guatemala and El Salvador.",
      "The \"Utah model\" leans on self-reliance over handouts, a philosophy with deep roots in the state's church welfare system."
    ],
    question: "Does microcredit lift people out of poverty, or mainly move debt around?",
    sources: [
      ["Wikipedia: Warner P. Woodworth", "https://en.wikipedia.org/wiki/Warner_P._Woodworth"],
      ["BYU Marriott: Microenterprise education", "https://marriott.byu.edu/magazine/faculty-research/microenterprise-education"],
      ["Daily Universe (2002): Microfinance interns", "https://universe.byu.edu/2002/01/22/microfinance-interns-provide-financial-services/"],
      ["Daily Universe (2012): The class that saves the world", "https://universe.byu.edu/2012/01/11/class-that-saves-the-world"],
      ["UVU: Woodworth, Ending Poverty and Inequality", "https://www.uvu.edu/global/docs/wim22/sdg1/sdg1-woodworth.pdf"]
    ]
  },
  {
    id: "mlm", pillar: "econ", site: "mlm", countries: ["156", "410", "392"],
    title: "The Direct Sales Diaspora",
    dek: "Provo exports a business model as much as a product.",
    body: [
      "Nu Skin, based in Provo, sells in about 50 markets. In 2021 it reported $2.7 billion in revenue, about 20 percent from the U.S. and about 21 percent from mainland China. By 2023 roughly three-quarters of its revenue came from outside the U.S.",
      "China shows the risk. It allows direct selling under strict rules and bans pyramid selling. Nu Skin was fined there in 2014, and its mainland China customer count fell from about 381,000 to 203,000 between 2020 and 2022.",
      "Companies like Nu Skin export a particular version of American entrepreneurship, one that reshapes how people earn a living across Asia and beyond."
    ],
    question: "Is it opportunity, extraction, or both?",
    sources: [
      ["Nu Skin 2021 10-K (SEC)", "https://sec.gov/Archives/edgar/data/1021561/000114036122005656/brhc10033829_10k.htm"],
      ["Nu Skin 2023 10-K (SEC)", "https://sec.gov/Archives/edgar/data/1021561/000114036124008111/ef20015265_10k.htm"],
      ["Nu Skin 2022 10-K (SEC)", "https://sec.gov/Archives/edgar/data/1021561/000114036123007348/brhc10046901_10k.htm"],
      ["Fortune: Nu Skin and China (2014)", "https://fortune.com/2014/08/06/nu-skin-china"]
    ]
  },

  // ================= PEOPLE =================
  {
    id: "huntsman-sr", pillar: "people", site: "uofu", countries: ["051", "643"],
    title: "Jon M. Huntsman Sr.",
    dek: "Industrialist. After Armenia's 1988 earthquake, he kept coming back for 25 years.",
    body: [
      "Jon Huntsman Sr. grew up poor and built Huntsman Corporation into a global chemical company. In December 1988 a 6.9-magnitude earthquake killed about 25,000 people in Soviet Armenia. Huntsman was among the first outsiders to commit for the long haul.",
      "He financed a concrete plant in Yerevan so Armenians could build sturdier homes, then a roofing plant, apartments and a school in Gyumri. At the plant's 1991 dedication, with Armenia still part of the Soviet Union, he said he supported Armenian independence. His family made 46 trips over 25 years and gave about $50 million. Armenia awarded him its Medal of Honor, and his 2007 gift to Utah State University included scholarships for Armenian students.",
      "He showed how one Utahn's private diplomacy can outlast governments."
    ],
    question: "",
    sources: [
      ["CivilNet: Huntsman's aid to Armenia", "https://www.civilnet.am/en/?p=383959"],
      ["Philanthropy Roundtable: Armenia after the earthquake", "https://www.philanthropyroundtable.org/almanac/a-cool-billion-after-armenia-s-earthquake/"],
      ["Salt Lake Tribune: 1991 trip to Russia and Armenia", "https://www.sltrib.com/religion/local/2018/02/02/historic-1991-trip-to-russia-and-armenia-with-two-mormon-apostles-showed-huntsman-as-a-man-of-business-diplomacy-philanthropy-and-faith"],
      ["Penn Almanac: Jon M. Huntsman Sr.", "https://almanac.upenn.edu/articles/jon-m-huntsman-sr-trustee"],
      ["USU: Huntsmans give nearly $26 million", "https://www.usu.edu/today/story/huntsmans-give-nearly-26-million-to-utah-state-university"]
    ]
  },
  {
    id: "huntsman-jr", pillar: "people", site: "capitol", countries: ["158", "702", "156", "643"],
    title: "Jon Huntsman Jr.",
    dek: "Missionary, governor, and the only American to lead embassies in both China and Russia.",
    body: [
      "As a young missionary in Taiwan, Jon Huntsman Jr. became fluent in Mandarin and Taiwanese Hokkien. He later credited the mission with setting his course. At 32, President George H.W. Bush made him ambassador to Singapore.",
      "He went on to serve as deputy U.S. trade representative, governor of Utah from 2005 to 2009 (signing the law that created dual language immersion), ambassador to China from 2009 to 2011 under President Obama, and ambassador to Russia from 2017 to 2019 under President Trump. He was confirmed unanimously all four times.",
      "His career is the missionary-to-diplomat pipeline in one life."
    ],
    question: "",
    sources: [
      ["Britannica: Jon Huntsman Jr.", "https://www.britannica.com/biography/Jon-Huntsman-Jr"],
      ["Wikipedia: Jon Huntsman Jr.", "https://en.wikipedia.org/wiki/Jon_Huntsman_Jr."],
      ["FPRI: Jon M. Huntsman", "https://www.fpri.org/contributor/jon-m-huntsman/"],
      ["ADST oral history: Ambassador Huntsman", "https://adst.org/OH%20TOCs/Huntsman,%20Jon%20M.%20Jr.%20toc.pdf"],
      ["Daily Universe: Huntsman signed the DLI law", "https://universe.byu.edu/?p=551394"]
    ]
  },
  {
    id: "kennedy", pillar: "people", site: "byu", countries: ["620", "616", "056", "826"],
    title: "David M. Kennedy",
    dek: "Treasury secretary, NATO ambassador, then a 16-year diplomat for his church.",
    body: [
      "David M. Kennedy served a mission in Liverpool, rose to chair Continental Illinois bank, and became Richard Nixon's Treasury secretary in 1969. He was then ambassador-at-large and U.S. ambassador to NATO.",
      "In 1974 the Church named him its special representative to foreign governments, a post with no precedent. He spent 16 years negotiating for legal recognition and missionary visas. Asked by President Spencer W. Kimball to get the Church recognized in Portugal, he secured it by decree of the country's new government that year; Poland followed.",
      "BYU named its center for international studies after him in 1983, and it still carries his name."
    ],
    question: "",
    sources: [
      ["Wikipedia: David M. Kennedy", "https://en.wikipedia.org/wiki/David_M._Kennedy_(politician)"],
      ["Office of the Historian: David Matthew Kennedy", "https://history.state.gov/departmenthistory/people/kennedy-david-matthew"],
      ["Ensign: Ambassador for the Kingdom (1986)", "https://churchofjesuschrist.org/study/ensign/1986/06/david-m-kennedy-ambassador-for-the-kingdom"],
      ["BYU RSC: Events of the Kimball administration", "https://rsc.byu.edu/firm-foundation/events-changes-during-administration-spencer-w-kimball"],
      ["Saints, Vol. 4: United as a Family", "https://churchofjesuschrist.org/study/history/saints-v4/part-2/19-united-as-a-family"]
    ]
  },
  {
    id: "benson", pillar: "people", site: "welfare-square", countries: ["276", "616", "528", "203"],
    title: "Ezra Taft Benson",
    dek: "In 1946 an apostle and farmer took Utah's welfare supplies into a ruined Europe.",
    body: [
      "In January 1946 the Church sent Ezra Taft Benson, then an apostle, to reopen its missions in Europe and get relief to members there. Over eleven months he traveled about 61,000 miles and oversaw some two thousand tons of food, clothing and bedding from the Church welfare system.",
      "He was the first American civilian authorized to travel through all four occupied zones of Germany. That August he reached a village in former East Prussia, now Poland, where members were barely surviving. He also encouraged Dutch members to grow their own relief crops.",
      "Benson later served as President Eisenhower's agriculture secretary and as president of the Church. The 1946 mission showed what Utah's welfare system could do as foreign aid."
    ],
    question: "",
    sources: [
      ["Saints, Vol. 3: Brothers and Sisters", "https://www.churchofjesuschrist.org/study/history/saints-v3/part-4/32-brothers-and-sisters?lang=eng"],
      ["Wikipedia: Ezra Taft Benson", "https://en.wikipedia.org/wiki/Ezra_Taft_Benson"],
      ["Church History in the Fulness of Times: Postwar Recovery", "https://churchofjesuschrist.org/study/manual/church-history-in-the-fulness-of-times/chapter-forty-one"],
      ["BYU Studies: War and peace and Dutch potatoes", "https://byustudies.byu.edu/online-book/my-fellow-servants-essays-on-the-history-of-the-priesthood/war-and-peace-and-dutch-potatoes"]
    ]
  },
  {
    id: "monson", pillar: "people", site: "temple-square", countries: ["276"],
    title: "Thomas S. Monson",
    dek: "Twenty years of patient talks with a communist government.",
    body: [
      "Starting in the late 1960s, Thomas S. Monson spent about two decades visiting and negotiating with East German officials on behalf of the Church's isolated members there. Because the government wouldn't let its citizens travel, officials eventually suggested building a temple inside the country.",
      "Monson broke ground in Freiberg on April 23, 1983, with East German officials invited, and the temple was dedicated in June 1985. On October 28, 1988, Erich Honecker told him the Church's requests were approved, including permission for missionaries. The first ones crossed the border in March 1989, months before the Berlin Wall fell.",
      "It's a case study in patience as a diplomatic method."
    ],
    question: "",
    sources: [
      ["Dialogue: How missionaries entered East Germany", "https://www.dialoguejournal.com/?p=10254"],
      ["Ensign: German Democratic Republic to welcome missionary work (1989)", "https://churchofjesuschrist.org/study/ensign/1989/01/news-of-the-church/german-democratic-republic-to-welcome-missionary-work?lang=eng"],
      ["Church News: Freiberg Germany Temple", "https://www.thechurchnews.com/almanac/temples/freiberg-germany/"],
      ["Wikipedia: Freiberg Germany Temple", "https://en.wikipedia.org/wiki/Freiberg_Germany_Temple"]
    ]
  },
  {
    id: "eubank", pillar: "people", site: "welfare-square", countries: ["756", "400"],
    title: "Sharon Eubank",
    dek: "She runs the humanitarian arm of a global church from Salt Lake City.",
    body: [
      "Sharon Eubank joined the Church's welfare department in 1998, helped set up employment offices in Africa and Europe, and redesigned its wheelchair program. In 2008 she became regional director for the Middle East and North Africa, and in 2011 she was named worldwide director of what is now Latter-day Saint Charities.",
      "From 2017 to 2022 she also served in the general presidency of the Relief Society, a women's organization with millions of members. She has spoken at the United Nations in Geneva on refugees and religious discrimination, and now directs the Church's Humanitarian Services.",
      "In 2025, as Washington cut foreign aid, she argued that ordinary people would have to fill more of the gap."
    ],
    question: "",
    sources: [
      ["Wikipedia: Sharon Eubank", "https://en.wikipedia.org/wiki/Sharon_Eubank"],
      ["ICLRS: Sharon Eubank", "https://www.iclrs.org/sharon-eubank"],
      ["Church News: Eubank speaks at UN summit (2019)", "https://churchofjesuschrist.org/church/news/sister-sharon-eubank-speaks-at-un-summit-on-helping-refugees-preventing-religious-discrimination?lang=eng"],
      ["Salt Lake Tribune: Jana Riess interviews Eubank (2025)", "https://www.sltrib.com/religion/2025/09/16/qa-with-sharon-eubank-director-lds/"]
    ]
  },
  {
    id: "cannon", pillar: "people", site: "temple-square", countries: [],
    title: "George Q. Cannon",
    dek: "A 23-year-old missionary who started Utah's ties to the Pacific.",
    body: [
      "In December 1850, ten young Latter-day Saint missionaries arrived in Honolulu, then capital of an independent kingdom. George Q. Cannon, not quite 24, soon realized he could do little by preaching only to the island's white residents, and set out to learn Hawaiian.",
      "With Hawaiian convert Jonathan Nāpela, he translated the Book of Mormon into Hawaiian, finishing in 1853; it was printed in 1855, the book's first translation into a non-European language. Cannon later became an apostle and a counselor in the Church's First Presidency.",
      "His mission began a 175-year relationship between Utah and Polynesia that now shapes the state's population."
    ],
    question: "",
    sources: [
      ["BYU RSC: The ten pioneering missionaries of the Sandwich Islands", "https://rsc.byu.edu/go-ye-all-world/ten-pioneering-missionaries-sandwich-islands-1850-54"],
      ["Church History: Hawai‘i overview", "https://churchofjesuschrist.org/study/history/global-histories/hawaii/hi-overview"],
      ["Church History: Hawai‘i chronology", "https://churchofjesuschrist.org/study/history/global-histories/hawaii/hi-chronology"],
      ["BYU RSC: George Q. Cannon in Hawai‘i", "https://rsc.byu.edu/pioneers-pacific/george-q-cannon-hawaii-1850-54-relationship-challenges-young-missionary"]
    ]
  }
];
