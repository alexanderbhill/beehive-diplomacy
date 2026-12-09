// Beehive Diplomacy Worker
// - Serves index.html with per-page titles and preview tags for shared links (/story/…, /country/…, /site/…)
// - Tells search engines not to index the site
// - Accepts suggestions and error reports at POST /api/feedback and stores them in KV
import "../public/data/core.js";
import "../public/data/stories-gov-trade-defense.js";
import "../public/data/stories-faith-edu.js";
import "../public/data/stories-heritage.js";
import "../public/data/stories-civic-people.js";

const BD = globalThis.BD;
const SITE = "Beehive Diplomacy";
const DEFAULT_DESC = "An interactive map of Utah's ties abroad: the bases, campuses, congregations, companies, and communities that connect Utah to the world.";
const slugify = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const storyById = Object.fromEntries(BD.stories.map(s => [s.id, s]));
const siteById = Object.fromEntries(BD.sites.map(s => [s.id, s]));
const countryBySlug = {};
for (const [id, c] of Object.entries(BD.countries)) { countryBySlug[slugify(c.name)] = c; countryBySlug[id] = c; }

function metaFor(path) {
  const [type, id] = path.replace(/^\/+|\/+$/g, "").split("/");
  if (type === "story" && storyById[id]) {
    const s = storyById[id];
    return { title: `${s.title} — ${SITE}`, ogTitle: s.title, desc: s.dek, type: "article" };
  }
  if (type === "country" && countryBySlug[id]) {
    const c = countryBySlug[id];
    return { title: `${c.name} and Utah — ${SITE}`, ogTitle: `${c.flag} ${c.name} and Utah`, desc: c.summary };
  }
  if (type === "site" && siteById[id]) {
    const s = siteById[id];
    const n = BD.stories.filter(x => x.site === id).length;
    return { title: `${s.name} — ${SITE}`, ogTitle: `${s.name}, ${s.place}`, desc: `${n} ${n === 1 ? "story" : "stories"} about how ${s.name} connects Utah to the world.` };
  }
  if (type === "world") return { title: `The World — ${SITE}`, ogTitle: `Utah's ties, country by country`, desc: DEFAULT_DESC };
  return null;
}

class SetContent { constructor(v) { this.v = v; } element(el) { el.setAttribute("content", this.v); } }
class SetText { constructor(v) { this.v = v; } element(el) { el.setInnerContent(this.v); } }

async function servePage(request, env, url) {
  const res = await env.ASSETS.fetch(new Request(new URL("/", url), request));
  const m = metaFor(url.pathname);
  const image = new URL("/og-image.png", url).toString();
  const canonical = new URL(url.pathname, url).toString();
  let rw = new HTMLRewriter()
    .on('meta[property="og:image"]', new SetContent(image))
    .on('meta[name="twitter:image"]', new SetContent(image))
    .on("head", { element(el) { el.append(`<meta property="og:url" content="${canonical}">`, { html: true }); } });
  if (m) {
    rw = rw.on("title", new SetText(m.title))
      .on('meta[name="description"]', new SetContent(m.desc))
      .on('meta[property="og:title"]', new SetContent(m.ogTitle))
      .on('meta[property="og:description"]', new SetContent(m.desc))
      .on('meta[name="twitter:title"]', new SetContent(m.ogTitle))
      .on('meta[name="twitter:description"]', new SetContent(m.desc));
    if (m.type) rw = rw.on('meta[property="og:type"]', new SetContent(m.type));
  }
  const out = rw.transform(res);
  const headers = new Headers(out.headers);
  headers.set("X-Robots-Tag", "noindex, nofollow");
  headers.set("Cache-Control", "public, max-age=300");
  return new Response(out.body, { status: 200, headers });
}

const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json", "X-Robots-Tag": "noindex" } });
const clip = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");

async function feedback(request, env) {
  if (!env.FEEDBACK) return json({ error: "Feedback storage isn't set up yet." }, 503);
  const origin = request.headers.get("Origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ error: "Not allowed." }, 403);
  let body;
  try { body = await request.json(); } catch { return json({ error: "Couldn't read the form." }, 400); }
  if (body.website) return json({ ok: true }); // honeypot: bots fill hidden fields
  const message = clip(body.message, 4000);
  if (message.length < 5) return json({ error: "Please write a little more in your note." }, 400);
  const email = clip(body.email, 200);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "That email address doesn't look right." }, 400);

  // Light rate limit: 8 notes per hour per address
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const rlKey = `rl:${ip}`;
  const used = parseInt(await env.FEEDBACK.get(rlKey) || "0", 10);
  if (used >= 8) return json({ error: "You've sent several notes in the last hour." }, 429);
  await env.FEEDBACK.put(rlKey, String(used + 1), { expirationTtl: 3600 });

  const now = new Date();
  const kind = body.kind === "error" ? "error" : "suggestion";
  const record = {
    kind, message, context: clip(body.context, 200), source: clip(body.source, 500),
    name: clip(body.name, 120), email, page: clip(body.page, 300),
    receivedAt: now.toISOString(), country: request.cf?.country || ""
  };
  const key = `${kind}:${now.toISOString()}:${crypto.randomUUID().slice(0, 8)}`;
  await env.FEEDBACK.put(key, JSON.stringify(record, null, 2), { metadata: { kind, context: record.context.slice(0, 80) } });
  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/feedback") {
      if (request.method !== "POST") return json({ error: "Use POST." }, 405);
      return feedback(request, env);
    }
    if (request.method === "GET" || request.method === "HEAD") {
      if (url.pathname === "/" || url.pathname === "/index.html" || /^\/(story|country|site)\/[\w-]+\/?$/.test(url.pathname) || /^\/world\/?$/.test(url.pathname)) {
        return servePage(request, env, url);
      }
    }
    return env.ASSETS.fetch(request);
  }
};
