# Beehive Diplomacy — design notes

Adapted in spirit from the DESIGN.md idea (a plain-text design system an editor
or coding agent can read), not copied from any brand in that collection. The
site's own language is a warm editorial atlas: ivory paper, deep teal ink,
honey accents, Fraunces display serif with Inter for UI, hairline rules, small
uppercase eyebrows, and pill tags for continents and topics.

## Words

- **Atlas** = the whole collection and site ("an interactive atlas").
- **Map** = the interactive map and the world map. Readers are not asked to
  learn the atlas/map distinction; map copy stays to a heading and one line.
- **The World Table** = the food directory at `/eat/` (not a map). Topics
  are one word each: Government, Security, Trade, Faith, Education,
  Heritage, Diplomacy, People.
- Most stories are about **institutions** (a capitol, campus, congregation,
  base, business, or community). Copy leads with institutions; the People
  section profiles individual Utahns abroad.

## Logo

Bee-and-globe mark supplied by the editor (generated image, teal/gold vintage
globe with a gold orbit ring and a detailed bee): `public/logo.webp`
(320px, transparent, trimmed) in header/footer on both pages; favicon is a
tight globe-and-bee crop (`public/favicon.png` 64px, `apple-touch-icon.png`
180px on cream) chosen over the full mark for legibility at 16px. The old
hive-globe SVG symbol and `favicon.svg` are no longer referenced.
The splash keeps the original illustrated Utah panorama (Great Salt Lake,
Wasatch Range, State Capitol, and Delicate Arch) at the editor's request.

## Splash and food hero

- Splash: the moving globe (drag, keyboard, pause, reduced-motion aware)
  rises over the original illustrated panorama (`public/art/utah.webp`:
  Great Salt Lake, the Wasatch Range, the Utah State Capitol, and Delicate
  Arch), restored at the editor's request. The footer is the big wordmark
  only, no panorama. Institution-forward copy and the story/place/country stats carry
  the atlas's actual subject above it.
- The World Table (`/eat/`): splash with the three-dishes illustration
  (`public/art/table.webp`) and "Passport not required."; a directory of
  restaurants and markets only, sortable by county or by country represented,
  with continent/craving chips and a secondary synonym search. Licensed dish
  photos are captioned as classics of the cuisine, not the kitchen's plate.
  "A few places to try" holds at most one place per continent.

## Featured stories

Five featured stories chosen by the editor, in his order: Seoul Mates, The
Night at the Bolshoi, Field Clinics in Rural Morocco, Doubling Their
Weight, and The Tongan Capital of America. No continent labels. The same
five are integrated into the map panel's start state; "Show on map" flies
to the Utah place, the title opens the story. The Utah map zooms to 128×
so dense Salt Lake City clusters separate.

## Images

- Photographs only with a verified license and recorded credit
  (`public/features/credits.json`, `public/portraits/credits.json`;
  `public/photos.js` is generated from them). Prefer public domain and
  CC BY / CC BY-SA from Wikimedia Commons, the National Archives, the Library
  of Congress, and federal sources. Download and optimize locally; never
  hotlink, and never use AI-generated fake documentary photos.
- Stories and people without a licensable photograph get no image at all —
  clean text layout, never a placeholder graphic or fake photo.

## Tokens

Light: bg `#fcfaf4`, text `#142f3c`, honey `#945112`, mark `#bc7317`,
sky `#c4d9da`, sunset `#f7dfa8`, rust `#995025`, band `#f4efe3`.
Dark: bg `#101c26`, text `#fff4dd`, honey `#f3bb62`, mark `#f2b751`.
Topic and continent colors share one eight-hue set defined in
`public/data/core.js` and `public/eat.js`.

Theme is set by the editor in `/admin` (Day / Night / Auto, stored as
`theme` in `adm:content`, default Auto). Day/Night force that theme for
every visitor: the worker injects `data-theme` into public HTML before
first paint, and CSS dark rules key off it. Auto injects nothing and each
visitor's operating system (`prefers-color-scheme`) governs. There is no
visitor-facing toggle. HTML is cached 60s, so a change reaches visitors
within about a minute.

## Admin mode and analytics

`/admin` is the editor. It opens from alexanderbhill.com/admin, which signs you
in with a one-time pass; there is no password in this repository. It can reorder featured stories,
edit story/person/restaurant text with bold/italic/links, replace photos and
captions, hide or add stories, people, and restaurants, and view analytics.
Topic (one-word list), Utah place, and countries are editable for every
story/person, as are a restaurant's country, continent, kind, county, city,
and address. The place picker can create a new Utah place (name, city,
county, latitude/longitude for the pin) and the country picker a new country
record (name, optional flag, optional coordinates for a world-map dot/arc);
both persist in the overlay (`sites` / `countries` in `adm:content`) and
merge into the public map, filters, drawer, search, and stats.
Edits persist in the existing `FEEDBACK` KV namespace (`adm:content`,
`adm:photo:<id>`) and apply live: public pages fetch `/api/content` and merge
overrides over the built-in data, falling back to the built-in site if the
API is unavailable. Uploaded photos are served from `/api/photo/<id>`.
An Inbox tab lists form submissions (error reports and suggestions/ideas,
stored by `src/worker.js` as `error:`/`suggestion:` KV keys) newest-first
with an unread badge; submissions can be marked read/unread, archived, or
deleted, and filtered by type. The admin Day/Night/Auto control sets the
site-wide theme visitors see (see Theme above); the admin chrome previews
the same choice. The map defaults to the World view; World Table county and
country groups start collapsed as accordions.

Analytics are privacy-light and first-party: a beacon records path, date,
Cloudflare country/region/city, referrer host, and device class into daily
KV aggregates (`an:day:<date>`). No cookies, no raw IP or user-agent stored;
visitors are counted with a daily rotating hash. Data starts at deploy.
