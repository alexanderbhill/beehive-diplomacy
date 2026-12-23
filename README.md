# Beehive Diplomacy

How Utah’s capitol, campuses, congregations, bases, businesses, and communities connect the state to the world, mapped place by place. Most stories are about institutions; a smaller set profiles individual Utahns abroad.

Every story lives on a map. Tap a hexagon in Utah to see its stories, with dotted rays pointing toward the countries it reaches. Switch to **The World** to start from a country instead: arcs draw back to Utah, and the panel lists every story and tie.

> **The live site is now the redesign in `atlas/`.** Edit content in `atlas/public/data/`, then run `node atlas/build-index.mjs` and `node atlas/verify.mjs`. The top-level `public/` folder is the previous version, kept for reference. See `atlas/README.md`. Sections below that mention `public/` describe the previous layout.

## What's in it

- **Utah view**: hexagons sized by story count and colored by topic; one-tap topic chips that hide every other place; "Zoom to the Salt Lake Valley" and "Whole state"; on phones, a selection opens as a bottom sheet.
- **World view**: countries shaded darker for more ties; networks (Five Eyes, Immigrant roots, Utahns abroad, Language reach, Nonprofit partners, Great Salt Lake), each with a clear "← All ties" way back.
- **Menu**: a dropdown with every topic as an accordion of its stories, plus the food map.
- Below the map: **Stories** (accordions by topic; never filtered by the map), **People**, a short note on how stories were chosen, and **Moments** (timeline) at the very bottom.
- **Featured stories**: one from each inhabited continent (North America, South America, Europe, Africa, Asia, and Oceania), labeled by continent, and integrated into the map panel’s “Choose a place on the map” start state with “Show on map” buttons.
- **Terminology**: the *atlas* is the whole collection/site; the *map* is the interactive map (and the food map). Nav and headings follow that rule.
- **Food map** at `/eat` ("Passport not required"): non-chain, internationally focused restaurants, markets, and cultural places across Utah, colored and filtered by continent.
- **Suggestions and error reports**: a form posts to `/api/feedback`, which stores each note in the `beehive-diplomacy-feedback` KV namespace (Cloudflare dashboard → Storage & Databases → KV).
- **Shareable links** with their own titles and previews: `/story/hill-afb`, `/country/morocco`, `/site/gsl`, `/world`.
- **Not indexed by search engines** (`X-Robots-Tag: noindex` and a robots meta tag).

## Editing content

Content lives in `public/data/`:

- `core.js`: `BD.pillars` (topics), `BD.sites` (places on the Utah map), `BD.countries` (keyed by ISO numeric code; places that aren't modern countries, like the Kingdom of Hawaiʻi, carry a `point`), `BD.threads`, and `BD.timeline`.
- `stories-gov-trade-defense.js`, `stories-faith-edu.js`, `stories-heritage.js`, `stories-civic-people.js`: the stories, each with topic, site, countries, title, dek, body paragraphs, and sources. People also have `role` and `years`.
- `eats.js`: the food map (`BD.eats` and `BD.eatSources`).

House style: stories are stories (a narrative built from details in the records, little commentary); always use the Oxford comma; don't cite Wikipedia (cite the sources it uses); avoid citing the same website twice in one story.

If you add a data file, add a `<script>` tag for it in `public/index.html` and an `import` in `src/worker.js`. Push to `main` and Cloudflare redeploys automatically.

## Run locally

```sh
npx wrangler dev
```

## Deploy

This repo is a Cloudflare Worker with static assets (`wrangler.jsonc`). `src/worker.js` handles page routes (to set per-page preview tags), the noindex header, and the feedback endpoint; everything else is served from `./public`. Every push to `main` redeploys through Workers Builds.

Map data: Natural Earth via [world-atlas](https://github.com/topojson/world-atlas), U.S. Census via [us-atlas](https://github.com/topojson/us-atlas). Built with D3.
