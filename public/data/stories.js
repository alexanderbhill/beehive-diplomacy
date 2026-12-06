// Beehive Diplomacy: content
// Every article is researched and sourced. Figures are as reported by the linked sources.
// This file runs in the browser (as a classic script) and in the Cloudflare Worker (as an imported module).

globalThis.BD = {};

BD.reviewed = "December 2026";

// Categories. Each article belongs to exactly one.
BD.pillars = {
  gov:     { name: "State Government & Law", short: "Government", color: "#5FA8E8", desc: "What Utah's legislature, governors, and cities do on their own authority: laws, compacts, sister cities, and hosting the world." },
  defense: { name: "Defense & Security", short: "Defense", color: "#E0704F", desc: "Bases, test ranges, intelligence, and Guard units that tie Utah to allies and adversaries." },
  trade:   { name: "Trade & Resources", short: "Trade", color: "#E9A92E", desc: "Exports, finance, critical minerals, and the supply chains that run through Utah." },
  faith:   { name: "Church & Missionaries", short: "Church", color: "#E8849E", desc: "How a Salt Lake–based church, its missionaries, its choir, and its aid reach other countries." },
  edu:     { name: "Universities & Science", short: "Universities", color: "#A78BFA", desc: "Campuses abroad, research partnerships, language schools, and international standards set in Utah." },
  culture: { name: "Heritage & Culture", short: "Culture", color: "#6CC24A", desc: "Immigrant roots, diasporas, festivals, sport, and the history that shapes how Utah is seen abroad." },
  civic:   { name: "Nonprofits & Citizen Diplomacy", short: "Nonprofits", color: "#D45FD0", desc: "Volunteers, honorary consuls, and Utah-based nonprofits that build relationships without a government title." },
  people:  { name: "People", short: "People", color: "#3FB8AF", desc: "Profiles of Utahns who made a difference abroad." }
};

// Places on the Utah map (approximate lon/lat). `label` is the short name drawn on the map.
BD.sites = [
  { id: "capitol", name: "Utah State Capitol", place: "Salt Lake City", lon: -111.888, lat: 40.777 },
  { id: "temple-square", name: "Temple Square", place: "Salt Lake City", lon: -111.894, lat: 40.770 },
  { id: "welfare-square", name: "Welfare Square", place: "Salt Lake City", lon: -111.917, lat: 40.752 },
  { id: "downtown", name: "Downtown financial district", place: "Salt Lake City", lon: -111.891, lat: 40.762 },
  { id: "greektown", name: "Holy Trinity Cathedral & old Greek Town", label: "Greek Town", place: "Salt Lake City", lon: -111.899, lat: 40.763 },
  { id: "uofu", name: "University of Utah", place: "Salt Lake City", lon: -111.842, lat: 40.765 },
  { id: "fort-douglas", name: "Fort Douglas", place: "Salt Lake City", lon: -111.830, lat: 40.770 },
  { id: "westminster", name: "Utah Global Diplomacy & the Consular Corps", label: "Citizen diplomats", place: "Salt Lake City", lon: -111.855, lat: 40.731 },
  { id: "nonprofits", name: "International nonprofits", place: "Salt Lake Valley", lon: -111.935, lat: 40.610 },
  { id: "inland-port", name: "Utah Inland Port", place: "Northwest Quadrant, SLC", lon: -112.03, lat: 40.76 },
  { id: "west-valley", name: "Pacific Islander community", label: "Pacific Islanders", place: "West Valley & Salt Lake County", lon: -111.99, lat: 40.70 },
  { id: "granite-vault", name: "Granite Mountain Records Vault", label: "Records vault", place: "Little Cottonwood Canyon", lon: -111.763, lat: 40.573 },
  { id: "hill-afb", name: "Hill Air Force Base", label: "Hill AFB", place: "Layton", lon: -111.973, lat: 41.124 },
  { id: "dugway", name: "Dugway Proving Ground", label: "Dugway", place: "Tooele County", lon: -112.93, lat: 40.20 },
  { id: "bluffdale", name: "NSA Utah Data Center", place: "Bluffdale", lon: -111.933, lat: 40.429 },
  { id: "camp-williams", name: "Camp Williams", place: "Bluffdale / Riverton", lon: -111.96, lat: 40.44 },
  { id: "draper-guard", name: "Utah National Guard HQ & 300th MI Brigade", label: "Guard HQ", place: "Draper", lon: -111.86, lat: 40.50 },
  { id: "spor", name: "Spor Mountain beryllium mine", label: "Spor Mountain", place: "Juab County", lon: -113.23, lat: 39.72 },
  { id: "promontory", name: "Promontory", place: "Box Elder County", lon: -112.44, lat: 41.66 },
  { id: "garland", name: "Garland", place: "Box Elder County", lon: -112.161, lat: 41.741 },
  { id: "grantsville", name: "Grantsville", place: "Tooele County", lon: -112.464, lat: 40.600 },
  { id: "tooele", name: "Tooele Army Depot", label: "Tooele", place: "Tooele County", lon: -112.30, lat: 40.53 },
  { id: "kennecott", name: "Bingham Canyon Mine (Kennecott)", label: "Bingham Canyon", place: "Salt Lake County", lon: -112.15, lat: 40.52 },
  { id: "white-mesa", name: "White Mesa Mill", label: "White Mesa", place: "near Blanding", lon: -109.47, lat: 37.49 },
  { id: "topaz", name: "Topaz", place: "near Delta", lon: -112.77, lat: 39.42 },
  { id: "millard", name: "Alfalfa country", label: "Alfalfa country", place: "Millard County & beyond", lon: -112.35, lat: 39.05 },
  { id: "gsl", name: "Great Salt Lake", place: "Northern Utah", lon: -112.55, lat: 41.15 },
  { id: "byu", name: "BYU & the Missionary Training Center", label: "BYU", place: "Provo", lon: -111.649, lat: 40.252 },
  { id: "smoot-house", name: "Reed Smoot House", label: "Smoot House", place: "Provo", lon: -111.655, lat: 40.234 },
  { id: "uvu", name: "Utah Valley University", label: "UVU", place: "Orem", lon: -111.714, lat: 40.278 },
  { id: "mlm", name: "Direct-sales headquarters", place: "Provo", lon: -111.662, lat: 40.226 },
  { id: "lehi", name: "Silicon Slopes", place: "Lehi", lon: -111.89, lat: 40.43 },
  { id: "spanish-fork", name: "Icelandic Monument", label: "Spanish Fork", place: "Spanish Fork", lon: -111.641, lat: 40.105 },
  { id: "midway", name: "Midway", place: "Wasatch County", lon: -111.474, lat: 40.512 },
  { id: "ephraim", name: "Ephraim & “Little Denmark”", label: "Ephraim", place: "Sanpete County", lon: -111.586, lat: 39.360 },
  { id: "usu", name: "Utah State University", label: "USU", place: "Logan", lon: -111.81, lat: 41.745 },
  { id: "park-city", name: "Park City & Utah Olympic Park", label: "Park City", place: "Summit County", lon: -111.498, lat: 40.646 }
];

// Countries keyed by ISO 3166-1 numeric code (matches world-atlas ids). `slug` is derived from the name in app.js.
const T24 = ["Kem C. Gardner Policy Institute: Utah exports in 2024", "https://gardner.utah.edu/news/utah-exported-18-2-billion-of-goods-in-2024-supporting-over-70000-jobs"];
BD.countries = {
  "826": { name: "United Kingdom", flag: "🇬🇧", summary: "Utah's largest export market on paper, mostly because of refined gold, and a Five Eyes partner.", ties: ["$7.9 billion in Utah exports in 2024, about $7.6 billion of it unwrought gold", "Five Eyes intelligence partner", "David M. Kennedy served his mission in Liverpool", "Justice George Sutherland was born in England"], sources: [T24] },
  "124": { name: "Canada", flag: "🇨🇦", summary: "Utah's second-largest goods market and a Five Eyes partner.", ties: ["$1.5 billion in Utah exports in 2024", "Five Eyes intelligence partner", "Canada's honorary consul in Utah focuses on trade and investment"], sources: [T24, ["Utah Consular Corps: Honorary Consul of Canada", "https://utahconsuls.org/news/meetcanada"]] },
  "156": { name: "China", flag: "🇨🇳", summary: "A top-three export market, the main buyer of Utah hay, and the focus of Utah's foreign land-ownership laws.", ties: ["$1.1 billion in Utah exports in 2024", "About two-thirds of Utah's 2020 hay exports went to China", "Utah laws restrict land purchases by entities tied to China's government", "More than 12,000 Chinese workers helped build the railroad that met at Promontory"], sources: [T24] },
  "484": { name: "Mexico", flag: "🇲🇽", summary: "Utah's third-largest trade partner overall, with deep family, faith, and language ties.", ties: ["$1.1 billion in Utah exports in 2024", "Mexico keeps a career consulate in Salt Lake City", "J. Reuben Clark of Grantsville was U.S. ambassador, 1930–1933", "USU's Shingo Prize partnered with Tecnológico de Monterrey"], sources: [T24, ["KSL: Meet the people representing foreign countries in Utah", "https://www.ksl.com/article/50586936/meet-the-people-representing-foreign-countries-in-utah"]] },
  "392": { name: "Japan", flag: "🇯🇵", summary: "Utah's oldest sister-city partner and a steady export market.", ties: ["$0.7 billion in Utah exports in 2024", "Salt Lake City's first sister city: Matsumoto, for more than 65 years", "USU's Shingo Prize honors a Japanese engineer", "Topaz and the memory of Japanese American incarceration"], sources: [T24, ["Consulate General of Japan in Denver: Utah", "https://www.denver.us.emb-japan.go.jp/itpr_en/bilateralUT.html"]] },
  "410": { name: "South Korea", flag: "🇰🇷", summary: "Home of the University of Utah's only overseas campus.", ties: ["University of Utah Asia Campus in Incheon, opened 2014", "A Utah business office operates at the Asia Campus", "Korean is a core language of the 300th MI Brigade"], sources: [["University of Utah Global: Asia Campus at 10", "https://global.utah.edu/?p=9894"]] },
  "504": { name: "Morocco", flag: "🇲🇦", summary: "The Utah National Guard's State Partnership Program partner since 2003.", ties: ["State Partnership Program since 2003", "Utah Guard medics provide care during the African Lion exercise", "Partnership has grown to include civilian and academic leaders"], sources: [["National Guard: Utah joins African Lion", "https://www.nationalguard.mil/News/Article-View/Article/3073046/utah-national-guard-joins-african-lion-exercise-in-morocco/"]] },
  "528": { name: "Netherlands", flag: "🇳🇱", summary: "Its largest-ever F-35 deployment came to Hill Air Force Base in 2026.", ties: ["Exercise Lightning Forge at Hill AFB, March 2026", "Dutch members grew relief potatoes after WWII under Ezra Taft Benson's direction"], sources: [["388th FW: Dutch F-35s train at Hill", "https://www.aflcmc.af.mil/NEWS/Article/4439437/dutch-f-35s-visit-hill-afb-to-integrate-and-train-with-388th-fw/"]] },
  "036": { name: "Australia", flag: "🇦🇺", summary: "A Five Eyes partner whose bicentenary once had a Utah choir as its cultural ambassador.", ties: ["Five Eyes intelligence partner", "Tabernacle Choir served as official cultural ambassador for Australia's 1988 bicentenary"], sources: [["Utah History Encyclopedia: Mormon Tabernacle Choir", "https://www.uen.org/utah_history_encyclopedia/m/MORMON_TABERNACLE_CHOIR.shtml"]] },
  "554": { name: "New Zealand", flag: "🇳🇿", summary: "A Five Eyes partner with deep Pacific ties to Utah.", ties: ["Five Eyes intelligence partner", "Shared Polynesian communities"], sources: [["Gardner Institute: Utah's Pacific Islander population", "https://gardner.utah.edu/?p=22693"]] },
  "372": { name: "Ireland", flag: "🇮🇪", summary: "A fast-rising market for Utah exports.", ties: ["A top-five Utah export market in 2025", "Gov. Cox met Taoiseach Micheál Martin in Dublin, October 2026"], sources: [["USTR: Utah trade data", "https://ustr.gov/countries-regions/united-states-trade-data/utah"], ["Deseret News: Cox meets Irish prime minister", "https://www.deseret.com/politics/2026/10/23/utah-governor-meets-with-prime-minister-of-ireland/"]] },
  "604": { name: "Peru", flag: "🇵🇪", summary: "A sister city, a choir tour stop, a classic missionary field, and the birthplace of a Utah nonprofit.", ties: ["Salt Lake City's sister city: Trujillo", "Tabernacle Choir concerts in Lima, February 2025", "A long-standing mission field for young Utahns", "CHOICE Humanitarian began by bringing clean water to Peruvian villages"], sources: [["Salt Lake City Sister Cities", "https://www.slc.gov/ed/sister-cities-program"], ["West Jordan Journal: CHOICE's founder", "https://www.westjordanjournal.com/2019/12/11/292664/founder-will-celebrate-his-85th-birthday-this-month-shows-no-signs-of-slowing-down"]] },
  "032": { name: "Argentina", flag: "🇦🇷", summary: "Where the Tabernacle Choir marked 100 years of the Church in South America.", ties: ["Choir concerts in Buenos Aires, August 2025", "Church leaders met President Javier Milei at the Casa Rosada"], sources: [["Church Newsroom: meeting with President Milei", "https://newsroom.churchofjesuschrist.org/article/see-what-elder-cook-talked-about-with-the-president-of-argentina"]] },
  "643": { name: "Russia", flag: "🇷🇺", summary: "The Choir's 1991 Bolshoi concert coincided with official recognition of the Church; Jon Huntsman Jr. later served as ambassador.", ties: ["1991 Tabernacle Choir concerts in Moscow and Leningrad", "Jon Huntsman Jr., U.S. ambassador, 2017–2019", "Salt Lake City's sister city: Izhevsk (currently inactive)", "Strategic audience for the Sentinel ICBM"], sources: [["Ensign: 1991 tour milestones", "https://www.lds.org/ensign/1991/10/an-encore-of-the-spirit/tour-milestones?lang=eng"]] },
  "276": { name: "Germany", flag: "🇩🇪", summary: "From postwar relief and the Berlin Candy Bomber to a temple behind the Iron Curtain.", ties: ["Ezra Taft Benson's 1946 relief mission", "Gail Halvorsen of Garland dropped candy over Berlin, 1948–49", "Freiberg Temple in East Germany (1985)", "Missionaries admitted to East Germany after Monson's 1988 meeting with Honecker"], sources: [["Dialogue: the 1988 Monson–Honecker meeting", "https://www.dialoguejournal.com/?p=10254"], ["PBS American Experience: Gail Halvorsen", "https://www.pbs.org/wgbh/americanexperience/features/airlift-gail-halvorsen"]] },
  "616": { name: "Poland", flag: "🇵🇱", summary: "Reached by Benson's relief convoys in 1946 and later opened to the Church with David M. Kennedy's help.", ties: ["Ezra Taft Benson visited Polish members in 1946", "Church recognized in Poland with help from David M. Kennedy"], sources: [["Saints, Vol. 3: Brothers and Sisters", "https://www.churchofjesuschrist.org/study/history/saints-v3/part-4/32-brothers-and-sisters?lang=eng"]] },
  "620": { name: "Portugal", flag: "🇵🇹", summary: "David M. Kennedy secured legal recognition for the Church here in 1974.", ties: ["Recognition by decree of Portugal's new government, 1974", "First mission opened December 1974"], sources: [["BYU RSC: the Kimball administration", "https://rsc.byu.edu/firm-foundation/events-changes-during-administration-spencer-w-kimball"]] },
  "051": { name: "Armenia", flag: "🇦🇲", summary: "Jon Huntsman Sr. rebuilt here for 25 years after the 1988 earthquake.", ties: ["Huntsman concrete plant in Yerevan (1991)", "About $50 million in Huntsman aid over 25 years", "USU scholarships for Armenian students"], sources: [["Philanthropy Roundtable: Armenia after the earthquake", "https://www.philanthropyroundtable.org/almanac/a-cool-billion-after-armenia-s-earthquake/"]] },
  "158": { name: "Taiwan", flag: "🇹🇼", summary: "Where a young Jon Huntsman Jr. learned Mandarin as a missionary.", ties: ["Salt Lake City's sister city: Keelung", "Huntsman Jr.'s mission, the start of his diplomatic career"], sources: [["Britannica: Jon Huntsman Jr.", "https://www.britannica.com/biography/Jon-Huntsman-Jr"]] },
  "702": { name: "Singapore", flag: "🇸🇬", summary: "Jon Huntsman Jr. became ambassador here at 32.", ties: ["Huntsman Jr., U.S. ambassador, 1992–1993"], sources: [["Office of the Historian: Jon M. Huntsman Jr.", "https://history.state.gov/departmenthistory/people/huntsman-jon-m"]] },
  "608": { name: "Philippines", flag: "🇵🇭", summary: "Utah artillery fought here in 1898; BYU microcredit took root here a century later.", ties: ["Utah Light Artillery in the Manila campaign, 1898–99", "Warner Woodworth's Academy for Creating Enterprise (1999)", "Sister city: Quezon City", "Tabernacle Choir tour stop, 2024"], sources: [["Utah History to Go: Utah in the Spanish-American War", "https://historytogo.utah.gov/utah-spanish-american-war"]] },
  "804": { name: "Ukraine", flag: "🇺🇦", summary: "A sister city and a buyer of Utah defense technology.", ties: ["Salt Lake City's sister city: Chernivtsi", "Utah companies have sold more than $100 million in technology to Ukraine since 2022"], sources: [["KSL: defense experts on strategic uncertainty", "https://www.ksl.com/article/51163796/us-and-utah-are-in-a-moment-of-strategic-uncertainty-defense-experts-say"]] },
  "380": { name: "Italy", flag: "🇮🇹", summary: "An Olympic sister city, and the homeland of WWII prisoners held in Utah.", ties: ["Salt Lake City's sister city: Torino, host of the 2006 Winter Games", "Italian POWs held in Utah during WWII; 12 are buried at Fort Douglas"], sources: [["Utah Historical Quarterly: German and Italian POWs (1971)", "https://issuu.com/utah10/docs/uhq_volume39_1971_number1/s/109662"]] },
  "360": { name: "Indonesia", flag: "🇮🇩", summary: "Fish farms here rely on Great Salt Lake brine shrimp; Lt. Gov. Olene Walker trained women politicians here.", ties: ["Major destination for Great Salt Lake brine shrimp cysts", "Olene Walker's 2002 International Republican Institute training"], sources: [] },
  "764": { name: "Thailand", flag: "🇹🇭", summary: "One of the biggest users of Great Salt Lake brine shrimp in shrimp hatcheries.", ties: ["Major destination for Great Salt Lake brine shrimp cysts"], sources: [] },
  "218": { name: "Ecuador", flag: "🇪🇨", summary: "Its shrimp farms feed on Great Salt Lake brine shrimp.", ties: ["Major destination for Great Salt Lake brine shrimp cysts"], sources: [] },
  "704": { name: "Vietnam", flag: "🇻🇳", summary: "Part of the Asian aquaculture belt that depends on brine shrimp.", ties: ["Aquaculture that relies on brine shrimp from saline lakes"], sources: [] },
  "364": { name: "Iran", flag: "🇮🇷", summary: "Lake Urmia's researchers work with Utah State University on a shared problem.", ties: ["USU–Iran research on restoring Lake Urmia", "Persian is a core language of the 300th MI Brigade", "Restricted from owning Utah land under state law"], sources: [["USU: US and Iranian researchers collaborate", "https://engineering.usu.edu/news/main-feed/2021/us-and-iranian-researchers-collaborate-on-lake-urmia-restoration"]] },
  "398": { name: "Kazakhstan", flag: "🇰🇿", summary: "Shares the Aral Sea, the world's cautionary tale for shrinking saline lakes.", ties: ["Aral Sea parallels to the Great Salt Lake", "A major source of beryllium concentrate"], sources: [] },
  "860": { name: "Uzbekistan", flag: "🇺🇿", summary: "Its Aral Sea harvesters compete with, and learn from, Great Salt Lake brine shrimpers.", ties: ["Aral Sea brine shrimp harvest and research"], sources: [["Salt Lake Tribune: Who will feed the world if the Great Salt Lake collapses?", "https://sltrib.com/news/environment/2024/01/22/who-will-feed-world-if-great-salt"]] },
  "004": { name: "Afghanistan", flag: "🇦🇫", summary: "Camp Williams built a mock Afghan village to train troops before deployment.", ties: ["Pre-deployment training at Camp Williams", "Utah's 19th Special Forces Group served there"], sources: [] },
  "222": { name: "El Salvador", flag: "🇸🇻", summary: "Keeps a career consulate in Utah, and once told BYU volunteers they were America's real ambassadors.", ties: ["El Salvador keeps a career consulate in Utah", "BYU student volunteers with Warner Woodworth (2003)", "Microcredit offices founded by Utahns"], sources: [["KSL: Meet the people representing foreign countries in Utah", "https://www.ksl.com/article/50586936/meet-the-people-representing-foreign-countries-in-utah"]] },
  "320": { name: "Guatemala", flag: "🇬🇹", summary: "Utah linguists, microlenders, and village-development volunteers all work here.", ties: ["300th MI Brigade linguist deployments", "Microcredit offices founded by Utahns", "A CHOICE Humanitarian focus country"], sources: [] },
  "288": { name: "Ghana", flag: "🇬🇭", summary: "Home to a Church missionary training center and Utah-founded microcredit work.", ties: ["Microcredit offices founded by Utahns"], sources: [] },
  "776": { name: "Tonga", flag: "🇹🇴", summary: "One in four Tongan Americans lives in Utah.", ties: ["Salt Lake County has the nation's largest Tongan population", "Church and Methodist congregations sustain Tongan culture in Utah"], sources: [["Gardner Institute: 2020 Census race and ethnicity insights", "https://gardner.utah.edu/blog-new-detailed-race-and-ethnic-group-insights-from-2020-census"]] },
  "882": { name: "Samoa", flag: "🇼🇸", summary: "Samoans make up about 30 percent of Utah's Pacific Islanders.", ties: ["Large Samoan community in Salt Lake County"], sources: [["Gardner Institute: Utah's Pacific Islander population", "https://gardner.utah.edu/?p=22693"]] },
  "233": { name: "Estonia", flag: "🇪🇪", summary: "Sent uranium-bearing material to the White Mesa Mill and received rare earth concentrate in return.", ties: ["Silmet plant material processed at White Mesa", "Rare earth carbonate exported to Estonia for separation"], sources: [["Salt Lake Tribune: White Mesa and Estonia", "https://www.sltrib.com/news/2021/03/22/now-utah-uranium-mill/"]] },
  "040": { name: "Austria", flag: "🇦🇹", summary: "Its Nordic combined team has trained at the Utah Olympic Park.", ties: ["Ski Austria training camp in Park City, 2021"], sources: [["TownLift: Park City sports diplomacy", "https://townlift.com/2021/08/park-citys-prime-example-of-international-sports-diplomacy"]] },
  "756": { name: "Switzerland", flag: "🇨🇭", summary: "Swiss settlers shaped Midway, Swiss skiers train in Park City, and Sharon Eubank has spoken at the UN in Geneva.", ties: ["Swiss families among the first Heber Valley settlers; Midway's Swiss Days", "Swiss World Cup team at Utah Olympic Park, 2025", "Sharon Eubank at the UN in Geneva, 2019"], sources: [["Utah Humanities: Midway's Swiss Days", "https://stories.utahhumanities.org/item/1864"]] },
  "578": { name: "Norway", flag: "🇳🇴", summary: "Norway's World Cup speed team trains in Park City, and a few Norwegians helped settle Sanpete County.", ties: ["Norwegian alpine team at Utah Olympic Park, March 2025", "Norwegian converts among Sanpete County's Scandinavian settlers"], sources: [["KPCW: World Cup teams at UOP", "https://www.kpcw.org/sports/2025-03-18/top-alpine-athletes-train-in-park-city-ahead-of-world-cup-finals"]] },
  "250": { name: "France", flag: "🇫🇷", summary: "A language of Utah's immersion schools and a fast-growing export market.", ties: ["French dual language immersion", "Utah exports to France rose more than 200% from 2014 to 2023"], sources: [] },
  "076": { name: "Brazil", flag: "🇧🇷", summary: "Portuguese-speaking Utahns built software for Goldman's push into Brazil.", ties: ["Portuguese dual language immersion", "Goldman Sachs' Salt Lake office helped build tools for Brazil's wealth market"], sources: [] },
  "056": { name: "Belgium", flag: "🇧🇪", summary: "NATO headquarters, where Utahn David M. Kennedy served as U.S. ambassador.", ties: ["David M. Kennedy, U.S. ambassador to NATO, 1972–73", "Esther Peterson's family lived here during her husband's Foreign Service posting"], sources: [] },
  "203": { name: "Czechia", flag: "🇨🇿", summary: "Reached by Benson's relief mission and the Choir's 1991 tour; its honorary consul has led the Utah Consular Corps.", ties: ["Ezra Taft Benson's 1946 travels", "Tabernacle Choir in Prague, 1991", "Honorary consul Jonathon Tichy elected president of the Utah Consular Corps"], sources: [["Utah Consular Corps: New leadership elected", "https://utahconsuls.org/news/new-ucc-leadership-elected"]] },
  "400": { name: "Jordan", flag: "🇯🇴", summary: "More than 600 Church humanitarian projects since 1990.", ties: ["600+ Latter-day Saint humanitarian projects since 1990"], sources: [["Church Newsroom: humanitarian work in Jordan", "https://newsroom.churchofjesuschrist.org/article/humanitarian-work-jordan-cambodia-mongolia"]] },
  "352": { name: "Iceland", flag: "🇮🇸", summary: "Spanish Fork was the first permanent Icelandic settlement in the United States.", ties: ["410 Icelanders immigrated to Utah between 1855 and 1914", "Spanish Fork's lighthouse monument has a sister monument in Vestmannaeyjar"], sources: [["Spanish Fork City: History", "https://www.spanishfork.gov/visitors/about/history.php"], ["Salt Lake Tribune: the Spanish Fork monument in Iceland", "https://sltrib.com/religion/2026/07/31/monuments-spanish-fork-utah"]] },
  "208": { name: "Denmark", flag: "🇩🇰", summary: "Danish converts settled Sanpete County, still called “Little Denmark.”", ties: ["Danish arrivals in Fort Ephraim from 1853", "Ephraim's Scandinavian Heritage Festival, since 1976", "Esther Peterson was the daughter of Danish immigrants", "FamilySearch partners with Denmark's national archives"], sources: [["Utah Division of Multicultural Affairs: Scandinavian Festival", "https://multicultural.utah.gov/blog/scandinavian-festival/"]] },
  "752": { name: "Sweden", flag: "🇸🇪", summary: "Swedish converts helped settle Sanpete County; a Provo-born advocate later lived in Stockholm.", ties: ["Swedish settlers in Sanpete County", "Esther Peterson's family lived in Stockholm during her husband's posting as U.S. labor attaché"], sources: [["Utah History to Go: Scandinavian life in Utah", "https://historytogo.utah.gov/scandinavian-life"]] },
  "300": { name: "Greece", flag: "🇬🇷", summary: "Greek miners and railroad workers built Salt Lake City's Greek Town and one of the West's oldest Orthodox parishes.", ties: ["Holy Trinity parish organized in 1905", "Hellenic Cultural Museum in the cathedral", "Greek Festival every September"], sources: [["I Love Utah History: Greek American communities", "https://ilovehistory.utah.gov/greek-american-communities"]] },
  "466": { name: "Mali", flag: "🇲🇱", summary: "The Ouelessebougou region has been Utah's sister community since the 1980s.", ties: ["Ouelessebougou Alliance, founded by Utah leaders in 1985", "Sister-school partnerships between Utah and Malian schools"], sources: [["KSL: Ouelessebougou-Utah Alliance", "https://www.ksl.com/article/8530618"]] },
  "524": { name: "Nepal", flag: "🇳🇵", summary: "A focus country for Utah-based CHOICE Humanitarian.", ties: ["CHOICE Humanitarian village development", "Ethically sourced essential oils for a Utah company"], sources: [["Salt Lake Magazine: The business of fighting poverty", "https://www.saltlakemagazine.com/business-fighting-poverty"]] },
  "404": { name: "Kenya", flag: "🇰🇪", summary: "Utah volunteers travel here with CHOICE Humanitarian expeditions.", ties: ["CHOICE Humanitarian village development and volunteer expeditions"], sources: [["Voices of Utah: CHOICE in Kenya", "https://voices-of-utah.com/2013/04/23/salt-lake-citys-choice-humanitarian-helping-african-communities"]] },
  "068": { name: "Bolivia", flag: "🇧🇴", summary: "A CHOICE Humanitarian country, and at the center of a Utah justice's landmark foreign-affairs case.", ties: ["CHOICE Humanitarian village development", "Curtiss-Wright (1936) arose from arms sales to Bolivia; Justice Sutherland wrote the opinion"], sources: [["Reason: When the Supreme Court blessed the imperial presidency", "https://reason.com/2018/07/01/when-the-supreme-court-blessed/printer/"]] }
};

// Timeline
BD.timeline = [
  { year: 1850, label: "First Utah missionaries land in the Kingdom of Hawai‘i", story: "cannon" },
  { year: 1853, label: "Danish settlers arrive in Fort Ephraim", story: "little-denmark" },
  { year: 1855, label: "Icelanders reach Spanish Fork", story: "icelanders" },
  { year: 1869, label: "Golden Spike at Promontory; Chinese crews built the western line", story: "golden-spike" },
  { year: 1898, label: "Utah Light Artillery fights in the Manila campaign", story: "fort-douglas" },
  { year: 1905, label: "Greek immigrants organize Holy Trinity parish", story: "greek-town" },
  { year: 1928, label: "J. Reuben Clark writes his memorandum on the Monroe Doctrine", story: "clark" },
  { year: 1930, label: "The Smoot-Hawley Tariff becomes law", story: "smoot" },
  { year: 1936, label: "Justice Sutherland writes Curtiss-Wright", story: "sutherland" },
  { year: 1942, label: "Topaz opens in the Sevier Desert", story: "topaz" },
  { year: 1946, label: "Ezra Taft Benson leads relief across postwar Europe", story: "benson" },
  { year: 1948, label: "Gail Halvorsen starts dropping candy over Berlin", story: "halvorsen" },
  { year: 1960, label: "Army forms a Utah linguist company for returned missionaries", story: "linguists" },
  { year: 1968, label: "Nerve agent kills thousands of sheep near Dugway", story: "dugway" },
  { year: 1974, label: "David M. Kennedy becomes the Church's ambassador-at-large", story: "kennedy" },
  { year: 1985, label: "Utahns found the Ouelessebougou Alliance with Mali", story: "nonprofits" },
  { year: 1988, label: "Armenian earthquake; Jon Huntsman Sr. steps in", story: "huntsman-sr" },
  { year: 1991, label: "Choir sings at the Bolshoi as Russia recognizes the Church", story: "choir" },
  { year: 2002, label: "Salt Lake City hosts the Winter Olympics", story: "olympics" },
  { year: 2003, label: "Utah Guard partners with Morocco", story: "morocco-paradox" },
  { year: 2008, label: "Utah creates dual language immersion", story: "dli" },
  { year: 2010, label: "The Utah Compact is signed", story: "utah-compact" },
  { year: 2012, label: "Tooele finishes destroying its chemical weapons", story: "tooele" },
  { year: 2014, label: "University of Utah opens its Asia Campus", story: "asia-campus" },
  { year: 2019, label: "First UN Civil Society Conference held outside New York", story: "uvu-un" },
  { year: 2024, label: "Utah marks its first Citizen Diplomacy Day", story: "citizen-diplomats" },
  { year: 2026, label: "Largest-ever Dutch F-35 deployment lands at Hill", story: "hill-afb" },
  { year: 2034, label: "The Winter Games return", story: "olympics" }
];

BD.stories = [
  // ================= STATE GOVERNMENT & LAW =================
  {
    id: "state-by-state", pillar: "gov", site: "westminster", countries: ["504", "364"],
    title: "What Subnational Diplomacy Looks Like",
    dek: "Not a summit. A dinner table in Salt Lake, a field clinic in Morocco, and a shared data file between Logan and Tehran.",
    body: [
      "Scholars use the term subnational diplomacy for the international work of cities, counties, states, and the institutions inside them. It sounds abstract. In Utah it looks like this.",
      "A Salt Lake family sets the table for guests who arrived that morning from another continent. Utah Global Diplomacy, the state's partner in the State Department's International Visitor Leadership Program, says it has brought more than 12,000 visitors to Utah, and volunteer families have hosted nearly 5,000 of them for dinner at home.",
      "A Utah National Guard medic sets up a clinic in rural Morocco, as Utah soldiers have done during the African Lion exercise year after year under a state partnership that began in 2003.",
      "A Utah State University engineer and an Iranian colleague publish forty years of data on two dying lakes and post their code for anyone to use, while their governments barely speak.",
      "None of these people is an ambassador. Each relationship would outlast a change of administration, and most began without anyone in Washington asking for it."
    ],
    sources: [
      ["CIDOB: Subnational Diplomacy in the U.S.", "https://www.cidob.org/en/publications/subnational-diplomacy-united-states-practice-still-expanding"],
      ["Utah Policy: Utah Global Diplomacy grows impact", "https://utahpolicy.com/?p=67665"],
      ["National Guard: Medical care in African Lion 26", "https://www.nationalguard.mil/News/State-Partnership-Program/Article/4495897/utah-guard-morocco-partners-provide-medical-care-in-african-lion/"],
      ["USU Engineering: US and Iranian researchers collaborate", "https://engineering.usu.edu/news/main-feed/2021/us-and-iranian-researchers-collaborate-on-lake-urmia-restoration"],
      ["University of Melbourne: Subnational Diplomacy Toolkit (2025)", "https://www.unimelb.edu.au/__data/assets/pdf_file/0004/5338534/Subnational-Diplomacy-Toolkit-Full-Report-July-2025.pdf"]
    ]
  },
  {
    id: "utah-compact", pillar: "gov", site: "capitol", countries: ["484"],
    title: "The Utah Compact at 15",
    dek: "In 2010, Utah answered Arizona's immigration crackdown with five sentences. They still hold, mostly.",
    body: [
      "On November 11, 2010, about 120 business, law enforcement, religious, and civic leaders signed the Utah Compact on the Capitol grounds. Arizona had just passed SB 1070, and Utah looked likely to copy it. The Compact laid out five principles instead: immigration is a federal issue, police should focus on crime rather than civil violations, families matter, immigrants strengthen the economy, and Utah should remain a free and welcoming society.",
      "The Church of Jesus Christ of Latter-day Saints didn't sign but endorsed it publicly. Signers gathered again in 2019 to reaffirm it, and in 2025 Gov. Cox called the Compact alive and well, even as national immigration enforcement swung hard.",
      "For a diplomat, the Compact is soft power. It tells the world, and the Mexican consulate down the street, that Americans can be reasonable about migration when Washington isn't."
    ],
    sources: [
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
      "On July 24, 2024, in Paris, the International Olympic Committee voted 83 to 6 to award the 2034 Winter Games to Salt Lake City, the only candidate. Gov. Cox, Mayor Erin Mendenhall, USOPC president Gene Sykes, and bid leader Fraser Bullock led the delegation. The plan uses existing or temporary venues.",
      "The vote came with a twist. The IOC added a clause to the host contract pressing Utah officials to help end a federal investigation into an alleged doping cover-up. The AP called it a stunning power move: a sports body asking state officials to lobby their own government. It was a reminder that hosting is diplomacy whether a state plans for it or not.",
      "Utah has a head start. Salt Lake's sister city Torino hosted in 2006, and city leaders have already met to compare Olympic legacies. The Utah Consular Corps itself was founded in 2001 to serve the 2002 Games. Eight years out, the question is what relationships 2034 leaves behind."
    ],
    sources: [
      ["IOC: Salt Lake City-Utah 2034 elected", "https://www.olympics.com/ioc/news/ioc-elects-salt-lake-city-utah-2034-as-olympic-and-paralympic-winter-games-host"],
      ["AP via AJC: IOC pushes Utah officials on FBI probe", "https://www.ajc.com/sports/state-sports/ioc-awards-2034-winter-games-to-utah-pushes-state-officials-to-help-end-fbi-investigation/STC3QREE3RBFDFXMHSD3STNLPQ/"],
      ["Salt Lake City Sister Cities: Torino and the Olympic legacy", "https://sistercities.slc.gov/happenings/"],
      ["Utah Consular Corps: About", "https://utahconsuls.org/about"]
    ]
  },
  {
    id: "statecrafters", pillar: "gov", site: "capitol", countries: ["360"],
    title: "Root Beer in Jakarta",
    dek: "A lieutenant governor, a training session in Indonesia, and one unlucky translation.",
    body: [
      "In 2002, Lt. Gov. Olene Walker volunteered as a trainer for the International Republican Institute in Indonesia. Her audience was a room of Muslim women preparing to run for office, and her subject was campaigning.",
      "To show how modest a first campaign can be, she told them her earliest staff had been her own junior-high students, paid in root beer and pizza. The interpreter rendered it as beer.",
      "Thomas Garrett, who was in the room, stepped in to fix it, and the session carried on. A year later Walker became Utah's first woman governor."
    ],
    sources: [
      ["IRI newsletter, 2002 Vol. 13 Issue 2 (p. 6)", "https://www.iri.org/wp-content/uploads/legacy/iri.org/2002%20Vol.%2013%20Issue%202.pdf"],
      ["Utah History to Go: Olene S. Walker", "https://historytogo.utah.gov/olene-s-walker/"]
    ]
  },
  {
    id: "chinese-threat", pillar: "gov", site: "capitol", countries: ["156", "364", "643"],
    title: "Not For Sale: Utah's Foreign Land Laws",
    dek: "How a state legislature turned land records into a national security tool.",
    body: [
      "In 2023, Rep. Candice Pierucci sponsored a law barring Chinese military companies on a federal Defense Department list from owning land in Utah. In 2024 her HB 516 widened it to companies owned or controlled by the governments of China, Iran, North Korea, and Russia. A 2026 bill tightened the rules on agricultural land.",
      "The law has teeth. In July 2025 Gov. Cox announced the state had blocked a land purchase near Provo Airport by Cirrus Aircraft, which is majority-owned by the Chinese state defense contractor AVIC, even though the project promised hundreds of jobs. Utah has since forced the sale of land held by restricted entities, including a motorsports park in Tooele County, an area dense with military test ranges.",
      "The policy has won praise from defense officials. It also raises a question legal scholars are asking: what happens when states take on national security duties the federal government usually handles?"
    ],
    sources: [
      ["Utah Governor: Land purchase near Provo Airport blocked", "https://governor.utah.gov/?p=21577"],
      ["Utah Legislature: HB 516 (2024)", "https://le.utah.gov/~2024/bills/hbillenr/HB0516.pdf"],
      ["Salt Lake Tribune: 2023 bills on foreign land", "https://sltrib.com/news/environment/2023/02/10/bills-would-restrict-foreign"],
      ["KSL: Utah forces sale of Tooele motorsports park", "https://www.ksl.com/article/51447764/utah-forces-chinese-company-to-sell-motorsports-park-in-tooele-county"],
      ["National Agricultural Law Center: HB 291 (2026)", "https://nationalaglawcenter.org/soil-for-sale-utah-amends-state-foreign-ownership-law/"],
      ["Bloomberg Law: States taking on national security duties", "https://news.bloomberglaw.com/legal-exchange-insights-and-commentary/states-taking-on-national-security-duties-create-role-conflicts"]
    ]
  },
  {
    id: "sister-cities", pillar: "gov", site: "downtown", countries: ["392", "158", "804", "643", "380", "604", "608"],
    title: "The Sister City Economy",
    dek: "Six active sister cities, one new rule about forced labor, and a lot of postcards.",
    body: [
      "Salt Lake City's first sister city was Matsumoto, Japan, more than 65 years ago. Today it has six active relationships: Matsumoto, Keelung (Taiwan), Chernivtsi (Ukraine), Izhevsk (Russia), Torino (Italy), and Trujillo (Peru). Board minutes in 2025 show the Izhevsk relationship has gone quiet, while Matsumoto keeps exchanging visits and the Torino relationship focuses on Olympic legacy.",
      "The city has also added a new rule: any proposed sister city must affirm that it has no businesses using forced labor.",
      "Some sister cities are ceremonial and others are real economic and civic engines. An honest accounting tells the difference."
    ],
    sources: [
      ["Salt Lake City: Sister Cities program", "https://www.slc.gov/ed/sister-cities-program"],
      ["SLC Sister Cities Advisory Board minutes, May 2025", "https://www.utah.gov/pmn/files/1295081.pdf"],
      ["Sister Cities: Happenings", "https://sistercities.slc.gov/happenings/"]
    ]
  },

  // ================= CHURCH & MISSIONARIES =================
  {
    id: "missionaries", pillar: "faith", site: "byu", countries: ["604", "158", "484", "410"],
    title: "The Diplomatic Corps of 18-Year-Olds",
    dek: "Provo trains young Americans in more than 50 languages, then sends them to live and work inside ordinary communities abroad.",
    body: [
      "The Provo Missionary Training Center teaches more than 50 languages, and most instructors learned theirs on their own missions. The Church reported more than 72,000 full-time missionaries in late 2023, serving in more than 150 countries. The program grew from a 1961 language institute into the 1962 Language Training Mission and then the MTC in 1978.",
      "Missionaries don't live with host families. They rent modest apartments in pairs, ride the local buses, shop in the local markets, and spend their days in people's homes and neighborhoods. Tourists see the landmarks; missionaries see the end of the dirt road. Two years of that builds a cultural fluency classrooms struggle to match, and it embeds them in a community more deeply than most visitors ever get.",
      "Jon Huntsman Jr. learned Mandarin as a missionary in Taiwan and later became ambassador to China. The Army built a Utah linguist unit around returned missionaries. The caveats: immersion isn't expertise, and missionary work is persuasion, not neutral exchange. Still, a generation of Utahns comes home thinking of some faraway country as theirs."
    ],
    sources: [
      ["Church Newsroom: Missionary training centers", "https://newsroom.churchofjesuschrist.org/topic/missionary-training-centers"],
      ["Provo MTC: historical background", "https://churchofjesuschrist.org/callings/missionary/provo-missionary-training-center?lang=spa"],
      ["BYU Kennedy Center: International diplomacy and the Church", "https://kennedy.byu.edu/alumni/bridges/features/international-diplomacy-and-the-church"]
    ]
  },
  {
    id: "familysearch", pillar: "faith", site: "granite-vault", countries: ["826", "208"],
    title: "The Diplomacy of the Dead",
    dek: "A Salt Lake nonprofit holds the vital records of billions of people. Getting them took decades of negotiation.",
    body: [
      "FamilySearch began microfilming records in 1938. In September 2021 it finished digitizing all 2.4 million rolls, covering more than 11.5 billion people from over 200 countries and principalities in more than 100 languages. The originals sit in climate-controlled storage in the granite of Little Cottonwood Canyon.",
      "The work never stopped. More than 300 digital cameras now replace the old microfilm units, and FamilySearch says it partners with more than 10,000 record custodians, from parish churches to national archives such as Denmark's. Every partnership is a negotiation with a foreign government or institution, often offering free preservation in exchange for access.",
      "That makes FamilySearch quietly diplomatic, and powerful. It may hold the world's largest collection of documents about who people are and where they came from."
    ],
    sources: [
      ["FamilySearch: Digitization of microfilm completed", "https://www.familysearch.org/en/newsroom/familysearch-completes-digitization-of-massive-microfilm-collection"],
      ["Church News: Microfilm project complete", "https://www.thechurchnews.com/2021/9/21/23216724/familysearch-microfilm-digitization-project-complete/"],
      ["Church of Jesus Christ: FamilySearch discontinuing microfilm", "https://www.churchofjesuschrist.org/church/news/familysearch-discontinuing-microfilm-most-records-now-digitized?lang=eng"]
    ]
  },
  {
    id: "church-diplomacy", pillar: "faith", site: "temple-square", countries: ["620", "616", "276", "032"],
    title: "When the Church Goes Abroad, Utah Goes With It",
    dek: "A church headquartered in Salt Lake runs something close to its own foreign service.",
    body: [
      "In 1974 the Church named former Treasury Secretary David M. Kennedy its special representative to foreign governments. Over 16 years he helped win legal recognition in places from Portugal to Poland. Thomas S. Monson spent two decades working with East Germany's communist government, which led to a temple there and, in 1988, permission for missionaries.",
      "The machinery is still running. In August 2025 a Church apostle, Tabernacle Choir president Mike Leavitt, and Church Hosting director Gordon Smith, a former U.S. senator, met Argentina's President Javier Milei. Smith said meeting a head of state sends a message to the whole government that the Church counts.",
      "Each recognition, temple, or meeting also carries Utah's people, habits, and institutions abroad."
    ],
    sources: [
      ["Ensign: David M. Kennedy, Ambassador for the Kingdom (1986)", "https://churchofjesuschrist.org/study/ensign/1986/06/david-m-kennedy-ambassador-for-the-kingdom"],
      ["Church Newsroom: Meeting with President Milei", "https://newsroom.churchofjesuschrist.org/article/see-what-elder-cook-talked-about-with-the-president-of-argentina"],
      ["BYU RSC: International diplomacy and the Church", "https://rsc.byu.edu/lengthening-our-stride/international-diplomacy-church"]
    ]
  },
  {
    id: "choir", pillar: "faith", site: "temple-square", countries: ["643", "276", "203", "032", "604", "036"],
    title: "America's Choir",
    dek: "A volunteer choir from Salt Lake City has sung its way into rooms most ambassadors can't enter.",
    body: [
      "The Tabernacle Choir first toured Europe in 1955. In June 1991 it went further, performing in Warsaw, Prague, Budapest, Leningrad, and Moscow. Soviet officials, led by former ambassador Yuri Dubinin, negotiated the visit. The Bolshoi concert came six days after Russia's first popular election, and at the state dinner afterward the Russian Republic's vice president announced the Church had been officially recognized.",
      "The choir has served as an official cultural ambassador before, for Australia's 1988 bicentenary. On its 2025 \"Songs of Hope\" tour it sang in Lima and Buenos Aires to mark 100 years of the Church in South America, and Church leaders met President Milei at the Casa Rosada.",
      "Music gets past suspicion that a policy speech can't."
    ],
    sources: [
      ["BYU RSC: The Choir's European tours", "https://rsc.byu.edu/regional-studies-latter-day-saint-church-history-europe/mormon-tabernacle-choirs-european-tours"],
      ["Ensign: Tour milestones (1991)", "https://www.lds.org/ensign/1991/10/an-encore-of-the-spirit/tour-milestones?lang=eng"],
      ["Utah History Encyclopedia: Mormon Tabernacle Choir", "https://www.uen.org/utah_history_encyclopedia/m/MORMON_TABERNACLE_CHOIR.shtml"],
      ["Church News: Choir in Argentina", "https://www.thechurchnews.com/living-faith/2025/08/24/tabernacle-choir-orchestra-songs-of-hope-argentina-centennial-south-america/"]
    ]
  },
  {
    id: "humanitarian", pillar: "faith", site: "welfare-square", countries: ["400", "222"],
    title: "The Soft Power of Zion",
    dek: "A Salt Lake–based church now spends more than a billion dollars a year on aid in nearly every country.",
    body: [
      "The Church of Jesus Christ of Latter-day Saints reported $1.45 billion in welfare and humanitarian spending in 2024, with 3,836 humanitarian projects in 192 countries and territories, up from $906 million in 2021. Its 2025 report lists 3,514 projects, from health care and clean water to emergency relief.",
      "Some relationships run deep. The Church has done more than 600 projects in Jordan since 1990. Its humanitarian arm keeps a two-year reserve so it can move quickly in a crisis. In 2025, as Washington pulled back foreign aid, humanitarian director Sharon Eubank urged individuals to step up.",
      "Private Utahns add to it. In 2003 a U.S. ambassador in El Salvador told Warner Woodworth's BYU volunteers that they, not he, were America's real ambassadors."
    ],
    sources: [
      ["Church Newsroom: 2024 Caring for Those in Need", "https://newsroom.churchofjesuschrist.org/article/2024-caring-for-those-in-need-summary"],
      ["Church of Jesus Christ: 2025 humanitarian projects report", "https://www.churchofjesuschrist.org/serve/caring/report/humanitarian-projects?lang=eng"],
      ["Salt Lake Tribune: Q&A with Sharon Eubank (2025)", "https://www.sltrib.com/religion/2025/09/16/qa-with-sharon-eubank-director-lds/"]
    ]
  },

  // ================= UNIVERSITIES & SCIENCE =================
  {
    id: "language-map", pillar: "edu", site: "byu", countries: ["156", "643", "364", "410", "604", "484", "250"],
    title: "The Language Map",
    dek: "Where Utah's missionaries, schools, and soldiers overlap with America's hardest language needs.",
    body: [
      "The Utah National Guard says Utah has the most foreign-language speakers per capita in the nation. That claim lines up with three pipelines: the MTC's 50-plus languages, public schools teaching Mandarin, Spanish, French, Portuguese, German, and Russian, and the 300th Military Intelligence Brigade.",
      "When the 300th hosts its Best Linguist Competition, the test languages are Arabic, Chinese, Farsi, French, Korean, Russian, and Spanish, close to a list of America's strategic priorities.",
      "Pick the \"Language reach\" thread on the world map to see the overlap country by country."
    ],
    sources: [
      ["Utah National Guard: Col. Joseph Green profile", "https://ut.ng.mil/Site-Management/News-Article-View/Article/1865533/joseph-green-fully-committed/"],
      ["Utah National Guard: Best Linguist Competition", "https://guard.utah.gov/?p=6461"],
      ["Utah State Board of Education: Why Immersion?", "https://www.schools.utah.gov/curr/dualimmersion/resources/WhyImmersion.pdf"]
    ]
  },
  {
    id: "iclrs", pillar: "edu", site: "byu", countries: ["276", "616"],
    title: "Constitutional Consultants",
    dek: "A Provo law center has helped governments write religious freedom laws in dozens of countries.",
    body: [
      "When the Berlin Wall fell, BYU law professor W. Cole Durham began helping new governments in Eastern Europe draft constitutions and laws on religion. To give that work a base, he founded the International Center for Law and Religion Studies at BYU's law school in 2000. Since 2014 he has also led the G20 Interfaith Forum.",
      "The center reviews draft legislation, runs conferences around the world, and hosts an annual symposium in Provo. Its 25th-anniversary report counts 1,275 events in 95 countries, and the October 2025 symposium was its 32nd.",
      "Critics ask whether a center at a private religious university is a neutral adviser on religious liberty. Supporters answer that it defends minority faiths of every kind, and that its own church learned the hard way what persecution looks like."
    ],
    sources: [
      ["ICLRS: 25 Years of Impact", "https://www.iclrs.org/app/uploads/2026/06/26-008-ICLRS-25th-Anniversary-Final_web-version.pdf"],
      ["BYU Law: W. Cole Durham Jr.", "https://law.byu.edu/faculty/w-cole-durham-jr"],
      ["Georgetown Berkley Center: Citizen of the World, Cole Durham in Action", "https://berkleycenter.georgetown.edu/publications/citizen-of-the-world-cole-durham-in-action"],
      ["Ke Alaka‘i (BYU–Hawaii): In the pursuit of freedom", "https://kealakai.byuh.edu/in-the-pursuit-of-freedom"]
    ]
  },
  {
    id: "science", pillar: "edu", site: "gsl", countries: ["364", "398", "860"],
    title: "Sister Lakes: Science Diplomacy with Iran",
    dek: "Utah and Iranian researchers are working together on two dying lakes.",
    body: [
      "Lake Urmia in northwestern Iran and the Great Salt Lake were once remarkably similar in size, depth, and salinity. Over two decades Urmia lost nearly 95 percent of its volume. Its salinity jumped from about 190 to more than 350 grams per liter, and dust from the dry bed threatens five million people.",
      "In 2021 Utah State University's David Rosenberg and Iranian engineer Somayeh Sima published a study combining 40 years of data. Its warning: no single target water level will fix the lake. They shared their data and code openly, and the work fed into Iran's $1 billion restoration program. USU scientists call Urmia the Great Salt Lake on fast-forward.",
      "Washington and Tehran barely speak. Their lake scientists do."
    ],
    sources: [
      ["USU Engineering: US and Iranian researchers collaborate", "https://engineering.usu.edu/news/main-feed/2021/us-and-iranian-researchers-collaborate-on-lake-urmia-restoration"],
      ["EurekAlert: Rare exchange between Iran and Utah", "https://www.eurekalert.org/news-releases/644063"],
      ["Water (MDPI): Two sister lakes compared", "https://mdpi.com/2073-4441/14/19/3005"],
      ["Utah State Magazine: Uniting to save saline lakes", "https://utahstatemagazine.usu.edu/field-notes/uniting-to-save-saline-lakes"]
    ]
  },
  {
    id: "dli", pillar: "edu", site: "capitol", countries: ["156", "076", "250", "643"],
    title: "The Immersion Generation",
    dek: "Utah's public schools are raising children who learn half their day in Mandarin, Spanish, French, Portuguese, German, or Russian.",
    body: [
      "In 2008 the Legislature passed SB 41, sponsored by Sen. Howard Stephenson, and Gov. Jon Huntsman Jr., himself a Mandarin speaker, signed it. It created a dual language immersion pilot with $270,000. Students spend half the school day in English and half in the partner language.",
      "The program started with Chinese, French, and Spanish and added Portuguese, German, and Russian. In the 2024–25 school year, 344 Utah elementary, middle, and high schools offered it, 172 in Spanish and 99 in Chinese. Teachers recruited from abroad bring their own countries' ties into Utah classrooms.",
      "If even a fraction of these students go into public service, Utah will have built a language workforce federal agencies struggle to recruit."
    ],
    sources: [
      ["Utah Legislature: SB 41 (2008)", "https://le.utah.gov/~2008/bills/sbillenr/SB0041.pdf"],
      ["USBE: Why Immersion?", "https://www.schools.utah.gov/curr/dualimmersion/resources/WhyImmersion.pdf"],
      ["KSL: Davis schools evaluate two immersion programs (2025)", "https://www.ksl.com/article/51348933/davis-school-officials-evaluating-future-of-2-dual-language-programs-due-to-low-participation"]
    ]
  },
  {
    id: "shingo", pillar: "edu", site: "usu", countries: ["484", "392", "156", "250"],
    title: "The Shingo Standard",
    dek: "A Logan institute hands out what BusinessWeek called the Nobel Prize of manufacturing.",
    body: [
      "In 1988 Utah State University gave an honorary doctorate to Shigeo Shingo, the Japanese engineer behind many of the ideas in the Toyota Production System, and created a prize in his name. BusinessWeek later dubbed it the Nobel Prize of manufacturing, and a partnership with Tecnológico de Monterrey opened it to companies across industrial Mexico.",
      "Today the Shingo Prize is global. Recent recipients include a Smith & Nephew plant in Suzhou, China, a BHP copper operation in Chile, and a Baxter medical-device site in France. Examiners from Logan visit each one.",
      "It is soft power in the plainest sense: factories around the world measure themselves against a standard set in northern Utah."
    ],
    sources: [
      ["Shingo Institute: About", "https://shingo.org/about"],
      ["USU: College of Business awards annual Shingo Prizes", "https://www.usu.edu/today/story/college-of-business-awards-annual-shingo-prizes"],
      ["USU: Shingo influence spreads through Mexico", "https://www.usu.edu/today/story/usu-influence-on-business-spreads-through-mexico"],
      ["USU: Escondida BHP wins", "https://www.usu.edu/today/story/shingo-prize-awarded-escondida--bhp-in-chile-for-organizational-excellence"]
    ]
  },
  {
    id: "updb", pillar: "edu", site: "uofu", countries: [],
    title: "The Genetic Goldmine",
    dek: "Family trees plus medical records gave Utah one of the world's richest research databases.",
    body: [
      "In the 1970s University of Utah researchers, including Mark Skolnick, began linking genealogies of about 170,000 Utah families to vital and medical records. The Utah Population Database now connects millions of people to tens of millions of records.",
      "It helped find genes behind inherited colon cancer (APC), breast and ovarian cancer (BRCA1), melanoma, and a heart arrhythmia. Huntsman Cancer Institute says about 250,000 people worldwide are tested for BRCA1 and BRCA2 every year. Nearly every country appears in the database as someone's birthplace.",
      "The discoveries also raised hard questions. A 2009 lawsuit against Myriad Genetics and the university's research foundation challenged patents on that work."
    ],
    sources: [
      ["Huntsman Cancer Institute: Utah Population Database", "https://uofuhealth.utah.edu/huntsman/utah-population-database"],
      ["Genetic Science Learning Center: Genetics in Utah", "https://learn.genetics.utah.edu/content/science/utah"],
      ["Continuum (U of U): genetics and the Myriad case", "https://continuum.utah.edu/?p=7264"]
    ]
  },
  {
    id: "uvu-un", pillar: "edu", site: "uvu", countries: [],
    title: "The UN of the Wasatch",
    dek: "An open-enrollment university in Orem brought a major UN conference to Utah.",
    body: [
      "Utah Valley University is Utah's only UN-accredited university. Its chief international officer, Baldomero Lago, pitched Salt Lake City's mayor on hosting the UN Civil Society Conference, which usually alternates between New York and cities abroad.",
      "It worked. In August 2019 the 68th conference came to Salt Lake City, the first time it met in the U.S. outside New York. More than 5,000 people from 130 nations attended, the largest international gathering in the city since 2002.",
      "Lago said UN officials first asked, why Salt Lake City? His answer was the state's volunteer culture and global ties."
    ],
    sources: [
      ["UVU: UN Civil Society Conference recap", "https://uvu.edu/news/2019/09/09032019_unitednations_recap.html"],
      ["Gardner Institute: UN conference impact", "https://gardner.utah.edu/blog/blog-un-civil-society-conference"],
      ["UN News: Salt Lake City conference", "https://news.un.org/en/node/1041772"]
    ]
  },
  {
    id: "asia-campus", pillar: "edu", site: "uofu", countries: ["410", "156"],
    title: "Seoul Mates",
    dek: "The University of Utah opened a campus in Korea with 13 students. Ten years later it had more than 600.",
    body: [
      "On September 1, 2014, after six years of negotiation, the University of Utah opened its Asia Campus in Songdo, Incheon, as a founding member of the Incheon Global Campus alongside Ghent, George Mason, and Stony Brook. Korea's government has put about $1 billion into the campus.",
      "It began with 13 students and three majors. By fall 2024, 620 students were enrolled in nine majors. Students spend about three years in Incheon and one in Salt Lake City and earn the same U degree. In May 2026 the campus graduated 135 students from seven countries.",
      "World Trade Center Utah and the governor's economic office have opened a business office at the campus. Its alumni carry Utah degrees into Korean, Chinese, and wider Asian business and government."
    ],
    sources: [
      ["University of Utah Global: Asia Campus at 10", "https://global.utah.edu/?p=9894"],
      ["@TheU: Asia Campus celebrates 10 years", "https://attheu.utah.edu/?p=106971"],
      ["University of Utah Academic Affairs: Opening the Asia Campus", "https://academic-affairs.utah.edu/?p=8520"]
    ]
  },

  // ================= HERITAGE & CULTURE =================
  {
    id: "icelanders", pillar: "culture", site: "spanish-fork", countries: ["352"],
    title: "A Lighthouse in the Desert",
    dek: "Spanish Fork was the first permanent Icelandic settlement in the United States, and Iceland hasn't forgotten.",
    body: [
      "On September 7, 1855, three Icelandic converts reached Utah Territory. By 1860 sixteen Icelanders had settled in Spanish Fork, and by 1914 some 410 had made the journey, by ship, wagon train, and handcart before the railroad and by train after it.",
      "In 1938 the Daughters of Utah Pioneers and the Icelandic Association of Utah put up an unlikely monument a thousand miles from any ocean: a lighthouse. In 2005 the town rededicated it with a wall listing all 410 names and a stone carried from the shore of Vestmannaeyjar, the islands many of the settlers left.",
      "The relationship runs both ways. In Vestmannaeyjar a sister monument honors the people who left for Spanish Fork, and its plaque names the Utah town as the first Icelandic settlement in the United States. Icelandic visitors still come looking for family names on the Utah wall."
    ],
    sources: [
      ["Spanish Fork City: History", "https://www.spanishfork.gov/visitors/about/history.php"],
      ["BYU RSC: Immigration to Utah and early settlement of Spanish Fork", "https://rsc.byu.edu/fire-ice/immigration-utah-early-settlement-spanish-fork"],
      ["Utah Historical Markers: First Icelandic Settlement Monument", "https://utahhistoricalmarkers.org/c/uc/first-icelandic-settlement-monument-spanish-fork-utah/"],
      ["Salt Lake Tribune: the Vestmannaeyjar monument (2026)", "https://sltrib.com/religion/2026/07/31/monuments-spanish-fork-utah"]
    ]
  },
  {
    id: "swiss-days", pillar: "culture", site: "midway", countries: ["756"],
    title: "Little Switzerland",
    dek: "Swiss converts settled the Heber Valley. Midway now throws one of the biggest parties in Utah in their honor.",
    body: [
      "Beginning in the mid-1850s, Swiss converts to the Church emigrated to Utah, and many of the first families in the Heber Valley were Swiss. They found mountains and green valleys that looked like home.",
      "Midway's Harvest Days began in 1947 and soon became Swiss Days. It now draws tens of thousands of visitors over the weekend before Labor Day, with Swiss and German music, a youth Swiss Miss program, and the rule that everything sold must be handmade. Proceeds pay for scholarships and the town's flowers.",
      "Festival organizers say it is mostly a party for Midway itself. It is also how thousands of Utahns, most with no Swiss ancestry, spend a weekend imagining a small country on the other side of the world."
    ],
    sources: [
      ["Saints by Sea (BYU): The Swiss in Utah, an introduction", "https://saintsbysea.byu.edu/static/articles/SwissInUtahAnIntroduction.pdf"],
      ["Utah Humanities: Midway's Swiss party", "https://stories.utahhumanities.org/item/1864"],
      ["Midway City: History", "https://midwaycityut.gov/?p=1285"],
      ["Visit Utah: Historic Heber", "https://www.visitutah.com/articles/historic-heber"]
    ]
  },
  {
    id: "little-denmark", pillar: "culture", site: "ephraim", countries: ["208", "752", "578"],
    title: "Little Denmark",
    dek: "Sanpete County became a gathering place for Danes, Swedes, and a few Norwegians. Ephraim still bakes the aebleskiver.",
    body: [
      "In the second half of the 1800s, hundreds of Scandinavian converts settled Sanpete County in central Utah, beginning with Danish arrivals at Fort Ephraim in 1853. They built co-ops and homes from local oolitic limestone; the 1872 Ephraim Cooperative was laid out like the interior of a Danish sailing ship.",
      "In 1976 residents started a Scandinavian Festival to revive the town's Nordic heritage. Now held on Memorial Day weekend at Snow College, it marked its 50th year in 2025 and draws thousands of visitors to the valley locals still call Little Denmark.",
      "Organizers of a heritage conference once estimated that 600,000 Utahns can trace their ancestry to Scandinavian immigrants."
    ],
    sources: [
      ["Utah History to Go: Scandinavian life in Utah", "https://historytogo.utah.gov/scandinavian-life"],
      ["Visit Utah: Spring City and Ephraim", "https://visitutah.com/articles/spring-city-utah-heritage-day"],
      ["Utah Division of Multicultural Affairs: Scandinavian Festival", "https://multicultural.utah.gov/blog/scandinavian-festival/"],
      ["Mormon Pioneer National Heritage Area: Scandinavian Festival (2005)", "https://www.mormonpioneerheritage.org/scandinavian-festival-a-celebration-of-history-heritage-press-release-5142005/"]
    ]
  },
  {
    id: "greek-town", pillar: "culture", site: "greektown", countries: ["300"],
    title: "Greek Town",
    dek: "Greek miners and railroad workers built a neighborhood west of downtown. One weekend a year, it comes back.",
    body: [
      "Greek immigrants came to Utah around the turn of the 20th century to work the railroads, mines, and smelters. In January 1905 more than 200 of them met to organize the Greek community of Utah and its first church, which became one of the oldest Greek Orthodox parishes in the American West.",
      "Their neighborhood around 400 South and 400 West held Greek-owned stores, coffeehouses, and newspapers. The welcome was often cold. Greek Town faded after the 1920s, but Holy Trinity Cathedral, consecrated in the 1920s, still stands, and its basement has housed the Hellenic Cultural Museum since 1992.",
      "Every September the Greek Festival brings tens of thousands of visitors back to the old neighborhood for dancing, music, and food."
    ],
    sources: [
      ["I Love Utah History: Greek American communities", "https://ilovehistory.utah.gov/greek-american-communities"],
      ["Greek Orthodox Church of Greater Salt Lake: History of our parish", "https://www.gocslc.org/history-of-our-parish"],
      ["Deseret News: Greek Festival still going strong (2009)", "https://www.deseret.com/2009/9/14/20340413/greek-festival-still-going-strong/"],
      ["CNEWA: Greek Orthodoxy in Mormon Zion", "https://cnewa.org/magazine/greek-orthodoxy-in-mormon-zion-33475/"]
    ]
  },
  {
    id: "topaz", pillar: "culture", site: "topaz", countries: ["392"],
    title: "The Topaz Question",
    dek: "Every claim about Utah's hospitality has to be measured against a camp in the west desert.",
    body: [
      "Topaz opened on September 11, 1942, and closed on October 31, 1945. The government processed 11,212 Japanese Americans through the camp, most from the San Francisco Bay Area; at its peak it was among the largest cities in Utah. In April 1943 a guard shot and killed James Wakasa, 63, near the fence.",
      "Writer Yoshiko Uchida later recalled arriving in the dust to hear a Boy Scout band, formed by earlier arrivals, playing under a sign that welcomed newcomers to Topaz. It was a small kindness inside a large injustice, one the federal government formally apologized for, with compensation, in 1990.",
      "Topaz became a National Historic Landmark in 2007. The museum in Delta, which grew out of a teacher's classroom assignment, opened in 2017. Utah's soft power is most believable when it remembers its failures, and that history matters to audiences in Asia."
    ],
    sources: [
      ["Topaz Museum: Facts about the camp", "https://topazmuseum.org/topaz-history/facts-about-topaz/"],
      ["National Park Service: Central Utah Relocation Center", "https://www.nps.gov/places/central-utah-relocation-center-site.htm"],
      ["Utah Historical Quarterly: Yoshiko Uchida, Topaz, City of Dust (1980)", "https://issuu.com/utah10/docs/uhq_volume48_1980_number3/s/131222"],
      ["Visit Utah: The story of the Topaz Museum", "https://www.visitutah.com/articles/story-of-topaz-museum"]
    ]
  },
  {
    id: "pacific", pillar: "culture", site: "west-valley", countries: ["776", "882", "554"],
    title: "The Pacific Powerhouse",
    dek: "One in four Tongan Americans lives in Utah. That is a diplomatic asset.",
    body: [
      "Utah has one of the oldest Pacific Islander communities in the continental U.S. Today Utah has more than 60,000 Pacific Islanders, the third-largest share of any state. Tongans are the largest group, followed by Samoans, and Salt Lake County's Tongan community of about 12,859 is the largest of any county in the nation.",
      "The roots go back to 1850, when Utah missionaries landed in the Kingdom of Hawai‘i. Congregations, Latter-day Saint and Methodist alike, keep Tongan and Samoan languages and traditions alive in Utah, and island leaders know the state well."
    ],
    sources: [
      ["Gardner Institute: Utah's Pacific Islander population", "https://gardner.utah.edu/?p=22693"],
      ["Utah Division of Multicultural Affairs: Pacific Islander communities", "https://multicultural.utah.gov/?p=10109"],
      ["Utah History Encyclopedia: South Sea Islanders in Utah", "https://uen.org/utah_history_encyclopedia/s/SOUTH_SEA_ISLANDERS_IN_UTAH.shtml"]
    ]
  },
  {
    id: "golden-spike", pillar: "culture", site: "promontory", countries: ["156"],
    title: "The Golden Spike's Forgotten Builders",
    dek: "America's continent was joined in Utah, largely by Chinese hands.",
    body: [
      "On May 10, 1869, the Central Pacific and Union Pacific met at Promontory Summit. More than 12,000 Chinese workers, mostly from Guangdong, built much of the Central Pacific line. As they neared Promontory they set a track-laying record on April 28, 1869.",
      "Thirteen years later, the Chinese Exclusion Act shut the door on them. At the 1969 centennial, their role was barely mentioned.",
      "At the 150th anniversary in 2019, descendants reenacted the famous photograph with themselves in the frame, and Chinese state media covered it as a story about China. It's a reminder that history at a Utah landmark can be soft power for someone else."
    ],
    sources: [
      ["National Park Service: Chinese labor and the iron road", "https://home.nps.gov/gosp/learn/historyculture/chinese-labor-and-the-iron-road.htm"],
      ["NPR: Remembering Chinese immigrants' contribution", "https://www.npr.org/transcripts/722550989"],
      ["China Daily: US railroad's China connection", "https://www.chinadaily.com.cn/global/2019-05/13/content_37468081.htm"],
      ["NBC News: Recovering an erased history", "https://www.nbcnews.com/news/asian-america/recovering-erased-history-chinese-railroad-workers-who-helped-connect-country-n991136"]
    ]
  },
  {
    id: "park-city", pillar: "culture", site: "park-city", countries: ["578", "756", "040", "250"],
    title: "The Gold Medal Factory",
    dek: "America's ski team lives in Park City, and the world's teams come to train beside it.",
    body: [
      "U.S. Ski & Snowboard opened its Center of Excellence in Park City on May 1, 2009: 85,000 square feet of gyms, sports science, and recovery space for ten national teams. About 60 percent of its roughly 240 athletes live in the Park City or Salt Lake area.",
      "Foreign teams come too. In March 2025 Norway's men's World Cup speed team trained at the Utah Olympic Park, followed by Swiss and French teams. In 2021 Ski Austria sent Nordic combined athletes for a two-week camp, a visit local press called sports diplomacy.",
      "By 2034 the same slopes will host the world again."
    ],
    sources: [
      ["U.S. Ski & Snowboard: Center of Excellence", "https://usskiandsnowboard.org/news/ussa-center-excellence"],
      ["Daily Utah Chronicle: Park City's Olympic dreams", "https://dailyutahchronicle.com/2025/01/05/slopes-park-city-olympic-dreams/"],
      ["KPCW: World Cup teams at Utah Olympic Park", "https://www.kpcw.org/sports/2025-03-18/top-alpine-athletes-train-in-park-city-ahead-of-world-cup-finals"],
      ["TownLift: Park City's sports diplomacy", "https://townlift.com/2021/08/park-citys-prime-example-of-international-sports-diplomacy"]
    ]
  },

  // ================= NONPROFITS & CITIZEN DIPLOMACY =================
  {
    id: "citizen-diplomats", pillar: "civic", site: "westminster", countries: ["203", "124", "484", "222"],
    title: "Dinner Diplomacy and Volunteer Consuls",
    dek: "Thousands of Utahns practice diplomacy without a government paycheck: at their dinner tables and as honorary consuls.",
    body: [
      "Since 1967, a Salt Lake nonprofit now called Utah Global Diplomacy has run the State Department's International Visitor Leadership Program in Utah. It says it has connected more than 12,000 visitors from over 200 countries with Utah professionals, schools, and families, including nearly 5,000 home-hosted dinners. In 2024 the Legislature declared Utah's first Citizen Diplomacy Day.",
      "Then there are the consuls. The Utah Consular Corps was founded in 2001 to meet the demands of the 2002 Olympics and stayed together afterward. Mexico and El Salvador keep career consulates here, and most other members are honorary consuls: unpaid volunteers, usually Americans with deep ties to the country they represent, appointed by that country and accredited by the State Department.",
      "Honorary consuls help stranded travelers and families with paperwork, and some focus on trade and investment. One told KSL that Utah's consular network is among the largest outside the country's international hubs."
    ],
    sources: [
      ["Utah Policy: Utah Council for Citizen Diplomacy rebrands", "https://utahpolicy.com/?p=67665"],
      ["Utah Business: Utah recognizes Citizen Diplomacy Day (2024)", "https://www.utahbusiness.com/press-releases/2024/02/21/utah-recognizes-citizen-diplomacy-day/"],
      ["Utah Consular Corps: About", "https://utahconsuls.org/about"],
      ["KSL: Meet the people representing foreign countries in Utah", "https://www.ksl.com/article/50586936/meet-the-people-representing-foreign-countries-in-utah"],
      ["KUER: A new honorary Guatemalan consul (2025)", "https://www.kuer.org/business-economy/2025-08-25/a-new-honorary-guatemalan-consul-would-add-to-utahs-worldly-links-and-trade"]
    ]
  },
  {
    id: "nonprofits", pillar: "civic", site: "nonprofits", countries: ["466", "604", "524", "404", "068", "320"],
    title: "Utah's Nonprofit Embassy Row",
    dek: "A dentist, a professor, a group of Utah leaders, and a refugee office built relationships abroad that no government planned.",
    body: [
      "In 1982 Salt Lake dentist Tim Evans started the Andean Children's Foundation to bring clean water to Peruvian villages. University of Utah political scientist James Mayfield, an expert on village development, joined him the next year, and the effort became CHOICE Humanitarian. It works through in-country staff in places such as Nepal, Kenya, Bolivia, Guatemala, and Peru, and Utah companies send employees on its expeditions.",
      "In 1985, as drought and famine hit West Africa, a group of Utah community leaders went to Mali looking for one community to partner with for the long term. They chose Ouelessebougou. The alliance they founded still supports schools and health programs there, and the region is known as Utah's sister community.",
      "The flow also runs toward Utah. Since opening in 1994, the International Rescue Committee in Salt Lake City has resettled more than 13,000 refugees, and its Spice Kitchen Incubator helps new arrivals start food businesses. World Trade Center Utah, a nonprofit, helps Utah companies sell abroad.",
      "Dozens of smaller groups work alongside them, from microlenders to clinics. Together they make up a foreign service with no budget line in Washington."
    ],
    sources: [
      ["Union of International Associations: CHOICE Humanitarian", "https://uia.org/s/or/en/1100010321"],
      ["West Jordan Journal: CHOICE's founder at 85", "https://www.westjordanjournal.com/2019/12/11/292664/founder-will-celebrate-his-85th-birthday-this-month-shows-no-signs-of-slowing-down"],
      ["Now Playing Utah: Ouelessebougou Alliance", "https://www.nowplayingutah.com/organization/ouelessebougou-utah-alliance"],
      ["KSL: Ouelessebougou-Utah Alliance", "https://www.ksl.com/article/8530618"],
      ["IRC: Salt Lake City", "https://www.rescue.org/group/46"],
      ["Utah Business: World Trade Center Utah helps small businesses go global", "https://www.utahbusiness.com/archive/2023/04/21/world-trade-center-utah-is-helping-small-businesses-go-global/"]
    ]
  },
  {
    id: "microlending", pillar: "civic", site: "byu", countries: ["608", "288", "604", "484", "320", "222"],
    title: "Microlending to the World",
    dek: "A BYU professor helped turn microcredit into a Utah export.",
    body: [
      "Warner Woodworth started sending BYU students on microcredit internships in 1989; by 2002 he had sent more than 300. He helped found Enterprise Mentors (in the Philippines in 1990), Unitus, HELP International, and, with his wife, the Academy for Creating Enterprise in the Philippines in 1999. BYU offered what he called the first university course on microcredit and published a Journal of Microfinance.",
      "Woodworth befriended Grameen Bank founder Muhammad Yunus in the early 1990s, and BYU became the first major U.S. university to host him. Woodworth later described one network with about 600 employees in a dozen offices from the Philippines to Ghana, Peru, Mexico, Guatemala, and El Salvador.",
      "The \"Utah model\" leans on self-reliance over handouts, a philosophy with deep roots in the state's church welfare system."
    ],
    sources: [
      ["BYU Marriott: Microenterprise education", "https://marriott.byu.edu/magazine/faculty-research/microenterprise-education"],
      ["Daily Universe (2002): Microfinance interns", "https://universe.byu.edu/2002/01/22/microfinance-interns-provide-financial-services/"],
      ["UVU: Woodworth, Ending Poverty and Inequality", "https://www.uvu.edu/global/docs/wim22/sdg1/sdg1-woodworth.pdf"]
    ]
  },

  // ================= DEFENSE & SECURITY =================
  {
    id: "dugway", pillar: "defense", site: "dugway", countries: [],
    title: "The Sentinel of the Desert",
    dek: "Dugway tests America's defenses against chemical and biological weapons. Its history includes a disaster the Army denied for decades.",
    body: [
      "Dugway Proving Ground, founded in 1941, is where the U.S. and its allies test defenses against chemical and biological weapons. Before 1968, the Army ran at least 1,100 documented chemical tests there.",
      "On March 13, 1968, an F-4 Phantom flew a VX nerve agent test. Within days, about 6,000 sheep were dead in nearby Skull Valley. The Army denied responsibility, settled with ranchers, and buried the carcasses. A 1970 Army report that found VX in snow and grass samples did not become public until 1998.",
      "The incident helped spark a national debate on chemical weapons testing. Dugway's credibility today rests partly on having to answer for that history."
    ],
    sources: [
      ["Utah History to Go: Chemical weapons testing at Dugway", "https://historytogo.utah.gov/chemical-weapons-testing"],
      ["Smithsonian: How the death of 6,000 sheep spurred debate", "https://www.smithsonianmag.com/history/how-death-6000-sheep-spurred-american-debate-chemical-weapons-cold-war-180968717/"],
      ["Salt Lake Tribune (1998, via NRC): Army report on nerve agent", "https://www.nrc.gov/docs/ML0037/ML003729062.pdf"],
      ["Axios Salt Lake City: Flashback", "https://www.axios.com/local/salt-lake-city/2024/03/11/dugway-sheep-nerve-gas-weapons-testing-1968-utah"]
    ]
  },
  {
    id: "nsa", pillar: "defense", site: "bluffdale", countries: ["826", "124", "036", "554"],
    title: "The Eye of Providence",
    dek: "A million-square-foot NSA data center on a Guard post in Bluffdale.",
    body: [
      "The NSA and the Army Corps of Engineers broke ground on a $1.2 billion data center at Camp Williams, and it began operating in 2013. Bluffdale annexed more than 500 acres so the site would have reliable water for cooling. The building covers about 1 million square feet and draws about 65 megawatts. Records show it used more than 128 million gallons of water in a single year.",
      "Today the state hosts dozens of data centers, but this one is different: it serves an agency at the center of the Five Eyes alliance with Britain, Canada, Australia, and New Zealand.",
      "That makes a suburb south of Salt Lake part of the trust architecture of Western intelligence."
    ],
    sources: [
      ["NSA: Groundbreaking for $1.2 billion Utah Data Center", "https://nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/1630552/groundbreaking-ceremony-held-for-12-billion-utah-data-center"],
      ["NPR: New NSA data farm takes root in Utah (2013)", "https://www.npr.org/blogs/alltechconsidered/2013/09/23/225381596/booting-up-new-nsa-data-farm-takes-root-in-utah"],
      ["Data Center Knowledge: Annexation boosts cooling", "https://www.datacenterknowledge.com/cooling/annexation-boosts-cooling-for-nsa-data-center"],
      ["Standard-Examiner: Data center water use", "https://www.standard.net/news/environment/2022/jul/11/yes-data-centers-use-a-lot-of-water-one-utah-company-shows-it-doesnt-have-to-be-that-way/"],
      ["Gardner Institute: Data center growth in Utah (2026)", "https://le.utah.gov/interim/2026/pdf/00003188.pdf"]
    ]
  },
  {
    id: "hill-afb", pillar: "defense", site: "hill-afb", countries: ["528"],
    title: "NATO's Classroom in the Desert",
    dek: "In 2026 the Netherlands sent its biggest-ever F-35 deployment to Hill Air Force Base.",
    body: [
      "Hill is home to the 388th and Reserve 419th Fighter Wings, the Air Force's first combat-capable F-35A units. In 2023 the base employed nearly 4,900 active-duty airmen and almost 14,800 federal civilians.",
      "On February 27, 2026, Royal Netherlands Air and Space Force F-35s arrived for Exercise Lightning Forge, the Dutch service's largest F-35 deployment to date. Through March they flew two waves of sorties a day with live and inert weapons over the Utah Test and Training Range. One Dutch commander contrasted its rugged terrain and realistic threat simulators with his pancake-flat homeland.",
      "When allies train on the same jet in the same airspace, they learn the same tactics. That interoperability builds an alliance in ways a treaty can't."
    ],
    sources: [
      ["AFLCMC: Dutch F-35s visit Hill AFB", "https://www.aflcmc.af.mil/NEWS/Article/4439437/dutch-f-35s-visit-hill-afb-to-integrate-and-train-with-388th-fw/"],
      ["Defensie.nl: F-35 personnel train in Utah", "https://www.defensie.nl/actueel/nieuws/2026/03/02/f-35-personeel-traint-verdediging-navo-met-amerikanen-in-utah"],
      ["UK Defence Journal: Dutch F-35s deploy", "https://ukdefencejournal.org.uk/dutch-f-35s-deploy-to-us-for-high-tempo-combat-training/"],
      ["Gardner Institute: Utah's defense industry", "https://gardner.utah.edu/news/utahs-defense-industry-contributed-173000-jobs-and-22-2-billion-in-state-gdp-in-2023"]
    ]
  },
  {
    id: "sentinel", pillar: "defense", site: "promontory", countries: ["643", "156"],
    title: "The Trillion-Dollar Reset",
    dek: "America's next nuclear missile is being engineered and tested in northern Utah, at a soaring price.",
    body: [
      "Sentinel will replace the Minuteman III ICBM. In March 2023 the Air Force fired the first full-scale Sentinel stage-one rocket motor at Northrop Grumman's facility in Promontory. Northrop received $3.5 billion of Utah's $5.9 billion in defense contracts in 2023, and is building a prototype silo in the state.",
      "The program's projected cost rose 81 percent, from $77.7 billion to nearly $141 billion, forcing a Pentagon review. During the restructuring, work paused at a former Peacekeeper launch facility at Hill and a security test site at Dugway. The Air Force now aims for a key milestone decision by the end of 2026 and a test launch in 2027.",
      "Decisions made along the Wasatch Front are read in Moscow and Beijing as signals of American resolve."
    ],
    sources: [
      ["U.S. Air Force: Sentinel restructure to complete in 2026", "https://www.af.mil/News/Article-Display/Article/4407679/delivering-deterrence-sentinel-restructure-to-complete-in-2026-initial-capabili/"],
      ["Air & Space Forces: Work halted at Hill and Dugway", "https://www.airandspaceforces.com/air-force-orders-halt-some-work-sentinel-icbm/"],
      ["Defense One: Promontory test fire and work pause", "https://www.defenseone.com/defense-systems/2025/02/air-force-halted-work-parts-new-icbm-program/402897/"],
      ["Gardner Institute: Utah's defense industry", "https://gardner.utah.edu/news/utahs-defense-industry-contributed-173000-jobs-and-22-2-billion-in-state-gdp-in-2023"]
    ]
  },
  {
    id: "tooele", pillar: "defense", site: "tooele", countries: [],
    title: "Tooele: Keeping a Treaty Promise",
    dek: "Utah stored nearly half of America's chemical weapons, then destroyed them.",
    body: [
      "Tooele Ordnance Depot opened in 1942. Its south area, later Deseret Chemical Depot, stored chemical munitions from World War II on and eventually held about 44 percent of the U.S. chemical stockpile.",
      "Under the Chemical Weapons Convention, the Army began destroying it in 1996. On January 21, 2012, workers finished the last of it, within the treaty's extended deadline. The depot closed in 2013 and its land returned to Tooele Army Depot.",
      "Today the depot handles ammunition logistics from production to destruction. Its biggest diplomatic contribution may be what it got rid of: proof that the U.S. kept its word on one of the world's most important arms-control treaties."
    ],
    sources: [
      ["U.S. Army: CMA completes destruction at Deseret", "https://www.army.mil/article/73089/agency_completes_mission_to_destroy_chemical_weapons"],
      ["U.S. Army: TEAD-South after closure", "https://www.army.mil/article/169671/tooele_army_depot_south_to_destroy_recovered_munitions"]
    ]
  },
  {
    id: "linguists", pillar: "defense", site: "draper-guard", countries: ["364", "410", "320"],
    title: "The Tower of Babel in Draper",
    dek: "Why the Pentagon's only linguist brigade is in Utah.",
    body: [
      "In 1960 the Army created the 142nd Military Intelligence linguist company in Utah specifically to recruit returned missionaries. Its first 90 members spoke 14 languages, and about 95 percent had served missions. Their vocabulary leaned more toward faith than artillery at first.",
      "In 1988 the unit grew into the 300th Military Intelligence Brigade, still the only linguist brigade in the Department of Defense. It now has more than 2,000 soldiers across six states, with skills in more than 50 languages, deploying to about a dozen countries a year. During COVID and the 2020 earthquakes, its linguists translated public messages into a dozen languages for Utahns.",
      "The Church says it has no role in the brigade. It doesn't need one: the missionary pipeline does the recruiting."
    ],
    sources: [
      ["Deseret News: Military intelligence battalion marks 50th (2010)", "https://www.deseret.com/2010/2/28/20099060/utah-guard-s-military-intelligence-battalion-marks-50th"],
      ["Utah National Guard: 300th MI Brigade", "https://ut.ng.mil/ABOUT/Units/300th-Military-Intelligence-Brigade"],
      ["National Guard: Linguists overcome language gap during pandemic", "https://www.nationalguard.mil/News/Article/2140477/utah-guard-linguists-overcome-language-gap-during-pandemic/"]
    ]
  },
  {
    id: "morocco-paradox", pillar: "defense", site: "draper-guard", countries: ["504"],
    title: "The Morocco Paradox",
    dek: "One of America's most religiously uniform states built a lasting military bond with a Muslim kingdom.",
    body: [
      "Utah's National Guard joined Morocco in the Defense Department's State Partnership Program in 2003. A year later the U.S. named Morocco a major non-NATO ally. Two decades on, the Guard calls it a model partnership.",
      "Its showcase is African Lion, U.S. Africa Command's largest exercise. In 2021, 253 Utah Guard members joined 7,800 troops from ten nations. Each year Utah medics set up field clinics alongside Moroccan forces, treating thousands of rural residents for medical, dental, and veterinary needs, most recently at El Faid in spring 2026. The partnership now also brings Moroccan and Utah civilian and academic leaders together, plus a youth exchange.",
      "Respectful engagement with other faiths, practiced in congregations across Utah, turns out to be a strategic asset."
    ],
    sources: [
      ["Air National Guard: African Lion 21", "https://www.ang.af.mil/Media/Article-Display/Article/2663977/african-lion-national-guard-supports-continents-largest-military-exercise/"],
      ["National Guard: Medical care in African Lion 26", "https://www.nationalguard.mil/News/State-Partnership-Program/Article/4495897/utah-guard-morocco-partners-provide-medical-care-in-african-lion/"],
      ["Utah National Guard: State Partnership Program", "https://guard.utah.gov/spp"]
    ]
  },
  {
    id: "sdl", pillar: "defense", site: "usu", countries: [],
    title: "Eyes in Orbit",
    dek: "Logan builds the sensors that help America watch the sky.",
    body: [
      "USU's Space Dynamics Laboratory traces back to 1959, when the Air Force awarded its first contract. During the Cold War its infrared sensor research fed into missile detection and early warning. The lab took its current form in 1982, and in 1996 became one of the Defense Department's original six University Affiliated Research Centers.",
      "Today about 1,400 people work there. SDL has built sensors for more than 430 payloads, including the Missile Defense Agency's Midcourse Space Experiment and a subsystem for the James Webb Space Telescope. Each year small-satellite builders from around the world come to Logan for the field's largest conference."
    ],
    sources: [
      ["SDL: History", "https://www.sdl.usu.edu/company/history/"],
      ["Utah State Magazine: SDL has shaped space exploration", "https://utahstatemagazine.usu.edu/?p=12248"],
      ["SpaceNews: Logan and the small-satellite world", "https://spacenews.com/?p=15883"]
    ]
  },
  {
    id: "afghan", pillar: "defense", site: "camp-williams", countries: ["004"],
    title: "The Afghan Simulacrum",
    dek: "Utah's terrain stood in for the Hindu Kush.",
    body: [
      "Camp Williams, 25 miles south of Salt Lake City, offers desert, winter, and mountain training, and during the war it built a simulated Afghan village to prepare soldiers for deployment.",
      "It's also home to the 19th Special Forces Group, one of two National Guard Special Forces groups, which trains in the camp's mountains. In 2017 Staff Sgt. Aaron Butler of the group's 1st Battalion was killed in combat in Afghanistan; the group's headquarters now bears his name.",
      "Geography is a strategic asset. Utah's deserts and peaks let America rehearse wars far from home."
    ],
    sources: [
      ["National Guard: Utah's mountains help prepare troops for Afghanistan", "https://www.nationalguard.mil/News/Article-View/Article/574278/utah-guard-soldiers-mountains-help-prepare-troops-for-afghanistan"],
      ["Utah National Guard: Units", "https://guard.utah.gov/units/"],
      ["Utah National Guard: 2017 annual report", "https://guard.utah.gov/wp-content/uploads/2017-Annual-Report-updated.pdf"]
    ]
  },
  {
    id: "fort-douglas", pillar: "defense", site: "fort-douglas", countries: ["608", "380", "276"],
    title: "Fort Douglas: From Manila to Prisoners of War",
    dek: "A Civil War post above Salt Lake City that kept pulling Utah into the world's wars.",
    body: [
      "Fort Douglas was founded in 1862. On May 9, 1898, the Utah Light Artillery mustered into federal service there and shipped out for the Philippines, where its batteries helped capture Manila and fought on through the Philippine-American War.",
      "In both world wars the fort held prisoners. During World War II thousands of German and Italian POWs were held in camps across Utah; Fort Douglas took the uncooperative ones. Its cemetery holds German, Italian, and Japanese prisoners from that war, along with German prisoners from the first.",
      "Those graves are a small, permanent diplomatic presence: foreign soldiers buried in Utah soil, visited by their countries' representatives."
    ],
    sources: [
      ["Utah History to Go: Fort Douglas", "https://historytogo.utah.gov/historic-fort-douglas/"],
      ["National Guard: The Utah Light Artillery", "https://www.nationalguard.mil/Resources/Image-Gallery/Historical-Paintings/Heritage-Series/Utah-Light-Artillery"],
      ["Utah Historical Quarterly: German and Italian POWs (1971)", "https://issuu.com/utah10/docs/uhq_volume39_1971_number1/s/109662"],
      ["Historical Marker Database: Fort Douglas Cemetery", "https://www.hmdb.org/m.asp?m=223418"]
    ]
  },

  // ================= TRADE & RESOURCES =================
  {
    id: "how-utah-wins", pillar: "trade", site: "capitol", countries: ["826", "124", "156", "484", "392"],
    title: "America and the World: How Utah Wins",
    dek: "$18.2 billion in exports to 201 countries, and a state that runs its own trade office.",
    body: [
      "Utah shipped $18.2 billion in goods to 201 countries in 2024, supporting more than 70,000 jobs, according to the Gardner Policy Institute. The headline number needs a caveat: the United Kingdom tops the list at $7.9 billion, and about $7.6 billion of that is unwrought gold. The more telling markets are Canada ($1.5 billion), China and Mexico ($1.1 billion each), and Japan ($0.7 billion).",
      "The state runs its own trade diplomacy. The Governor's Office of Economic Opportunity hosts more than 40 diplomatic visits a year, and World Trade Center Utah, a nonprofit, helps companies find buyers abroad and organizes trade missions. Utah also leans on its honorary consuls, which the state's trade director sees as a tool for commerce."
    ],
    sources: [
      T24,
      ["USTR: Utah trade data", "https://ustr.gov/countries-regions/united-states-trade-data/utah"],
      ["Utah GOEO: International Trade & Diplomacy", "https://business.utah.gov/?p=817"],
      ["KUER: Honorary consuls and Utah trade (2025)", "https://www.kuer.org/business-economy/2025-08-25/a-new-honorary-guatemalan-consul-would-add-to-utahs-worldly-links-and-trade"]
    ]
  },
  {
    id: "brine-shrimp", pillar: "trade", site: "gsl", countries: ["764", "156", "360", "218", "704", "860"],
    title: "The Brine Shrimp Barometer",
    dek: "Shrimp farms half a world away watch the Great Salt Lake's water level.",
    body: [
      "The Great Salt Lake is the world's largest source of brine shrimp cysts, supplying about 40 percent of the global market, according to reporting by the Salt Lake Tribune. Harvest began in 1950, and by the 1980s farmers discovered the cysts were ideal food for farmed shrimp and fish. Most go to hatcheries in Asia and Latin America; a 1999 state study found about 80 percent went to Thailand, China, Indonesia, and Ecuador.",
      "An industry of about 170 Utahns supports an estimated 10 million metric tons of seafood, much of it from small family farms. In 2022, record-low lake levels nearly collapsed the shrimp population. Uzbekistan's Aral Sea harvesters, working by hand in brutal winters, are the main alternative.",
      "That turns Utah's water votes into international food security decisions, made by legislators who may never think of them that way."
    ],
    sources: [
      ["Salt Lake Tribune: Who will feed the world if the Great Salt Lake collapses?", "https://sltrib.com/news/environment/2024/01/22/who-will-feed-world-if-great-salt"],
      ["Standard-Examiner: The world needs to feed 10 billion people", "https://www.standard.net/news/environment/2023/dec/09/the-world-needs-to-feed-10-billion-people-the-great-salt-lake-could-teach-us-how/"],
      ["Utah DWR: Brine shrimp harvests", "https://wildlife.utah.gov/gslep/industries/brine-shrimp-harvests.html"],
      ["University of Utah Library: GSL economic study (1999)", "https://collections.lib.utah.edu/details?id=1141125"]
    ]
  },
  {
    id: "goldman", pillar: "trade", site: "downtown", countries: ["076"],
    title: "Wall Street of the West",
    dek: "A charter quirk made Utah the home of almost all of America's industrial banks.",
    body: [
      "Utah's industrial banks, also called industrial loan companies, can be owned by commercial firms, which ordinary bank-holding rules mostly forbid. In 2019 Utah's 14 industrial banks held $140.6 billion in assets, 93.5 percent of the national total. BMW and Pitney Bowes own Utah banks, and Goldman Sachs and American Express began here as industrial banks.",
      "Goldman opened a small Salt Lake office in 2000. It grew into the firm's second-largest U.S. office and fourth-largest in the world. When Hurricane Sandy hit New York in 2012, executives said Salt Lake kept the firm running. Portuguese-speaking returned missionaries helped build software for Goldman's push into Brazil's private wealth market.",
      "A regulatory quirk turned a landlocked state into a node in global finance."
    ],
    sources: [
      ["Gardner Institute: Utah dominates industrial banking", "https://gardner.utah.edu/?p=20368"],
      ["Salt Lake Tribune: Goldman's Salt Lake office", "https://www.sltrib.com/sltrib/money/56759646-79/goldman-lake-salt-office.html.csp"]
    ]
  },
  {
    id: "inland-port", pillar: "trade", site: "inland-port", countries: ["156", "410", "392"],
    title: "The Inland Empire",
    dek: "Utah is trying to become a port without a coast.",
    body: [
      "The Legislature created the Utah Inland Port Authority in 2018. It began with Salt Lake City's Northwest Quadrant and now spans 13 project areas in 16 counties, using tax increment financing and rail investment to pull logistics inland. BNSF opened an intermodal facility near the airport with Patriot Rail and the port authority.",
      "The idea is to let goods clear between Pacific ports and the interior here, giving Utah its own leverage with Asian trading partners.",
      "The opposition is substantive: residents keep raising water, air quality, the Great Salt Lake's wetlands, and diverting future tax revenue at board meetings."
    ],
    sources: [
      ["UIPA: 2025 Annual Report", "https://le.utah.gov/interim/2025/pdf/00004521.pdf"],
      ["UIPA board minutes, May 2025", "https://www.utah.gov/pmn/files/1314589.pdf"]
    ]
  },
  {
    id: "alfalfa", pillar: "trade", site: "millard", countries: ["156"],
    title: "Exporting Our Water?",
    dek: "Alfalfa uses most of Utah's water. Some of it ships to China, but less than people think.",
    body: [
      "Alfalfa and other hay take about 68 percent of the 5.1 million acre-feet of water Utah diverts each year, according to University of Utah economist Gabriel Lozada's research; a ton of alfalfa can take about 450,000 gallons. Utah exported $126 million of alfalfa in 2020, and by Lozada's estimate about two-thirds of that year's hay exports went to China.",
      "The full picture is more complicated. A 2025 study led by Brian Richter found about a third of cattle feed grown in the Great Salt Lake basin stays there; the rest goes to Idaho, California, and overseas, mainly China and Saudi Arabia. Gov. Cox defends exports as a lifeline for rural Utah, and a 2026 Tribune analysis cautioned against making alfalfa the lake's only villain.",
      "Still, every bale shipped across the Pacific carries water Utah can't get back."
    ],
    sources: [
      ["Salt Lake Tribune: One crop uses more than half of Utah's water", "https://www.sltrib.com/news/environment/2022/11/24/one-crop-uses-more-than-half/"],
      ["Lozada: Agricultural water use, hay, and Utah's water future", "https://content.csbs.utah.edu/~lozada/Research/UtahAgWaterUseHay.docx"],
      ["UPR: Cutting back on alfalfa is essential, study finds", "https://www.upr.org/utah-news/2025-01-07/cutting-back-on-alfalfa-and-hay-crops-is-essential-to-helping-great-salt-lake-study-finds"]
    ]
  },
  {
    id: "cyber", pillar: "trade", site: "lehi", countries: ["804"],
    title: "Silicon Slopes, Global Stakes",
    dek: "Utah's tech boom is turning toward defense, and toward Ukraine.",
    body: [
      "Utah's defense industry supported about 173,700 jobs and $22.2 billion in state GDP in 2023, the Gardner Institute found. Of $5.9 billion in defense contracts, 88 percent went to ten contractors, led by Northrop Grumman.",
      "A newer layer is growing around them. The 47G consortium of aerospace, defense, and cyber companies says Utah firms had sold more than $100 million in technology to Ukraine since the war began. Startups are choosing Utah for defense work, and the state's tech economy is moving beyond software into hardware, energy, and aerospace.",
      "Silicon Slopes is no longer just consumer apps. Some of it now runs on the front lines of other countries' wars."
    ],
    sources: [
      ["Gardner Institute: Utah's defense industry", "https://gardner.utah.edu/news/utahs-defense-industry-contributed-173000-jobs-and-22-2-billion-in-state-gdp-in-2023"],
      ["KSL: US and Utah in strategic uncertainty", "https://www.ksl.com/article/51163796/us-and-utah-are-in-a-moment-of-strategic-uncertainty-defense-experts-say"],
      ["Salt Lake Tribune: Why defense startups choose Utah", "https://www.sltrib.com/news/2026/07/08/why-utah-is-headquarters-some/"]
    ]
  },
  {
    id: "mlm", pillar: "trade", site: "mlm", countries: ["156", "410", "392"],
    title: "The Direct Sales Diaspora",
    dek: "Provo exports a business model as much as a product.",
    body: [
      "Nu Skin, based in Provo, sells in about 50 markets. In 2021 it reported $2.7 billion in revenue, about 20 percent from the U.S. and about 21 percent from mainland China. By 2023 roughly three-quarters of its revenue came from outside the U.S.",
      "China shows the risk. It allows direct selling under strict rules and bans pyramid selling. Nu Skin was fined there in 2014, and its mainland China customer count fell from about 381,000 to 203,000 between 2020 and 2022.",
      "Companies like Nu Skin export a particular version of American entrepreneurship, one that reshapes how people earn a living across Asia and beyond."
    ],
    sources: [
      ["Nu Skin 2021 10-K (SEC)", "https://sec.gov/Archives/edgar/data/1021561/000114036122005656/brhc10033829_10k.htm"],
      ["Nu Skin 2023 10-K (SEC)", "https://sec.gov/Archives/edgar/data/1021561/000114036124008111/ef20015265_10k.htm"],
      ["Fortune: Nu Skin and China (2014)", "https://fortune.com/2014/08/06/nu-skin-china"]
    ]
  },
  {
    id: "beryllium", pillar: "trade", site: "spor", countries: ["156", "398"],
    title: "Beryllium Valley",
    dek: "A Juab County mine anchors America's grip on a metal every fighter jet needs.",
    body: [
      "Beryllium was found at Spor Mountain in 1959, and Materion (formerly Brush Wellman) has mined it since 1969. The Defense Department classes beryllium as strategic and critical; it goes into satellites, missiles, and fighter jets. Materion calls itself the world's only fully integrated beryllium supplier, and the Pentagon co-funded a high-purity processing plant in Ohio completed in 2011.",
      "The U.S. Geological Survey estimates U.S. mine output at about 180 metric tons in 2024, roughly 40 percent of world production. That share is often overstated, but the strategic picture holds: it is one of the few critical minerals America dominates, and much of the rest moves through China and Kazakhstan.",
      "That dominance rests on one remote mine in one Utah county."
    ],
    sources: [
      ["USGS Mineral Commodity Summaries 2025: Beryllium", "https://pubs.usgs.gov/periodicals/mcs2025/mcs2025-beryllium.pdf"],
      ["National Academies: Materion on beryllium", "https://www.nationalacademies.org/cdn/materials/9fba08e8-4d33-424f-b493-297aa4b43048"],
      ["InvestorNews: The one metal America still dominates", "https://investornews.com/critical-minerals-rare-earths/the-one-metal-america-still-dominates-for-now/"]
    ]
  },
  {
    id: "copper", pillar: "trade", site: "kennecott", countries: [],
    title: "The Copper Key",
    dek: "Bingham Canyon is a strategic asset hiding in plain sight from Salt Lake City.",
    body: [
      "Kennecott has mined Bingham Canyon since 1903. It runs one of only two copper smelters in the United States, and in 2022 it became one of only two U.S. producers of tellurium, a byproduct used in thin-film solar panels. Washington classes both copper and tellurium as critical minerals.",
      "The tellurium circuit produces about 20 tons a year, refined by 5N Plus and supplied largely to First Solar. Rio Tinto has also opened underground mining that reached full production in 2025.",
      "In a contest over the supply chains for electrification, a mine visible from downtown Salt Lake is part of America's leverage."
    ],
    sources: [
      ["Rio Tinto: Kennecott", "https://www.riotinto.com/en/Operations/us/kennecott"],
      ["Ames Laboratory: Tellurium at Kennecott", "https://www.ameslab.gov/node/1476"],
      ["Rio Tinto via SEC: Tellurium production begins", "https://www.sec.gov/Archives/edgar/data/863064/000162828022015867/ex06d11kennecotttelluriummr.htm"]
    ]
  },
  {
    id: "white-mesa", pillar: "trade", site: "white-mesa", countries: ["233"],
    title: "The Nuclear Crossroads at White Mesa",
    dek: "America's last conventional uranium mill also processes foreign material and rare earths.",
    body: [
      "The White Mesa Mill near Blanding is the only operating conventional uranium mill in the U.S. Besides ore, its owner, Energy Fuels, accepts alternate feed: other uranium-bearing material, including about 2,000 tonnes arranged in 2020 from the Silmet rare-earth plant in Sillamäe, Estonia.",
      "The trade runs both ways. The mill has exported rare earth concentrate to Estonia for separation, and now produces neodymium-praseodymium oxide itself, part of the U.S. push to reduce dependence on China.",
      "The Ute Mountain Ute community of White Mesa, a few miles south, has long called for the mill to close. That makes rural San Juan County a central node in global supply chains, and in the argument over who bears their costs."
    ],
    sources: [
      ["MIT Climate Portal: Utah's last conventional uranium mill", "https://climate.mit.edu/posts/utah-has-last-conventional-uranium-mill-country-what-does-it-do"],
      ["Salt Lake Tribune: Rare earths to Estonia", "https://www.sltrib.com/news/2021/03/22/now-utah-uranium-mill/"],
      ["World Nuclear Association: US uranium mining", "https://world-nuclear.org/information-library/country-profiles/countries-t-z/us-uranium-mining.aspx"],
      ["Energy Fuels: White Mesa Mill", "https://energyfuels.com/white-mesa-mill"]
    ]
  },

  // ================= PEOPLE =================
  {
    id: "halvorsen", pillar: "people", site: "garland", countries: ["276"], role: "Air Force pilot", years: "1920–2022",
    title: "Gail Halvorsen",
    dek: "A farm boy from Garland who dropped candy on Berlin and became the Cold War's gentlest hero.",
    body: [
      "Gail Halvorsen was born in Salt Lake City in 1920 and grew up on a farm in Garland, in Box Elder County, watching planes overhead. In 1948 he was a young cargo pilot flying supplies into West Berlin during the Soviet blockade.",
      "At Tempelhof he met children at the fence and promised to drop them candy. When they asked how they would know his plane, he said he'd wiggle his wings. He began tying candy to handkerchief parachutes. Berlin papers caught on, the airlift's commander approved it as Operation Little Vittles, and Americans mailed in candy by the ton.",
      "He returned to command Tempelhof from 1970 to 1974. From 1980 he worked with one of the children he had dropped candy to on an exchange that sent high school students between Berlin and Utah. When he died in Provo at 101, the German Embassy thanked him for his kindness."
    ],
    sources: [
      ["PBS American Experience: Gail Halvorsen", "https://www.pbs.org/wgbh/americanexperience/features/airlift-gail-halvorsen"],
      ["National WWII Museum: In memoriam, Col. Gail S. Halvorsen", "https://www.nationalww2museum.org/node/55234"],
      ["Salt Lake Tribune: Utah's Gail Halvorsen dies at 101", "https://sltrib.com/news/2022/02/17/utahs-gail-halvorsen"],
      ["U.S. Air Forces in Europe: Famed Candy Bomber dies at 101", "https://www.usafe.af.mil/News/Article-Display/Article/2944464/famed-candy-bomber-gail-halvorsen-dies-at-101/"]
    ]
  },
  {
    id: "clark", pillar: "people", site: "grantsville", countries: ["484"], role: "Diplomat", years: "1871–1961",
    title: "J. Reuben Clark Jr.",
    dek: "A Grantsville farm kid who rewrote America's policy toward Latin America, then served as ambassador to Mexico.",
    body: [
      "J. Reuben Clark Jr. was born in Grantsville, in Tooele County, in 1871 and graduated first in his class at the University of Utah. He became a State Department lawyer and, in 1928, Under Secretary of State.",
      "That year he wrote the Memorandum on the Monroe Doctrine. It rejected the idea that the doctrine gave the U.S. a license to police Latin America, the gloss Theodore Roosevelt had added, and historians have credited it with laying groundwork for the Good Neighbor policy. Some scholars argue its break with interventionism was smaller than its reputation.",
      "In 1930 President Hoover made him ambassador to Mexico, where he served until 1933 during a delicate period in relations. He then left diplomacy to join the Church's First Presidency. BYU's law school bears his name."
    ],
    sources: [
      ["Utah History Encyclopedia: J. Reuben Clark Jr.", "https://www.uen.org/utah_history_encyclopedia/c/CLARK_J_REUBEN.shtml"],
      ["Office of the Historian: Joshua Reuben Clark Jr.", "https://history.state.gov/departmenthistory/people/clark-joshua-reuben"],
      ["BYU Studies: Political isolationism revisited", "https://byustudies.byu.edu/article/political-isolationism-revisited"],
      ["The Americas (Cambridge): The Clark Memorandum myth", "https://www.cambridge.org/core/journals/americas/article/clark-memorandum-myth/CA5CEA441323FB908C46329D5350CD3E"]
    ]
  },
  {
    id: "smoot", pillar: "people", site: "smoot-house", countries: [], role: "U.S. senator", years: "1862–1941",
    title: "Reed Smoot",
    dek: "Utah's longest-serving senator, and the name on the most notorious tariff in American history.",
    body: [
      "Reed Smoot, born in Salt Lake City and a longtime Provo businessman, represented Utah in the U.S. Senate from 1903 to 1933, longer than any other Utah senator. He was also an apostle of the Church, which earned him the nickname Apostle-Senator.",
      "He chaired the Senate Finance Committee and was the chief architect of American protectionism. In 1930 the Smoot-Hawley Tariff raised average duties on imports to 53 percent, the highest in U.S. history, and other nations answered with tariffs of their own as the Depression deepened.",
      "Voters removed both Smoot and his House co-sponsor in 1932. Some historians think he is unfairly blamed for forces beyond his control, but nearly a century later his name is still the standard warning in every American debate about tariffs."
    ],
    sources: [
      ["Utah History to Go: Reed Smoot and the Smoot-Hawley Tariff", "https://historytogo.utah.gov/smoot-hawley-tariff-1930"],
      ["U.S. Senate: The Senate passes the Smoot-Hawley Tariff", "https://www.senate.gov/artandhistory/history/minute/Senate_Passes_Smoot_Hawley_Tariff.htm"],
      ["KUER: How a tariff-loving Utah senator became a cautionary tale", "https://www.kuer.org/post/how-tariff-loving-utah-senator-became-cautionary-tale-about-protectionism"]
    ]
  },
  {
    id: "sutherland", pillar: "people", site: "byu", countries: ["826", "068"], role: "Supreme Court justice", years: "1862–1942",
    title: "George Sutherland",
    dek: "An English-born Utahn whose 1936 opinion still defines how much power a president has abroad.",
    body: [
      "George Sutherland was born in England in 1862, and his family soon moved to Utah. He graduated from Brigham Young Academy, practiced law in Utah, and represented the state in Congress and the Senate before joining the Supreme Court in 1922.",
      "In 1936 he wrote the Court's opinion in United States v. Curtiss-Wright Export Corp., a case about arms sold to Bolivia during its war with Paraguay. Sutherland argued that foreign affairs power is different in origin and nature from domestic power, and he called the president the nation's sole organ in international relations.",
      "Presidents of both parties have cited the case ever since. Many scholars criticize its reasoning, but no Utahn has had a longer reach over how the United States conducts its foreign policy."
    ],
    sources: [
      ["Justia: Justice George Sutherland", "https://supreme.justia.com/justices/george-sutherland"],
      ["Teaching American History: United States v. Curtiss-Wright", "https://teachingamericanhistory.org/document/united-states-v-curtiss-wright-export-co/"],
      ["Law and History Review: Understanding Curtiss-Wright", "https://cambridge.org/core/journals/law-and-history-review/article/understanding-curtisswright/5DEAC5F91C82DCA65FA221B29CA2E355"],
      ["Reason: When the Supreme Court blessed the imperial presidency", "https://reason.com/2018/07/01/when-the-supreme-court-blessed/printer/"]
    ]
  },
  {
    id: "peterson", pillar: "people", site: "byu", countries: ["752", "056", "208"], role: "Advocate and UN delegate", years: "1906–1997",
    title: "Esther Peterson",
    dek: "The Provo daughter of Danish immigrants who served four presidents and ended her career at the United Nations.",
    body: [
      "Esther Eggertsen was born in Provo in 1906 to Danish immigrants and graduated from Brigham Young University in 1927. She became a labor organizer, and in 1948 her husband Oliver joined the Foreign Service. The family spent most of the next decade abroad, where he served as U.S. labor attaché in Sweden and later Belgium.",
      "Back in Washington she became an assistant secretary of labor under President Kennedy and led his Commission on the Status of Women. She went on to serve as a consumer adviser to Presidents Johnson and Carter and received the Presidential Medal of Freedom in 1981.",
      "In 1993 President Clinton named her a public member of the U.S. delegation to the UN General Assembly. When she died, he said she had been dedicated to promoting American values at home and abroad."
    ],
    sources: [
      ["SNAC: Esther Eggertsen Peterson", "https://snaccooperative.org/view/4578511"],
      ["AFL-CIO: Esther Eggertsen Peterson", "https://aflcio.org/about/history/labor-history-people/esther-peterson"],
      ["Clinton White House: Statement on the death of Esther Peterson", "https://clintonwhitehouse6.archives.gov/1997/12/1997-12-22-statement-by-the-president-on-death-of-esther-peterson.html"],
      ["Salt Lake Tribune: The Utah woman who served three presidents", "https://www.sltrib.com/news/2021/07/16/decades-before-utahs-poor/"]
    ]
  },
  {
    id: "huntsman-sr", pillar: "people", site: "uofu", countries: ["051", "643"], role: "Industrialist", years: "1937–2018",
    title: "Jon M. Huntsman Sr.",
    dek: "Industrialist. After Armenia's 1988 earthquake, he kept coming back for 25 years.",
    body: [
      "Jon Huntsman Sr. grew up poor and built Huntsman Corporation into a global chemical company. In December 1988 a 6.9-magnitude earthquake killed about 25,000 people in Soviet Armenia. Huntsman was among the first outsiders to commit for the long haul.",
      "He financed a concrete plant in Yerevan so Armenians could build sturdier homes, then a roofing plant, apartments, and a school in Gyumri. At the plant's 1991 dedication, with Armenia still part of the Soviet Union, he said he supported Armenian independence. His family made 46 trips over 25 years and gave about $50 million. Armenia awarded him its Medal of Honor, and his 2007 gift to Utah State University included scholarships for Armenian students.",
      "He showed how one Utahn's private diplomacy can outlast governments."
    ],
    sources: [
      ["CivilNet: Huntsman's aid to Armenia", "https://www.civilnet.am/en/?p=383959"],
      ["Philanthropy Roundtable: Armenia after the earthquake", "https://www.philanthropyroundtable.org/almanac/a-cool-billion-after-armenia-s-earthquake/"],
      ["Salt Lake Tribune: 1991 trip to Russia and Armenia", "https://www.sltrib.com/religion/local/2018/02/02/historic-1991-trip-to-russia-and-armenia-with-two-mormon-apostles-showed-huntsman-as-a-man-of-business-diplomacy-philanthropy-and-faith"],
      ["USU: Huntsmans give nearly $26 million", "https://www.usu.edu/today/story/huntsmans-give-nearly-26-million-to-utah-state-university"]
    ]
  },
  {
    id: "huntsman-jr", pillar: "people", site: "capitol", countries: ["158", "702", "156", "643"], role: "Governor and ambassador", years: "born 1960",
    title: "Jon Huntsman Jr.",
    dek: "Missionary, governor, and the only American to lead embassies in both China and Russia.",
    body: [
      "As a young missionary in Taiwan, Jon Huntsman Jr. became fluent in Mandarin and Taiwanese Hokkien. He later credited the mission with setting his course. At 32, President George H.W. Bush made him ambassador to Singapore.",
      "He went on to serve as deputy U.S. trade representative, governor of Utah from 2005 to 2009 (signing the law that created dual language immersion), ambassador to China from 2009 to 2011 under President Obama, and ambassador to Russia from 2017 to 2019 under President Trump. He was confirmed unanimously all four times.",
      "His career is the missionary-to-diplomat pipeline in one life."
    ],
    sources: [
      ["Britannica: Jon Huntsman Jr.", "https://www.britannica.com/biography/Jon-Huntsman-Jr"],
      ["Office of the Historian: Jon M. Huntsman Jr.", "https://history.state.gov/departmenthistory/people/huntsman-jon-m"],
      ["FPRI: Jon M. Huntsman", "https://www.fpri.org/contributor/jon-m-huntsman/"],
      ["Daily Universe: Huntsman signed the DLI law", "https://universe.byu.edu/?p=551394"]
    ]
  },
  {
    id: "kennedy", pillar: "people", site: "byu", countries: ["620", "616", "056", "826"], role: "Treasury secretary and Church diplomat", years: "1905–1996",
    title: "David M. Kennedy",
    dek: "Treasury secretary, NATO ambassador, then a 16-year diplomat for his church.",
    body: [
      "David M. Kennedy served a mission in Liverpool, rose to chair Continental Illinois bank, and became Richard Nixon's Treasury secretary in 1969. He was then ambassador-at-large and U.S. ambassador to NATO.",
      "In 1974 the Church named him its special representative to foreign governments, a post with no precedent. He spent 16 years negotiating for legal recognition and missionary visas. Asked by President Spencer W. Kimball to get the Church recognized in Portugal, he secured it by decree of the country's new government that year; Poland followed.",
      "BYU named its center for international studies after him in 1983, and it still carries his name."
    ],
    sources: [
      ["Office of the Historian: David Matthew Kennedy", "https://history.state.gov/departmenthistory/people/kennedy-david-matthew"],
      ["Ensign: Ambassador for the Kingdom (1986)", "https://churchofjesuschrist.org/study/ensign/1986/06/david-m-kennedy-ambassador-for-the-kingdom"],
      ["BYU RSC: Events of the Kimball administration", "https://rsc.byu.edu/firm-foundation/events-changes-during-administration-spencer-w-kimball"]
    ]
  },
  {
    id: "benson", pillar: "people", site: "welfare-square", countries: ["276", "616", "528", "203"], role: "Apostle and agriculture secretary", years: "1899–1994",
    title: "Ezra Taft Benson",
    dek: "In 1946 an apostle and farmer took Utah's welfare supplies into a ruined Europe.",
    body: [
      "In January 1946 the Church sent Ezra Taft Benson, then an apostle, to reopen its missions in Europe and get relief to members there. Over eleven months he traveled about 61,000 miles and oversaw some two thousand tons of food, clothing, and bedding from the Church welfare system.",
      "He was the first American civilian authorized to travel through all four occupied zones of Germany. That August he reached a village in former East Prussia, now Poland, where members were barely surviving. He also encouraged Dutch members to grow their own relief crops.",
      "Benson later served as President Eisenhower's agriculture secretary and as president of the Church. The 1946 mission showed what Utah's welfare system could do as foreign aid."
    ],
    sources: [
      ["Saints, Vol. 3: Brothers and Sisters", "https://www.churchofjesuschrist.org/study/history/saints-v3/part-4/32-brothers-and-sisters?lang=eng"],
      ["BYU Studies: War and peace and Dutch potatoes", "https://byustudies.byu.edu/online-book/my-fellow-servants-essays-on-the-history-of-the-priesthood/war-and-peace-and-dutch-potatoes"]
    ]
  },
  {
    id: "monson", pillar: "people", site: "temple-square", countries: ["276"], role: "Church leader", years: "1927–2018",
    title: "Thomas S. Monson",
    dek: "Twenty years of patient talks with a communist government.",
    body: [
      "Starting in the late 1960s, Thomas S. Monson spent about two decades visiting and negotiating with East German officials on behalf of the Church's isolated members there. Because the government wouldn't let its citizens travel, officials eventually suggested building a temple inside the country.",
      "Monson broke ground in Freiberg on April 23, 1983, with East German officials invited, and the temple was dedicated in June 1985. On October 28, 1988, Erich Honecker told him the Church's requests were approved, including permission for missionaries. The first ones crossed the border in March 1989, months before the Berlin Wall fell.",
      "It's a case study in patience as a diplomatic method."
    ],
    sources: [
      ["Dialogue: How missionaries entered East Germany", "https://www.dialoguejournal.com/?p=10254"],
      ["Ensign: German Democratic Republic to welcome missionary work (1989)", "https://churchofjesuschrist.org/study/ensign/1989/01/news-of-the-church/german-democratic-republic-to-welcome-missionary-work?lang=eng"],
      ["Church News: Freiberg Germany Temple", "https://www.thechurchnews.com/almanac/temples/freiberg-germany/"]
    ]
  },
  {
    id: "eubank", pillar: "people", site: "welfare-square", countries: ["756", "400"], role: "Humanitarian director", years: "",
    title: "Sharon Eubank",
    dek: "She runs the humanitarian arm of a global church from Salt Lake City.",
    body: [
      "Sharon Eubank joined the Church's welfare department in 1998, helped set up employment offices in Africa and Europe, and redesigned its wheelchair program. In 2008 she became regional director for the Middle East and North Africa, and in 2011 she was named worldwide director of what is now Latter-day Saint Charities.",
      "From 2017 to 2022 she also served in the general presidency of the Relief Society, a women's organization with millions of members. She has spoken at the United Nations in Geneva on refugees and religious discrimination, and now directs the Church's Humanitarian Services.",
      "In 2025, as Washington cut foreign aid, she argued that ordinary people would have to fill more of the gap."
    ],
    sources: [
      ["ICLRS: Sharon Eubank", "https://www.iclrs.org/sharon-eubank"],
      ["Church News: Eubank speaks at UN summit (2019)", "https://churchofjesuschrist.org/church/news/sister-sharon-eubank-speaks-at-un-summit-on-helping-refugees-preventing-religious-discrimination?lang=eng"],
      ["Salt Lake Tribune: Jana Riess interviews Eubank (2025)", "https://www.sltrib.com/religion/2025/09/16/qa-with-sharon-eubank-director-lds/"]
    ]
  },
  {
    id: "cannon", pillar: "people", site: "temple-square", countries: [], role: "Missionary and translator", years: "1827–1901",
    title: "George Q. Cannon",
    dek: "A 23-year-old missionary who started Utah's ties to the Pacific.",
    body: [
      "In December 1850, ten young Latter-day Saint missionaries arrived in Honolulu, then capital of an independent kingdom. George Q. Cannon, not quite 24, soon realized he could do little by preaching only to the island's white residents, and set out to learn Hawaiian.",
      "With Hawaiian convert Jonathan Nāpela, he translated the Book of Mormon into Hawaiian, finishing in 1853; it was printed in 1855, the book's first translation into a non-European language. Cannon later became an apostle and a counselor in the Church's First Presidency.",
      "His mission began a 175-year relationship between Utah and Polynesia that now shapes the state's population."
    ],
    sources: [
      ["BYU RSC: The ten pioneering missionaries of the Sandwich Islands", "https://rsc.byu.edu/go-ye-all-world/ten-pioneering-missionaries-sandwich-islands-1850-54"],
      ["Church History: Hawai‘i overview", "https://churchofjesuschrist.org/study/history/global-histories/hawaii/hi-overview"]
    ]
  }
];

// Ways readers can strengthen Utah's ties abroad. Shown in the "Get involved" section.
BD.getInvolved = [
  { title: "Host an international visitor", text: "Utah Global Diplomacy matches volunteer families with State Department visitors for a home-cooked dinner, and offers a citizen diplomacy certificate.", url: "https://www.utahdiplomacy.org/programs/international-exchange-programs", org: "Utah Global Diplomacy" },
  { title: "Meet the consuls", text: "The Utah Consular Corps holds public events with the career and honorary consuls who represent more than two dozen countries here.", url: "https://utahconsuls.org/about", org: "Utah Consular Corps" },
  { title: "Help Utah businesses go global", text: "World Trade Center Utah runs export training, international forums, and trade missions; its events are open to business owners and students.", url: "https://www.utahbusiness.com/archive/2023/04/21/world-trade-center-utah-is-helping-small-businesses-go-global/", org: "World Trade Center Utah" },
  { title: "Welcome new neighbors", text: "Volunteer, intern, or mentor with the International Rescue Committee in Salt Lake City, which helps refugees and asylees rebuild their lives here.", url: "https://www.rescue.org/SLC", org: "IRC Salt Lake City" },
  { title: "Eat with intention", text: "Spend your restaurant money at immigrant- and refugee-owned kitchens. The IRC's Spice Kitchen Incubator helps new arrivals launch food businesses you can find at markets and events.", url: "https://rescue.org/announcement/programs-and-services-salt-lake-city", org: "Spice Kitchen Incubator" },
  { title: "Go to the festival", text: "Swiss Days in Midway, the Scandinavian Heritage Festival in Ephraim, and the Greek Festival in Salt Lake City celebrate the countries that shaped Utah. Go, and talk to the people running the booths.", url: "https://multicultural.utah.gov/swiss-days-in-utah/", org: "Utah Division of Multicultural Affairs" },
  { title: "Join a village partnership", text: "Utah nonprofits such as CHOICE Humanitarian and the Ouelessebougou Alliance welcome volunteers, donors, and expedition members.", url: "https://choicehumanitarian.org/our-mission/", org: "CHOICE Humanitarian" },
  { title: "Serve on a sister-city board", text: "Salt Lake City recruits residents for its Sister Cities Advisory Board, which manages exchanges with six cities abroad.", url: "https://www.slc.gov/ed/sister-cities-program", org: "Salt Lake City Sister Cities" }
];
