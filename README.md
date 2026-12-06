# Beehive Diplomacy

How a landlocked state became one of America's most consequential actors on the world stage.

An interactive site where every article lives on a map. Hover over a place in Utah (Hill AFB, Dugway, Temple Square, the Great Salt Lake…) to preview its articles, with dotted rays pointing toward the countries it reaches. Click a place or country for direct links. Switch to **The World** to start from a country instead: arcs draw back to Utah, and the panel lists every tie, story and Utah site involved.

## What's in it

- **Utah view**: hexagon markers sized by story count and colored by pillar; bearing-accurate rays to partner countries; zoom to the Wasatch Front.
- **World view**: countries shaded by number of ties; hover to draw the line home; click for the full picture, including what's still to research.
- **Threads**: Five Eyes, the governor's trade missions, Utahns abroad, language reach, dying saline lakes, the Pacific bloc, the brine shrimp trail.
- **People**: profiles of Utahns who made a difference abroad.
- **Light and dark mode**, remembered per browser.
- **Article reader**: short researched articles with sources, "the hard question," and links to the places and countries involved.
- Pillar filters, a timeline of key moments, search (press `/`), "Surprise me," and shareable links (`#story/hill-afb`, `#country/504`, `#site/gsl`).

## Editing content

Everything lives in `public/data/stories.js`:

- `BD.sites`: places on the Utah map (approximate lon/lat).
- `BD.countries`: keyed by ISO numeric code (Morocco is `"504"`), with summary, ties and research notes.
- `BD.stories`: each article's pillar (`gov`, `soft`, `hard`, `econ`, `people`), site, countries, title, dek, body paragraphs, hard question and sources.
- `BD.timeline`: the Moments strip; each entry opens an article.

Edit the file and push; Cloudflare redeploys automatically.

## Run locally

```sh
cd public && python3 -m http.server 8000
```

## Deploy on Cloudflare

This repo is a Cloudflare Workers static-assets project (`wrangler.jsonc`, serving `./public`). No build step is needed.

1. In the Cloudflare dashboard, go to **Workers & Pages → Create → Import a repository**, and pick this repo.
2. Leave the build command empty; the deploy command is `npx wrangler deploy`.
3. Every push to `main` redeploys automatically.

Or from your machine: `npx wrangler deploy`.

Map data: Natural Earth via [world-atlas](https://github.com/topojson/world-atlas), U.S. Census via [us-atlas](https://github.com/topojson/us-atlas). Built with D3.
