// Beehive Diplomacy admin backend: content overrides, photo uploads,
// first-party analytics, and sign-in through alexanderbhill.com/admin. Runs in Cloudflare Workers
// (and Node >= 18 for tests); uses only fetch/crypto globals.
//
// Storage: the existing FEEDBACK KV binding, key prefixes:
//   adm:content        JSON content overrides (see defaultContent)
//   adm:photo:<id>     uploaded image bytes, metadata {contentType}
//   adm:session:<hash> a signed-in editor, expires by itself
//   an:day:<YYYY-MM-DD> daily analytics aggregate (UTC)

// Signing in happens on alexanderbhill.com/admin, which opens /admin?ticket=… with a one-time pass. The pass is
// checked with that site and traded for a session kept in KV.
const HUB = 'https://alexanderbhill.com';
const SESSION_MAX_AGE = 604800; // 7 days, seconds
const CONTENT_MAX_BYTES = 900_000;
const BODY_HTML_MAX = 50_000;
const PHOTO_MAX_BYTES = 2.5 * 1024 * 1024;
const PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ANALYTICS_MAP_CAP = 500;

// Site-wide theme set from the admin: 'auto' (visitor OS, the default),
// 'light' (Day), or 'dark' (Night). Stored in adm:content.theme; the
// worker injects data-theme into public HTML (see atlas.mjs/siteTheme).
export const SITE_THEMES = new Set(['auto', 'light', 'dark']);
const defaultContent = () => ({ theme: 'auto', featured: null, stories: {}, eats: {}, addedStories: [], addedEats: [], sites: [], countries: [] });
const emptyDay = () => ({
  views: 0, visitors: {}, pages: {}, countries: {}, regions: {},
  cities: {}, referrers: {}, devices: {},
});

const json = (obj, status = 200, headers = {}) => new Response(JSON.stringify(obj), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'x-robots-tag': 'noindex', ...headers },
});
const err = (status, message) => json({ error: message }, status);
const isPlainObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);

// ---------- crypto helpers ----------

const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

async function sha256Hex(text) {
  return hex(await crypto.subtle.digest('SHA-256', enc.encode(text)));
}

// Constant-time-ish string comparison (lengths are not secret here).
function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// ---------- session ----------

async function makeSession(env) {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  await env.FEEDBACK.put(`adm:session:${await sha256Hex(token)}`, '1', { expirationTtl: SESSION_MAX_AGE });
  return token;
}

// CSRF token is derived from the session token, handed to the admin UI by
// /api/admin/me, and must come back in the x-csrf header.
const csrfFor = (token) => sha256Hex('csrf:' + token);

function cookieValue(request, name) {
  const header = request.headers.get('cookie') || '';
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq > 0 && part.slice(0, eq).trim() === name) return part.slice(eq + 1).trim();
  }
  return null;
}

// Returns {token, csrf} for a valid bd_admin cookie, else null.
async function session(request, env) {
  const token = cookieValue(request, 'bd_admin');
  if (!token || !/^[0-9a-f]{64}$/.test(token) || !env.FEEDBACK) return null;
  if (!(await env.FEEDBACK.get(`adm:session:${await sha256Hex(token)}`))) return null;
  return { token, csrf: await csrfFor(token) };
}

// Auth gate for writes: 401 unauthenticated, 403 bad/missing CSRF.
async function requireAuth(request, env, { csrf = false } = {}) {
  const s = await session(request, env);
  if (!s) return { response: err(401, 'Not signed in.') };
  if (csrf && !safeEqual(request.headers.get('x-csrf') || '', s.csrf)) {
    return { response: err(403, 'Bad CSRF token.') };
  }
  return { session: s };
}

const clientIp = (request) =>
  request.headers.get('cf-connecting-ip') ||
  (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
  'unknown';

// ---------- HTML sanitizer ----------
// Allowlist: b, strong, i, em, a[href], br, p, figure, figcaption, and
// img[src] where src is restricted to our own photo routes (admin uploads
// /api/photo/<id> or built-in /features|portraits|eats-photos assets), so
// articles can carry in-body photos with captions. Everything else is
// stripped, including event attributes; script/style/etc. lose contents.

const ALLOWED_TAGS = new Set(['b', 'strong', 'i', 'em', 'a', 'br', 'p', 'figure', 'figcaption', 'img']);
const IMG_SRC_RE = /^\/(api\/photo\/[A-Za-z0-9-]{1,64}|(features|portraits|eats-photos|art)\/[A-Za-z0-9._-]{1,120})$/;
const DROP_CONTENT_TAGS = new Set([
  'script', 'style', 'iframe', 'object', 'embed', 'textarea', 'title',
  'noscript', 'svg', 'math', 'form', 'button', 'select', 'option',
  'template', 'head', 'link', 'meta', 'base', 'frame', 'frameset',
]);

function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-f]+);?/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);?/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&(amp|lt|gt|quot|apos|nbsp);/gi, (_, n) => (
      { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }[n.toLowerCase()]
    ));
}

const escapeText = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const escapeAttr = (s) => escapeText(s).replaceAll('"', '&quot;');

// href may be https:, http:, mailto:, or relative. Anything else -> null.
function cleanHref(raw) {
  if (typeof raw !== 'string') return null;
  // Decode entities and strip whitespace/control chars so obfuscated
  // schemes (e.g. "java&#9;script:") cannot slip through.
  const href = decodeEntities(raw).replace(/[\u0000-\u0020\u007f]/g, '');
  if (!href || href.startsWith('//')) return null;
  const scheme = href.match(/^([a-z][a-z0-9+.-]*):/i);
  if (scheme && !['https', 'http', 'mailto'].includes(scheme[1].toLowerCase())) return null;
  return href;
}

export function sanitizeHtml(input) {
  if (typeof input !== 'string') return '';
  const src = input.replace(/<!--[\s\S]*?-->/g, '');
  let out = '';
  const stack = [];
  let dropDepth = 0; // inside a DROP_CONTENT_TAGS element
  const tagRe = /<\/?([a-zA-Z][a-zA-Z0-9-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
  let last = 0;
  let m;
  const emitText = (text) => { if (!dropDepth && text) out += escapeText(decodeEntities(text)); };
  while ((m = tagRe.exec(src)) !== null) {
    emitText(src.slice(last, m.index));
    last = tagRe.lastIndex;
    const [whole, rawName, attrs] = m;
    const name = rawName.toLowerCase();
    const closing = whole.startsWith('</');
    const selfClosing = /\/\s*$/.test(attrs);
    if (DROP_CONTENT_TAGS.has(name)) {
      if (closing) dropDepth = Math.max(0, dropDepth - 1);
      else if (!selfClosing) dropDepth++;
      continue;
    }
    if (dropDepth || !ALLOWED_TAGS.has(name)) continue; // strip tag, keep text
    if (name === 'br') {
      if (!closing) out += '<br>';
      continue;
    }
    if (name === 'img') {
      if (!closing) {
        const srcMatch = attrs.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
        const src = srcMatch ? decodeEntities(srcMatch[1] ?? srcMatch[2] ?? srcMatch[3]).trim() : '';
        if (IMG_SRC_RE.test(src)) {
          const altMatch = attrs.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
          const alt = altMatch ? decodeEntities(altMatch[1] ?? altMatch[2] ?? '').slice(0, 300) : '';
          out += `<img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}" loading="lazy">`;
        }
      }
      continue;
    }
    if (closing) {
      const i = stack.lastIndexOf(name);
      if (i === -1) continue;
      while (stack.length > i) out += `</${stack.pop()}>`;
      continue;
    }
    if (name === 'a') {
      const hrefMatch = attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const href = hrefMatch ? cleanHref(hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3]) : null;
      out += href ? `<a href="${escapeAttr(href)}" rel="noopener">` : '<a>';
    } else {
      out += `<${name}>`;
    }
    if (selfClosing) out += `</${name}>`;
    else stack.push(name);
  }
  emitText(src.slice(last));
  while (stack.length) out += `</${stack.pop()}>`;
  return out;
}

// ---------- content validation ----------

class BadContent extends Error {}

function checkString(value, field, max) {
  if (typeof value !== 'string') throw new BadContent(`${field} must be a string.`);
  if (value.length > max) throw new BadContent(`${field} is too long (max ${max}).`);
  return value;
}

// photoUrl: empty, http(s) URL, or site-relative path (e.g. /api/photo/<id>).
function checkPhotoUrl(value, field) {
  checkString(value, field, 2000);
  if (value === '') return value;
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  throw new BadContent(`${field} must be an http(s) URL or a site-relative path.`);
}

// One-word topics (ids match BD.pillars in public/data/core.js).
const TOPICS = new Set(['gov', 'defense', 'trade', 'faith', 'edu', 'culture', 'civic', 'people']);
const CONTINENTS = new Set(['Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania']);
const EAT_KINDS = new Set(['Restaurant', 'Market', 'Restaurant & market', 'Bakery', 'Deli', 'Coffee']);
const ID_RE = /^[a-z0-9][a-z0-9-]{0,79}$/;
// Plain-text label: no angle brackets/control chars, collapsed whitespace.
function checkLabel(value, field, max) {
  checkString(value, field, max);
  const clean = value.replace(/<[^>]*>/g, ' ').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim();
  if (clean.length > max) throw new BadContent(`${field} is too long (max ${max}).`);
  return clean;
}
function checkChoice(allowed) {
  return (v, f) => {
    if (typeof v !== 'string' || !allowed.has(v)) throw new BadContent(`${f} is not a valid choice.`);
    return v;
  };
}
function checkIdList(value, field) {
  if (!Array.isArray(value) || value.length > 50 ||
      value.some((c) => typeof c !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9-]{0,79}$/.test(c))) {
    throw new BadContent(`${field} must be an array of country ids.`);
  }
  return [...new Set(value)];
}

const FIELD_RULES = {
  pillar: checkChoice(TOPICS),
  site: (v, f) => {
    if (typeof v !== 'string' || !ID_RE.test(v)) throw new BadContent(`${f} must be a place id.`);
    return v;
  },
  countries: checkIdList,
  country: (v, f) => checkLabel(v, f, 100),
  countryGroup: (v, f) => checkLabel(v, f, 100),
  continent: checkChoice(CONTINENTS),
  kind: checkChoice(EAT_KINDS),
  county: (v, f) => checkLabel(v, f, 100),
  city: (v, f) => checkLabel(v, f, 100),
  address: (v, f) => checkLabel(v, f, 300),
  title: (v, f) => checkString(v, f, 500),
  name: (v, f) => checkString(v, f, 500),
  dek: (v, f) => checkString(v, f, 2000),
  bodyHtml: (v, f) => sanitizeHtml(checkString(v, f, BODY_HTML_MAX)),
  noteHtml: (v, f) => sanitizeHtml(checkString(v, f, 20_000)),
  photoCaptionHtml: (v, f) => sanitizeHtml(checkString(v, f, 5_000)),
  photoUrl: checkPhotoUrl,
  hidden: (v, f) => {
    if (typeof v !== 'boolean') throw new BadContent(`${f} must be a boolean.`);
    return v;
  },
};

// Keep only allowed fields, validating + sanitizing each present one.
function cleanFields(obj, allowed, where) {
  if (!isPlainObject(obj)) throw new BadContent(`${where} must be an object.`);
  const out = {};
  for (const field of allowed) {
    if (obj[field] !== undefined) out[field] = FIELD_RULES[field](obj[field], `${where}.${field}`);
  }
  return out;
}

const STORY_OVERRIDE_FIELDS = ['title', 'dek', 'bodyHtml', 'photoUrl', 'photoCaptionHtml', 'hidden', 'pillar', 'site', 'countries'];
const EAT_OVERRIDE_FIELDS = ['name', 'noteHtml', 'photoUrl', 'photoCaptionHtml', 'hidden', 'country', 'countryGroup', 'continent', 'kind', 'county', 'city', 'address'];

function cleanOverrides(obj, allowed, where) {
  if (obj === undefined) return {};
  if (!isPlainObject(obj)) throw new BadContent(`${where} must be an object.`);
  const entries = Object.entries(obj);
  if (entries.length > 1000) throw new BadContent(`${where} has too many entries.`);
  const out = {};
  for (const [id, value] of entries) {
    if (!id || id.length > 200) throw new BadContent(`${where} has an invalid id.`);
    out[id] = cleanFields(value, allowed, `${where}.${id}`);
  }
  return out;
}

function cleanAdded(list, spec, where) {
  if (list === undefined) return [];
  if (!Array.isArray(list)) throw new BadContent(`${where} must be an array.`);
  if (list.length > 500) throw new BadContent(`${where} has too many entries.`);
  return list.map((item, i) => {
    const at = `${where}[${i}]`;
    if (!isPlainObject(item)) throw new BadContent(`${at} must be an object.`);
    const out = {};
    for (const [field, kind] of Object.entries(spec)) {
      const value = item[field];
      if (kind === 'id') {
        if (typeof value !== 'string' || !value || value.length > 200) {
          throw new BadContent(`${at}.id must be a non-empty string.`);
        }
        out[field] = value;
      } else if (kind === 'countries') {
        out[field] = value === undefined ? [] : checkIdList(value, `${at}.countries`);
      } else if (kind === 'field') {
        out[field] = FIELD_RULES[field](value, `${at}.${field}`);
      } else if (FIELD_RULES[field]) {
        out[field] = value === undefined || value === '' ? '' : FIELD_RULES[field](value, `${at}.${field}`);
      } else {
        out[field] = value === undefined ? '' : checkString(value, `${at}.${field}`, 500);
      }
    }
    return out;
  });
}

const ADDED_STORY_SPEC = {
  id: 'id', pillar: 'field', site: 'field', countries: 'countries', title: 'text',
  dek: 'text', bodyHtml: 'text', photoUrl: 'text', photoCaptionHtml: 'text',
};
const ADDED_EAT_SPEC = {
  id: 'id', name: 'text', country: 'text', countryGroup: 'text', continent: 'text',
  kind: 'text', address: 'text', city: 'text', county: 'text',
  noteHtml: 'text', photoUrl: 'text', photoCaptionHtml: 'text',
};

function checkCoord(value, field, min, max) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
    throw new BadContent(`${field} must be a number between ${min} and ${max}.`);
  }
  return Math.round(value * 1e6) / 1e6;
}

// Admin-created Utah places: {id, name, label, place, county, lon, lat}.
function cleanCustomSites(list) {
  if (list === undefined) return [];
  if (!Array.isArray(list) || list.length > 200) throw new BadContent('sites must be an array.');
  const seen = new Set();
  return list.map((item, i) => {
    const at = `sites[${i}]`;
    if (!isPlainObject(item) || typeof item.id !== 'string' || !ID_RE.test(item.id)) {
      throw new BadContent(`${at}.id must be a place id.`);
    }
    if (seen.has(item.id)) throw new BadContent(`${at}.id is duplicated.`);
    seen.add(item.id);
    const name = checkLabel(item.name, `${at}.name`, 200);
    if (!name) throw new BadContent(`${at}.name is required.`);
    return {
      id: item.id, name,
      label: item.label === undefined ? '' : checkLabel(item.label, `${at}.label`, 100),
      place: item.place === undefined ? '' : checkLabel(item.place, `${at}.place`, 200),
      county: item.county === undefined ? '' : checkLabel(item.county, `${at}.county`, 100),
      lon: checkCoord(item.lon, `${at}.lon`, -180, 180),
      lat: checkCoord(item.lat, `${at}.lat`, -90, 90),
    };
  });
}

// Admin-created country records: {id, name, flag, point:[lon,lat]|null}.
// point places a dot on the world map for places with no polygon (like
// Hawai'i/Tibet in the built-in data); null = listed, no dot.
function cleanCustomCountries(list) {
  if (list === undefined) return [];
  if (!Array.isArray(list) || list.length > 200) throw new BadContent('countries must be an array.');
  const seen = new Set();
  return list.map((item, i) => {
    const at = `countries[${i}]`;
    if (!isPlainObject(item) || typeof item.id !== 'string' || !ID_RE.test(item.id)) {
      throw new BadContent(`${at}.id must be a country id.`);
    }
    if (seen.has(item.id)) throw new BadContent(`${at}.id is duplicated.`);
    seen.add(item.id);
    const name = checkLabel(item.name, `${at}.name`, 100);
    if (!name) throw new BadContent(`${at}.name is required.`);
    let point = null;
    if (item.point !== undefined && item.point !== null) {
      if (!Array.isArray(item.point) || item.point.length !== 2) {
        throw new BadContent(`${at}.point must be [lon, lat] or null.`);
      }
      point = [checkCoord(item.point[0], `${at}.point[0]`, -180, 180),
               checkCoord(item.point[1], `${at}.point[1]`, -90, 90)];
    }
    return {
      id: item.id, name,
      flag: item.flag === undefined ? '' : checkLabel(item.flag, `${at}.flag`, 16),
      point,
    };
  });
}

function cleanContent(input) {
  if (!isPlainObject(input)) throw new BadContent('Content must be an object.');
  const theme = input.theme === undefined ? 'auto' : input.theme;
  if (!SITE_THEMES.has(theme)) throw new BadContent('theme must be "auto", "light", or "dark".');
  let featured = null;
  if (input.featured !== undefined && input.featured !== null) {
    if (!Array.isArray(input.featured) || input.featured.length > 100 ||
        input.featured.some((id) => typeof id !== 'string' || !id || id.length > 200)) {
      throw new BadContent('featured must be null or an array of story ids.');
    }
    featured = [...input.featured];
  }
  return {
    theme,
    featured,
    stories: cleanOverrides(input.stories, STORY_OVERRIDE_FIELDS, 'stories'),
    eats: cleanOverrides(input.eats, EAT_OVERRIDE_FIELDS, 'eats'),
    addedStories: cleanAdded(input.addedStories, ADDED_STORY_SPEC, 'addedStories'),
    addedEats: cleanAdded(input.addedEats, ADDED_EAT_SPEC, 'addedEats'),
    sites: cleanCustomSites(input.sites),
    countries: cleanCustomCountries(input.countries),
  };
}

// ---------- route handlers ----------

async function serveAdminPage(request, env, url) {
  if (!env.ASSETS) return err(503, 'Admin page unavailable.');
  const ticket = url.searchParams.get('ticket');
  if (ticket && request.method === 'GET') {
    const res = await fetch(`${env.HUB_URL || HUB}/api/ticket`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ticket, site: 'beehive' }),
    });
    if (res.ok && (await res.json()).ok === true) {
      return new Response(null, { status: 302, headers: {
        location: '/admin', 'cache-control': 'no-store',
        'set-cookie': `bd_admin=${await makeSession(env)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${SESSION_MAX_AGE}`,
      } });
    }
  }
  if (!(await session(request, env))) return new Response(null, { status: 302, headers: { location: `${HUB}/admin#beehive`, 'cache-control': 'no-store' } });
  const source = await env.ASSETS.fetch(new Request(new URL('/admin.html', url).href));
  if (!source.ok) return err(503, 'Admin page unavailable.');
  const headers = new Headers(source.headers);
  headers.set('content-type', 'text/html; charset=utf-8');
  headers.set('x-robots-tag', 'noindex, nofollow');
  headers.set('cache-control', 'no-store');
  headers.set('content-security-policy', `frame-ancestors ${HUB}`);
  return new Response(request.method === 'HEAD' ? null : source.body, { status: 200, headers });
}

async function readContent(env) {
  let content = defaultContent();
  if (env.FEEDBACK) {
    try {
      const raw = await env.FEEDBACK.get('adm:content');
      if (raw) content = { ...defaultContent(), ...JSON.parse(raw) };
    } catch { /* fall back to default */ }
  }
  if (!SITE_THEMES.has(content.theme)) content.theme = 'auto';
  return content;
}

// Current admin-set site theme ('auto' | 'light' | 'dark'). atlas.mjs calls
// this on every public HTML serve and injects data-theme before first paint,
// so there is no flash of the wrong theme and no client fetch involved.
export async function siteTheme(env) {
  return (await readContent(env)).theme;
}

async function getContent(env) {
  return json(await readContent(env), 200, { 'cache-control': 'public, max-age=60' });
}

async function putContent(request, env) {
  const auth = await requireAuth(request, env, { csrf: true });
  if (auth.response) return auth.response;
  if (!env.FEEDBACK) return err(503, 'Content storage is not set up.');
  const text = await request.text();
  if (enc.encode(text).length > CONTENT_MAX_BYTES) return err(413, 'Content is too large.');
  let parsed;
  try { parsed = JSON.parse(text); } catch { return err(400, 'Body must be JSON.'); }
  let content;
  try { content = cleanContent(parsed); } catch (e) {
    if (e instanceof BadContent) return err(400, e.message);
    throw e;
  }
  const stored = JSON.stringify(content);
  if (enc.encode(stored).length > CONTENT_MAX_BYTES) return err(413, 'Content is too large.');
  await env.FEEDBACK.put('adm:content', stored);
  return json({ ok: true });
}

async function me(request, env) {
  const s = await session(request, env);
  if (!s) return json({ ok: false, error: 'Not signed in.' }, 401, { 'cache-control': 'no-store' });
  return json({ ok: true, csrf: s.csrf }, 200, { 'cache-control': 'no-store' });
}

async function uploadPhoto(request, env) {
  const auth = await requireAuth(request, env, { csrf: true });
  if (auth.response) return auth.response;
  if (!env.FEEDBACK) return err(503, 'Photo storage is not set up.');
  const contentType = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!PHOTO_TYPES.has(contentType)) return err(415, 'Photo must be JPEG, PNG, or WebP.');
  const declared = Number(request.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > PHOTO_MAX_BYTES) return err(413, 'Photo is too large (max 2.5MB).');
  const bytes = await request.arrayBuffer();
  if (bytes.byteLength === 0) return err(400, 'Photo body is empty.');
  if (bytes.byteLength > PHOTO_MAX_BYTES) return err(413, 'Photo is too large (max 2.5MB).');
  const id = crypto.randomUUID();
  await env.FEEDBACK.put(`adm:photo:${id}`, bytes, { metadata: { contentType } });
  return json({ url: `/api/photo/${id}` });
}

async function servePhoto(request, env, id) {
  if (!/^[A-Za-z0-9-]{1,64}$/.test(id) || !env.FEEDBACK) return err(404, 'Photo not found.');
  let value = null;
  let metadata = null;
  if (typeof env.FEEDBACK.getWithMetadata === 'function') {
    ({ value, metadata } = await env.FEEDBACK.getWithMetadata(`adm:photo:${id}`, { type: 'arrayBuffer' }));
  } else {
    value = await env.FEEDBACK.get(`adm:photo:${id}`, { type: 'arrayBuffer' });
  }
  if (!value) return err(404, 'Photo not found.');
  return new Response(request.method === 'HEAD' ? null : value, {
    status: 200,
    headers: {
      'content-type': metadata?.contentType || 'application/octet-stream',
      'cache-control': 'public, max-age=31536000, immutable',
      'x-content-type-options': 'nosniff',
    },
  });
}

// ---------- analytics ----------

const utcDate = (d = new Date()) => d.toISOString().slice(0, 10);

function deviceClass(ua) {
  if (/ipad|tablet|playbook|silk/i.test(ua) || (/android/i.test(ua) && !/mobile/i.test(ua))) return 'tablet';
  if (/mobi|iphone|ipod|android|windows phone|blackberry/i.test(ua)) return 'mobile';
  return 'desktop';
}

function bump(map, key) {
  if (!key) return;
  if (Object.hasOwn(map, key)) map[key]++;
  else if (Object.keys(map).length < ANALYTICS_MAP_CAP) map[key] = 1;
  // beyond the cap, new keys are ignored
}

function sanitizePath(raw) {
  if (typeof raw !== 'string') return null;
  let path = raw.trim();
  if (/^https?:\/\//i.test(path)) {
    try { path = new URL(path).pathname; } catch { return null; }
  } else {
    path = path.split(/[?#]/)[0];
  }
  path = path.replace(/[\u0000-\u0020\u007f]/g, '');
  if (!path.startsWith('/') || path.startsWith('//')) return null;
  return path.slice(0, 120);
}

function referrerHost(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  try {
    const host = new URL(raw.trim()).hostname.toLowerCase();
    return host ? host.slice(0, 120) : null;
  } catch { return null; }
}

async function track(request, env) {
  const done = () => new Response(null, { status: 204 });
  let body = {};
  try {
    const text = await request.text();
    if (text) body = JSON.parse(text);
  } catch { return done(); }
  if (!isPlainObject(body)) return done();
  const path = sanitizePath(body.path);
  if (!path) return done();
  if (path === '/admin' || path.startsWith('/admin/') ||
      path === '/api' || path.startsWith('/api/')) return done();
  if (!env.FEEDBACK) return done();

  const date = utcDate();
  const ip = clientIp(request);
  const ua = request.headers.get('user-agent') || '';
  // Daily-rotating visitor hash; raw IP/UA are never stored.
  const visitor = (await sha256Hex(date + ip + ua + 'beehive-visitor')).slice(0, 16);
  const cf = request.cf || {};

  const key = `an:day:${date}`;
  let day = emptyDay();
  try {
    const raw = await env.FEEDBACK.get(key);
    if (raw) day = { ...emptyDay(), ...JSON.parse(raw) };
  } catch { /* start fresh */ }
  day.views = (day.views || 0) + 1;
  if (!Object.hasOwn(day.visitors, visitor) &&
      Object.keys(day.visitors).length < ANALYTICS_MAP_CAP) {
    day.visitors[visitor] = 1;
  }
  bump(day.pages, path);
  bump(day.countries, typeof cf.country === 'string' ? cf.country.slice(0, 60) : null);
  bump(day.regions, typeof cf.region === 'string' ? cf.region.slice(0, 120) : null);
  bump(day.cities, typeof cf.city === 'string' ? cf.city.slice(0, 120) : null);
  bump(day.referrers, referrerHost(body.referrer));
  bump(day.devices, deviceClass(ua));
  await env.FEEDBACK.put(key, JSON.stringify(day));
  return done();
}

async function analytics(request, env, url) {
  const auth = await requireAuth(request, env);
  if (auth.response) return auth.response;
  let days = parseInt(url.searchParams.get('days') || '30', 10);
  if (!Number.isFinite(days)) days = 30;
  days = Math.min(365, Math.max(1, days));
  const out = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const date = utcDate(new Date(today.getTime() - i * 86_400_000));
    let day = emptyDay();
    if (env.FEEDBACK) {
      try {
        const raw = await env.FEEDBACK.get(`an:day:${date}`);
        if (raw) day = { ...emptyDay(), ...JSON.parse(raw) };
      } catch { /* zero day */ }
    }
    out.push({
      date,
      views: day.views || 0,
      visitors: Object.keys(day.visitors || {}).length,
      pages: day.pages || {},
      countries: day.countries || {},
      regions: day.regions || {},
      cities: day.cities || {},
      referrers: day.referrers || {},
      devices: day.devices || {},
    });
  }
  return json({ days: out }, 200, { 'cache-control': 'no-store' });
}

// ---------- router ----------
// Returns a Response for admin/content/track/photo routes, or null for
// anything else (notably /api/feedback, which atlas.mjs must not capture).

export async function handleAdmin(request, env, url) {
  const path = url.pathname;
  const method = request.method;

  if (path === '/admin' || path === '/admin/') {
    if (method !== 'GET' && method !== 'HEAD') return err(405, 'Use GET.');
    return serveAdminPage(request, env, url);
  }
  if (path === '/api/content') {
    if (method !== 'GET' && method !== 'HEAD') return err(405, 'Use GET.');
    return getContent(env);
  }
  if (path === '/api/track') {
    if (method !== 'POST') return err(405, 'Use POST.');
    return track(request, env);
  }
  if (path.startsWith('/api/photo/')) {
    if (method !== 'GET' && method !== 'HEAD') return err(405, 'Use GET.');
    return servePhoto(request, env, path.slice('/api/photo/'.length));
  }
  if (path === '/api/admin/me') {
    if (method !== 'GET') return err(405, 'Use GET.');
    return me(request, env);
  }
  if (path === '/api/admin/content') {
    if (method !== 'PUT') return err(405, 'Use PUT.');
    return putContent(request, env);
  }
  if (path === '/api/admin/photo') {
    if (method !== 'POST') return err(405, 'Use POST.');
    return uploadPhoto(request, env);
  }
  if (path === '/api/admin/analytics') {
    if (method !== 'GET') return err(405, 'Use GET.');
    return analytics(request, env, url);
  }
  if (path === '/api/admin' || path.startsWith('/api/admin/')) return err(404, 'Not found.');
  return null;
}
