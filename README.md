# Beehive Diplomacy

Utah's foreign relations, mapped place by place.

An interactive site where every article lives on a map. Tap or click a place in Utah (Hill AFB, Dugway, Temple Square, Spanish Fork…) to see its articles, with dotted rays pointing toward the countries it reaches. Switch to **The World** to start from a country instead: arcs draw back to Utah, and the panel lists every tie, article, and Utah site involved.

## What's in it

- **Utah view**: hexagons sized by article count and colored by category; bearing-accurate rays to partner countries; tapping a crowded spot zooms in or lists the nearby places; a "Jump to a place" menu for keyboard and screen-reader users.
- **World view**: countries shaded by number of ties; threads (Five Eyes, European roots, Utahns abroad, language reach, nonprofit partners, saline lake science, the Pacific bloc, the brine shrimp trail); a "Jump to a country" menu.
- **Categories**: State Government & Law, Defense & Security, Trade & Resources, Church & Missionaries, Universities & Science, Heritage & Culture, Nonprofits & Citizen Diplomacy, and People.
- **People**, **Every article by category**, **Strengthen the ties yourself**, and **How ties were chosen** sections.
- **Suggestions and error reports**: a form posts to `/api/feedback`, which stores each note in the `beehive-diplomacy-feedback` KV namespace. Read them in the Cloudflare dashboard under **Storage & Databases → KV**.
- **Shareable links** with their own titles and previews: `/story/hill-afb`, `/country/morocco`, `/site/gsl`, `/world`. Old `#story/…` and `#country/504` links still work.
- **Not indexed by search engines** (`X-Robots-Tag: noindex` and a robots meta tag).

## Editing content

Everything lives in `public/data/stories.js`:

- `BD.pillars`: the categories, with a one-line description each.
- `BD.sites`: places on the Utah map (approximate lon/lat; `label` is the short name drawn on the map).
- `BD.countries`: keyed by ISO numeric code, with summary, ties, and sources. URL slugs come from the name.
- `BD.stories`: each article's category, site, countries, title, dek, body paragraphs, and sources. People also have `role` and `years`.
- `BD.timeline` and `BD.getInvolved`.

House style: always use the Oxford comma, don't cite Wikipedia (cite the sources it uses), and avoid citing the same website twice in one article.

Edit the file and push; Cloudflare redeploys automatically.

## Run locally

```sh
npx wrangler dev
```

## Deploy

This repo is a Cloudflare Worker with static assets (`wrangler.jsonc`). `src/worker.js` handles page routes (to set per-page preview tags), the noindex header, and the feedback endpoint; everything else is served from `./public`. Every push to `main` redeploys through Workers Builds.

Map data: Natural Earth via [world-atlas](https://github.com/topojson/world-atlas), U.S. Census via [us-atlas](https://github.com/topojson/us-atlas). Built with D3.
