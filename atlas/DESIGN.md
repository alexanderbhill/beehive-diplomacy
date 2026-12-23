# Beehive Diplomacy — design notes

Adapted in spirit from the DESIGN.md idea (a plain-text design system an editor
or coding agent can read), not copied from any brand in that collection. The
site's own language is a warm editorial atlas: ivory paper, deep teal ink,
honey accents, Fraunces display serif with Inter for UI, hairline rules, small
uppercase eyebrows, and pill tags for continents and topics.

## Words

- **Atlas** = the whole collection and site ("About this atlas", "an
  interactive atlas").
- **Map** = the interactive map, the world map, and the food map. Nav,
  headings, and buttons that point at a map say "Map", never "Atlas".
- Most stories are about **institutions** (a capitol, campus, congregation,
  base, business, or community). Copy leads with institutions; the People
  section profiles individual Utahns abroad.

## Logo

Original hive-globe mark: a pointy-top hexagon (honeycomb cell and map
hexagon), a solid beehive dome whose bands double as globe latitudes with a
meridian pair, an arched door, a horizon line, and one solid route arc ending
in a dot. Two optical sizes: the header/footer symbol in `public/index.html`
and `public/eat/index.html`, and a bolder simplified `public/favicon.svg`
(teal `#102d3c` tile, honey `#f2b751` mark) that stays legible at 16px.
The splash keeps the original illustrated Utah panorama (Great Salt Lake,
Wasatch Range, State Capitol, and Delicate Arch) at the editor's request.

## Splash and food hero

- Splash: the moving globe (drag, keyboard, pause, reduced-motion aware)
  rises over the original illustrated panorama (`public/art/utah.webp`:
  Great Salt Lake, the Wasatch Range, the Utah State Capitol, and Delicate
  Arch), restored at the editor's request. The same panorama closes the
  footer. Institution-forward copy and the story/place/country stats carry
  the atlas's actual subject above it.
- Food map: a hex plate — one hexagon per food place (63), colored by
  continent with counts in the legend — mirroring the globe's footprint.
  Discovery is craving-first (chips plus synonym search with match reasons),
  not a bare search box.

## Featured stories

Exactly one featured story per inhabited continent, labeled with a continent
pill, in west-to-east order: North America, South America, Europe, Africa,
Asia, Oceania. The same six are integrated into the map panel's
"Choose a place on the map" start state; "Show on map" flies to the Utah
place, the title opens the story.

## Images

- Photographs only with a verified license and recorded credit
  (`public/features/credits.json`, `public/portraits/credits.json`;
  `public/photos.js` is generated from them). Prefer public domain and
  CC BY / CC BY-SA from Wikimedia Commons, the National Archives, the Library
  of Congress, and federal sources. Download and optimize locally; never
  hotlink, and never use AI-generated fake documentary photos.
- Stories without a licensable photograph get a designed plate (pillar-colored
  hexagon, dotted route, site name, and countries) in the drawer.

## Tokens

Light: bg `#fcfaf4`, text `#142f3c`, honey `#945112`, mark `#bc7317`,
sky `#c4d9da`, sunset `#f7dfa8`, rust `#995025`, band `#f4efe3`.
Dark: bg `#101c26`, text `#fff4dd`, honey `#f3bb62`, mark `#f2b751`.
Topic and continent colors share one eight-hue set defined in
`public/data/core.js` and `public/eat.js`.
