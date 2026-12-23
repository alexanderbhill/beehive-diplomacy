// Stories proposed from the old food map's purple "Around the world" tiles
// (Chunk B, food pivot — NOT yet wired into core.js/index.html; coordinator integrates).
//
// The third purple tile, Moon's Rare Books, needs no new story: it already has one
// on the main map ("Show and Tell at Moon's", id "moons", in stories-civic-people.js).
//
// COORDINATOR: these two stories use site ids that do not exist in BD.sites yet.
// Add to core.js BD.sites before wiring this file in:
//   { id: "peace-gardens", name: "International Peace Gardens", label: "Peace Gardens", place: "Salt Lake City", lon: -111.912, lat: 40.750 },
//   { id: "cultural-celebration", name: "Utah Cultural Celebration Center", label: "Cultural Celebration Center", place: "West Valley City", lon: -111.923, lat: 40.713 },
// Pillar ids are the existing ones ("culture" = Immigrants & Heritage); relabel as needed.
globalThis.BD = globalThis.BD || {};
BD.stories = BD.stories || [];
BD.stories.push(
  {
    id: "peace-gardens", pillar: "culture", site: "peace-gardens",
    countries: ["392", "484", "231", "776", "250", "300"],
    title: "Twenty-Eight Gardens on the Jordan River",
    dek: "In Jordan Park, Utah's immigrant communities each keep a garden for the country they came from.",
    body: [
      "In 1939, Mrs. Otto Wiesley, Citizenship Chair of the Salt Lake Council of Women, proposed a lesson in peace and understanding between nations: a garden in Jordan Park where each of Utah's nationality groups would plant a plot for its homeland. The dedication was meant to coincide with Utah's Centennial Celebration in 1947, but World War II interrupted the work, and the International Peace Gardens did not open until 1952. The city calls it one of only two peace gardens in the United States.",
      "Each participating group beautifies its own section at its own expense, and the city Parks Division maintains the grounds. The Japanese garden, dedicated in 1950, was the first completed; its three stone lanterns were shipped from the Emperor's Palace Garden with the aid of General MacArthur. The German garden followed in 1951, the Chinese garden in 1953, and the Danish, Dutch, and Swedish gardens in 1955. Later arrivals include the Indian garden, marked by a bronze Preaching Buddha given by the Indian government in 1966, the African garden flying the Ethiopian flag from 1976, the French garden with its miniature Eiffel Tower from 1999, and the Tongan garden, dedicated in 1997.",
      "Twenty-eight countries from the Americas, Europe, Africa, and Asia are represented along the Jordan River at 900 West and 1000 South. Walk the paths and the atlas becomes a stroll: a Welsh harp, a Greek colonnade, a Mexican Olmec head, and a cedar of Lebanon, each planted and tended by Utahns remembering somewhere else."
    ],
    sources: [
      ["Salt Lake City Public Lands: International Peace Gardens", "https://www.slc.gov/parks/parks-division/international-peace-gardens/"],
      ["International Peace Gardens of SLC: Represented countries", "https://www.internationalpeacegardens.com/countries"]
    ]
  },
  {
    id: "cultural-celebration-center", pillar: "culture", site: "cultural-celebration",
    countries: ["484"],
    title: "The City That Built a Hall for Its Cultures",
    dek: "West Valley City opened the Utah Cultural Celebration Center in 2003, and Mexico sent an Olmec head.",
    body: [
      "West Valley City is young — incorporated only in 1980 — and it grew up diverse. Refugees from Southeast Asia after the Vietnam War, Pacific Islander families, and Hispanic immigrants all found housing there, and by 2010 it was Utah's most ethnically diverse city, with minorities making up 45 percent of the population. In 2003 the city opened the Utah Cultural Celebration Center at 1355 West 3100 South to celebrate that diversity on purpose.",
      "A year later, in May 2004, a replica Olmec colossal head arrived as a gift from Veracruz, Mexico, and took its place at the center — an ancient face from the Gulf Coast watching over a suburban arts hall. It remains the building's most surprising greeter, and a reminder that the ties celebrated inside run to real places abroad, not just to heritage in the abstract.",
      "Today the center is a working hall rather than a museum: galleries, festivals, concerts, dance, and community celebrations, where people from diverse backgrounds, in the center's own words, connect, exchange ideas, inspire creativity, nurture relationships, share cultural traditions, and learn from one another. In Utah's second-largest city, that calendar is the point."
    ],
    sources: [
      ["Utah Cultural Celebration Center", "https://www.culturalcelebration.org/"],
      ["West Valley City: History of West Valley City", "https://www.wvc-ut.gov/our_community/about_us/history_of_west_valley_city/index.php"],
      ["Deseret News: Mexican head heading to West Valley (2004)", "https://www.deseret.com/2004/5/6/19827265/mexican-head-heading-to-west-valley/"]
    ]
  }
);
