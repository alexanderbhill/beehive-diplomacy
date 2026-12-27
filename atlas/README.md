# Beehive Diplomacy
## Utah in the World

This package contains the redesigned site, a Cloudflare Worker adapter, the route and image credits, and an offline verification script. It does not contain credentials, private feedback, the original Worker source, or a database. Opening an HTML file from the desktop will leave out the map data. Use the local preview below.

### Run a local preview

Use Node.js 22 or newer. From the extracted folder, run the following commands.

```sh
node verify.mjs
npx wrangler@4 dev --local
```

Open the local URL Wrangler prints. Stop with Ctrl+C. The sample configuration has no public route. The first Wrangler run may need to download the tool. Neither command deploys the site.

### Integrate with the existing Worker

These instructions are for the maintainer of the existing Cloudflare project. Keep the existing Worker name, custom settings, routes, secrets, databases, and access controls. Use a branch or backup so the existing version can be restored. The adapters assume a standard ES module Worker with a default object export and a fetch handler.

1. Copy this folder into the existing Worker repository as `atlas/`. The site assets live in `atlas/public/`. Check for editorial changes made since December 20, 2026 before adopting this content snapshot.
2. In the project root create a new entry module such as `entry-atlas.mjs`. Adjust the first import to the real path of the original Worker.

```js
import existing from './src/index.js';
import { attachAtlas } from './atlas/atlas.mjs';
export default attachAtlas(existing);
```

3. In the existing Wrangler configuration, set the main entry to `entry-atlas.mjs`. Merge the following assets block into the current configuration. The example assumes the file lives in the repository root.

```json
{
  "main": "entry-atlas.mjs",
  "assets": {
    "directory": "./atlas/public",
    "binding": "ASSETS",
    "html_handling": "none",
    "run_worker_first": true
  }
}
```

4. If the Worker already has static assets, keep any private or administrative routes in their existing handler and bring forward the supporting public files it still needs. The adapter serves only its catalogued assets and atlas routes. Put any existing authorization, logging or headers needed on every request ahead of the atlas handler. Preserve any named exports, such as Durable Object classes, in the new entry module.
5. Run the existing project's local development command. Verify the checks below before releasing with its normal deployment process. The sample `wrangler.jsonc` is for testing the standalone build locally. A standalone deployment cannot reproduce the original private feedback service.

### Check the installation

- Visit `/`, `/world`, `/country/japan`, `/site/japantown`, `/story/halvorsen` and `/eat/`. Refresh each page. The adapter generates titles and sharing metadata for deep links.
- Drag the globe. Press R while the globe has keyboard focus to cycle routes, Enter to read, Home to recenter, or Space to pause. Check that reduced motion starts paused.
- Search for Japan, open a story, return to the map, and switch light and dark modes. Test a food search for “sambusa.”
- Direct submissions to `/api/feedback` are enabled on the production host `beehive.alexanderbhill.com`, on `beehive-diplomacy.alexander-079.workers.dev`, and on localhost previews, when the integrated Worker (with the feedback handler) is attached. Other hosts stay in copy-a-note preview mode. If the deployment domain changes, update the host allowlist in `atlas.mjs` and `public/app.js`.
- The verification script checks forwarding against an in-memory stand-in without sending any feedback, including that the production host enables the form and unknown hosts do not.

### Maintain the edition

- Edit story, location and food records in `public/data/`. The content and byline belong to the original Beehive Diplomacy project by Alexander Hill. Featured stories (five, chosen by the editor) default in `public/app.js` and can be changed in the `/admin` editor (opened from alexanderbhill.com/admin) (see DESIGN.md; edits persist in KV and apply live via `/api/content`, as do story/restaurant text, topic/place/countries (including admin-created places and countries), photo, caption, hide, and add operations, plus first-party analytics and the Day/Night/Auto site theme). topics are one word each. The food directory is The World Table at `/eat/` (restaurants and markets, sorted by county or country represented). Story photographs are recorded in `public/features/credits.json` and portraits in `public/portraits/credits.json`; `public/photos.js` is generated from those two files, so regenerate it after adding an image. Stories and people without a licensable photograph get no image, never a placeholder or fake photo.
- Edit page layout in `public/index.html` and `public/eat/index.html`. The shared journal design is in `public/journal.css`, with the retained map and component styles in `public/styles.css`. The interactive sphere and elevated routes are in `public/globe.js`.
- Run `node build-index.mjs` after adding assets or changing titles, routes or descriptions, then run `node verify.mjs` again. Keep `catalog.mjs` alongside `atlas.mjs`.
- To roll back, restore the previous entry and assets configuration, then restore the prior release through the project's existing deployment process.

### Sources and reuse

The footer links to the image sources and licenses. Corresponding records are in `public/portraits/credits.json`, `public/features/credits.json` and `public/photos.js`. Keep the photographer and license links with redistributed images. The food illustration in the home-page band and the globe artwork were created with generative AI; the bee-and-globe logo was supplied by Alexander Hill (generated image); the Utah panorama on the splash was created with generative AI. World Table dish photographs are licensed Wikimedia Commons images recorded in `public/eats-photos/credits.json`, captioned as classics of each cuisine. The globe uses Natural Earth shaded relief and world-atlas boundaries. The Utah map uses U.S. Census data via us-atlas. Font licenses appear in `public/fonts/`. D3 and TopoJSON license notices are included at the package root.

[Cloudflare asset bindings](https://developers.cloudflare.com/workers/static-assets/binding/) · [HTML routing](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/) · [Natural Earth](https://www.naturalearthdata.com/)

