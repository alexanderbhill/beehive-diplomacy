// Node test for atlas/admin.mjs (+ atlas.mjs wiring).
// Run: ADMIN_TEST_PASSWORD=<password> node atlas/test-admin.mjs
// The password is read from the environment only; it is never hardcoded.
// Without it, login-success tests are skipped (the rest still run).
import { handleAdmin } from './admin.mjs';
import { attachAtlas } from './atlas.mjs';

let failures = 0;
function check(name, cond, detail = '') {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond || !detail ? '' : ' — ' + detail}`);
  if (!cond) failures++;
}
function skip(name) {
  console.log(`SKIP ${name} — set ADMIN_TEST_PASSWORD to run login-success tests`);
}

// In-memory KV mimicking the Workers KV subset admin.mjs uses.
class FakeKV {
  constructor() { this.map = new Map(); }
  async get(key, opts) {
    const entry = this.map.get(key);
    if (!entry) return null;
    const type = typeof opts === 'string' ? opts : opts?.type;
    if (type === 'arrayBuffer') {
      return typeof entry.value === 'string'
        ? new TextEncoder().encode(entry.value).buffer
        : entry.value;
    }
    return typeof entry.value === 'string'
      ? entry.value
      : new TextDecoder().decode(entry.value);
  }
  async getWithMetadata(key, opts) {
    const entry = this.map.get(key);
    if (!entry) return { value: null, metadata: null };
    return { value: await this.get(key, opts), metadata: entry.metadata || null };
  }
  async put(key, value, opts = {}) {
    this.map.set(key, { value, metadata: opts.metadata || null });
  }
  async delete(key) { this.map.delete(key); }
  async list({ prefix = '', limit = 1000, cursor } = {}) {
    const names = [...this.map.keys()].filter((k) => k.startsWith(prefix)).sort();
    const start = cursor ? Number(cursor) : 0;
    const page = names.slice(start, start + limit);
    const complete = start + limit >= names.length;
    return {
      keys: page.map((name) => ({ name, metadata: this.map.get(name).metadata || null })),
      list_complete: complete,
      cursor: complete ? undefined : String(start + limit),
    };
  }
}

const kv = new FakeKV();
const env = {
  FEEDBACK: kv,
  ASSETS: {
    async fetch(request) {
      const { pathname } = new URL(request.url);
      if (pathname === '/admin.html') {
        return new Response('<!doctype html><title>Admin</title>', {
          headers: { 'content-type': 'text/html' },
        });
      }
      return new Response('not found', { status: 404 });
    },
  },
};

function req(path, { method = 'GET', headers = {}, body, cf } = {}) {
  const request = new Request('http://localhost' + path, { method, headers, body });
  if (cf) request.cf = cf;
  return request;
}
const call = (request) => handleAdmin(request, env, new URL(request.url));
const jsonReq = (path, method, obj, headers = {}) => req(path, {
  method,
  headers: { 'content-type': 'application/json', ...headers },
  body: JSON.stringify(obj),
});

const password = process.env.ADMIN_TEST_PASSWORD;

// --- public routes ---
{
  const res = await call(req('/admin'));
  check('GET /admin 200', res.status === 200, `status ${res.status}`);
  check('GET /admin noindex + no-cache',
    (res.headers.get('x-robots-tag') || '').includes('noindex') &&
    (res.headers.get('cache-control') || '').includes('no-cache'));
  check('GET /admin serves admin.html', (await res.text()).includes('<title>Admin</title>'));
  const resSlash = await call(req('/admin/'));
  check('GET /admin/ 200', resSlash.status === 200, `status ${resSlash.status}`);
}
{
  const res = await call(req('/api/content'));
  const body = await res.json();
  check('GET /api/content default shape',
    res.status === 200 && body.theme === 'auto' && body.featured === null &&
    JSON.stringify(body.stories) === '{}' && JSON.stringify(body.eats) === '{}' &&
    Array.isArray(body.addedStories) && body.addedStories.length === 0 &&
    Array.isArray(body.addedEats) && body.addedEats.length === 0 &&
    Array.isArray(body.sites) && body.sites.length === 0 &&
    Array.isArray(body.countries) && body.countries.length === 0);
  check('GET /api/content cache max-age=60',
    (res.headers.get('cache-control') || '').includes('max-age=60'));
}
{
  // KV missing entirely -> still the default.
  const res = await handleAdmin(req('/api/content'), {}, new URL('http://localhost/api/content'));
  check('GET /api/content without KV returns default', res.status === 200);
  check('handleAdmin returns null for /api/feedback',
    (await call(jsonReq('/api/feedback', 'POST', {}))) === null);
}

// --- unauthenticated gates ---
{
  const res = await call(req('/api/admin/me'));
  check('GET /api/admin/me unauthenticated 401', res.status === 401, `status ${res.status}`);
  const put = await call(jsonReq('/api/admin/content', 'PUT', { featured: null }));
  check('PUT /api/admin/content unauthenticated 401', put.status === 401, `status ${put.status}`);
  const analytics = await call(req('/api/admin/analytics?days=30'));
  check('GET /api/admin/analytics unauthenticated 401', analytics.status === 401);
}

// --- login: wrong password ---
{
  const res = await call(jsonReq('/api/admin/login', 'POST', { password: 'definitely-wrong' },
    { 'cf-connecting-ip': '203.0.113.1' }));
  check('login wrong password 401', res.status === 401, `status ${res.status}`);
}

let cookie = null;
let csrf = null;
if (!password) {
  skip('login right password, me, PUT content, photo, analytics, logout');
} else {
  // --- login: right password ---
  const res = await call(jsonReq('/api/admin/login', 'POST', { password },
    { 'cf-connecting-ip': '203.0.113.1' }));
  const body = await res.json();
  const setCookie = res.headers.get('set-cookie') || '';
  check('login right password 200 + ok + csrf',
    res.status === 200 && body.ok === true && typeof body.csrf === 'string' && body.csrf.length > 0,
    `status ${res.status}`);
  check('login cookie attrs (HttpOnly Secure SameSite=Lax Path=/ Max-Age=604800)',
    setCookie.startsWith('bd_admin=') && setCookie.includes('HttpOnly') &&
    setCookie.includes('Secure') && setCookie.includes('SameSite=Lax') &&
    setCookie.includes('Path=/') && setCookie.includes('Max-Age=604800'), setCookie);
  cookie = setCookie.split(';')[0];
  csrf = body.csrf;

  const me = await call(req('/api/admin/me', { headers: { cookie } }));
  const meBody = await me.json();
  check('GET /api/admin/me with cookie 200 + same csrf',
    me.status === 200 && meBody.ok === true && meBody.csrf === csrf);

  // --- content PUT: CSRF + sanitization ---
  const badCsrf = await call(jsonReq('/api/admin/content', 'PUT', { featured: [] },
    { cookie, 'x-csrf': 'bogus' }));
  check('PUT /api/admin/content bad CSRF 403', badCsrf.status === 403, `status ${badCsrf.status}`);

  const content = {
    theme: 'dark',
    featured: ['story-a'],
    stories: {
      'story-a': {
        title: 'New title',
        bodyHtml: '<p>Hi <script>alert(1)</script><b onclick="steal()">bold</b> ' +
          '<a href="javascript:alert(1)">bad link</a> ' +
          '<a href="https://example.com/x">good link</a> ' +
          '<img src=x onerror=alert(1)><em>italics</em></p>' +
          '<figure><img src="/api/photo/abc-123" alt="Airlift" onerror="steal()">' +
          '<figcaption>Caption <a href="https://example.com/src">source</a></figcaption></figure>' +
          '<img src="https://evil.example/x.jpg">',
        hidden: false,
      },
      'story-b': { hidden: true },
      'story-c': { pillar: 'defense', site: 'new-place', countries: ['410', 'bhutan'] },
    },
    eats: { 'eat-a': { name: 'Renamed', noteHtml: 'Tasty <i>indeed</i><style>p{}</style>',
      country: 'Bhutan', countryGroup: 'Bhutan', continent: 'Asia', kind: 'Market',
      county: 'Cache County', city: 'Logan', address: '1 <b>Main</b> St' } },
    addedStories: [{
      id: 'added-1', pillar: 'people', site: 'slc', countries: ['US'], title: 'Added',
      dek: 'Dek', bodyHtml: '<p>Body</p>', photoUrl: '', photoCaptionHtml: '',
    }],
    addedEats: [{
      id: 'added-eat-1', name: 'New Place', country: 'Peru', countryGroup: 'peru',
      continent: 'South America', kind: 'Restaurant', address: '1 Main St',
      city: 'Salt Lake City', county: 'Salt Lake', noteHtml: '<p>Note</p>',
      photoUrl: '', photoCaptionHtml: '',
    }],
    sites: [{ id: 'new-place', name: 'New Place', label: 'New Place', place: 'Logan',
      county: 'Cache County', lon: -111.83, lat: 41.74 }],
    countries: [{ id: 'bhutan', name: 'Bhutan', flag: '🇧🇹', point: [90.4, 27.5] },
      { id: 'nowhere-land', name: 'Nowhere Land', flag: '', point: null }],
  };
  const put = await call(jsonReq('/api/admin/content', 'PUT', content, { cookie, 'x-csrf': csrf }));
  check('PUT /api/admin/content 200 ok', put.status === 200 && (await put.json()).ok === true,
    `status ${put.status}`);

  const pub = await (await call(req('/api/content'))).json();
  const html = pub.stories['story-a'].bodyHtml;
  check('stored bodyHtml sanitized (no script/onclick/javascript:/external img)',
    !html.includes('<script') && !html.includes('alert') && !html.includes('onclick') &&
    !html.includes('javascript:') && !html.includes('evil.example') &&
    !html.includes('src=x'), html);
  check('in-article figure/img from own photo route kept',
    html.includes('<figure><img src="/api/photo/abc-123" alt="Airlift" loading="lazy">' +
      '<figcaption>Caption <a href="https://example.com/src" rel="noopener">source</a></figcaption></figure>'), html);
  check('stored bodyHtml keeps allowed markup + rel=noopener',
    html.includes('<b>bold</b>') && html.includes('<em>italics</em>') &&
    html.includes('<a href="https://example.com/x" rel="noopener">good link</a>'), html);
  check('site theme round-trips (dark)', pub.theme === 'dark');
  check('topic/place/countries overrides round-trip',
    pub.stories['story-c'].pillar === 'defense' && pub.stories['story-c'].site === 'new-place' &&
    JSON.stringify(pub.stories['story-c'].countries) === '["410","bhutan"]');
  check('custom site/country round-trip',
    pub.sites[0].id === 'new-place' && pub.sites[0].lat === 41.74 &&
    pub.countries[0].name === 'Bhutan' && pub.countries[0].point[0] === 90.4 &&
    pub.countries[1].point === null);
  check('eat field overrides round-trip + label sanitized',
    pub.eats['eat-a'].country === 'Bhutan' && pub.eats['eat-a'].continent === 'Asia' &&
    pub.eats['eat-a'].kind === 'Market' && pub.eats['eat-a'].county === 'Cache County' &&
    pub.eats['eat-a'].address === '1 Main St', JSON.stringify(pub.eats['eat-a']));

  // Invalid topic/place/countries/continent/coords are rejected, not stored.
  for (const [label, bad] of [
    ['bad theme', { theme: 'midnight' }],
    ['bad topic', { stories: { x: { pillar: 'National Security' } } }],
    ['bad place id', { stories: { x: { site: 'Not A Slug!' } } }],
    ['bad countries', { stories: { x: { countries: '410' } } }],
    ['bad continent', { eats: { x: { continent: 'Atlantis' } } }],
    ['bad kind', { eats: { x: { kind: 'Food truck' } } }],
    ['bad site coords', { sites: [{ id: 'x', name: 'X', lon: -999, lat: 0 }] }],
    ['bad country point', { countries: [{ id: 'x', name: 'X', point: [0, 999] }] }],
    ['duplicate site id', { sites: [{ id: 'x', name: 'X', lon: 0, lat: 0 }, { id: 'x', name: 'Y', lon: 0, lat: 0 }] }],
  ]) {
    const res = await call(jsonReq('/api/admin/content', 'PUT',
      { featured: null, stories: {}, eats: {}, addedStories: [], addedEats: [], sites: [], countries: [], ...bad },
      { cookie, 'x-csrf': csrf }));
    check('PUT rejects ' + label + ' 400', res.status === 400, `status ${res.status}`);
  }
  const stillThere = await (await call(req('/api/content'))).json();
  check('rejected PUTs did not clobber stored content',
    stillThere.theme === 'dark' && stillThere.stories['story-c'].pillar === 'defense' && stillThere.sites.length === 1);
  check('content round-trips (featured/hidden/added)',
    pub.featured[0] === 'story-a' && pub.stories['story-b'].hidden === true &&
    pub.addedStories[0].id === 'added-1' && pub.addedEats[0].name === 'New Place' &&
    pub.eats['eat-a'].noteHtml === 'Tasty <i>indeed</i>');

  // --- photo upload + serve ---
  const photoBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]);
  const up = await call(req('/api/admin/photo', {
    method: 'POST',
    headers: { cookie, 'x-csrf': csrf, 'content-type': 'image/jpeg' },
    body: photoBytes,
  }));
  const upBody = await up.json();
  check('POST /api/admin/photo returns /api/photo/<uuid>',
    up.status === 200 && /^\/api\/photo\/[0-9a-f-]{36}$/.test(upBody.url || ''),
    `status ${up.status} url ${upBody.url}`);
  const served = await call(req(upBody.url));
  const servedBytes = new Uint8Array(await served.arrayBuffer());
  check('GET photo serves same bytes + type + immutable cache',
    served.status === 200 &&
    servedBytes.length === photoBytes.length &&
    servedBytes.every((b, i) => b === photoBytes[i]) &&
    served.headers.get('content-type') === 'image/jpeg' &&
    (served.headers.get('cache-control') || '').includes('immutable'));
  const badType = await call(req('/api/admin/photo', {
    method: 'POST',
    headers: { cookie, 'x-csrf': csrf, 'content-type': 'text/html' },
    body: '<html></html>',
  }));
  check('POST /api/admin/photo rejects non-image 415', badType.status === 415);
}

// --- analytics tracking (works without login) ---
{
  const cf = { country: 'US', region: 'Utah', city: 'Salt Lake City' };
  const t1 = await call(req('/api/track', {
    method: 'POST',
    headers: {
      'content-type': 'text/plain', 'cf-connecting-ip': '203.0.113.10',
      'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Mobile/15E148',
    },
    body: JSON.stringify({ path: '/story/story-a?utm=x', referrer: 'https://www.google.com/search?q=x' }),
    cf,
  }));
  const t2 = await call(req('/api/track', {
    method: 'POST',
    headers: {
      'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.11',
      'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    },
    body: JSON.stringify({ path: '/story/story-a', referrer: '' }),
    cf,
  }));
  const excluded = await call(req('/api/track', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.12' },
    body: JSON.stringify({ path: '/admin', referrer: '' }),
    cf,
  }));
  check('POST /api/track returns 204', t1.status === 204 && t2.status === 204 && excluded.status === 204);

  const todayKey = 'an:day:' + new Date().toISOString().slice(0, 10);
  const day = JSON.parse(await kv.get(todayKey));
  check('analytics aggregate views=2 visitors=2 (admin excluded)',
    day.views === 2 && Object.keys(day.visitors).length === 2, JSON.stringify(day));
  check('analytics country/page/referrer/device recorded, query stripped',
    day.countries.US === 2 && day.pages['/story/story-a'] === 2 &&
    day.referrers['www.google.com'] === 1 &&
    day.devices.mobile === 1 && day.devices.desktop === 1 &&
    day.regions.Utah === 2 && day.cities['Salt Lake City'] === 2,
    JSON.stringify(day));
  check('analytics stores no raw IP/UA',
    !JSON.stringify(day).includes('203.0.113') && !JSON.stringify(day).includes('Mozilla'));
}

if (!password) {
  skip('analytics endpoint + logout + rate limit');
} else {
  const res = await call(req('/api/admin/analytics?days=30', { headers: { cookie } }));
  const body = await res.json();
  const today = body.days[body.days.length - 1];
  check('GET /api/admin/analytics 30 days, today views=2 visitors=2 country US',
    res.status === 200 && body.days.length === 30 &&
    today.views === 2 && today.visitors === 2 && today.countries.US === 2,
    JSON.stringify(today));

  // --- feedback inbox: seeded as src/worker.js writes it ---
  const seed = (key, record) => kv.put(key, JSON.stringify(record, null, 2),
    { metadata: { kind: record.kind, context: record.context.slice(0, 80) } });
  await seed('error:2026-12-20T10:00:00.000Z:abcd1234', {
    kind: 'error', message: 'The Bolshoi date is wrong.', context: 'Story: The Night at the Bolshoi',
    source: '', name: 'Reader One', email: 'one@example.com', page: '/story/choir',
    receivedAt: '2026-12-20T10:00:00.000Z', country: 'US',
  });
  await seed('suggestion:2026-12-21T09:30:00.000Z:efgh5678', {
    kind: 'suggestion', message: 'Utah and Bhutan both have archery diplomacy!',
    context: '', source: 'https://example.com/archery', name: '', email: '',
    page: '/', receivedAt: '2026-12-21T09:30:00.000Z', country: 'BT',
  });
  await seed('suggestion:2026-12-19T08:00:00.000Z:ijkl9012', {
    kind: 'suggestion', message: 'Old idea, already handled.', context: '', source: '',
    name: '', email: '', page: '/', receivedAt: '2026-12-19T08:00:00.000Z', country: 'US',
    read: true, archived: true,
  });
  await kv.put('rl:203.0.113.1', '3'); // rate-limit key must not appear

  const inboxUnauth = await call(req('/api/admin/feedback'));
  check('GET /api/admin/feedback unauthenticated 401', inboxUnauth.status === 401);
  const inbox = await (await call(req('/api/admin/feedback', { headers: { cookie } }))).json();
  check('inbox lists 3 submissions newest-first, unread=2',
    inbox.total === 3 && inbox.unread === 2 &&
    inbox.items[0].kind === 'suggestion' && inbox.items[1].kind === 'error' &&
    inbox.items[2].archived === true, JSON.stringify(inbox.items?.map((i) => i.id)));
  check('inbox carries message/context/contact/page',
    inbox.items[1].message.includes('Bolshoi') &&
    inbox.items[1].context.includes('Night at the Bolshoi') &&
    inbox.items[1].email === 'one@example.com' && inbox.items[1].page === '/story/choir');

  const errId = inbox.items[1].id;
  const badCsrfFb = await call(jsonReq('/api/admin/feedback/read', 'POST',
    { id: errId, value: true }, { cookie, 'x-csrf': 'bogus' }));
  check('feedback read bad CSRF 403', badCsrfFb.status === 403);
  const badId = await call(jsonReq('/api/admin/feedback/delete', 'POST',
    { id: 'adm:content' }, { cookie, 'x-csrf': csrf }));
  check('feedback delete rejects non-feedback key 400', badId.status === 400);
  const markRead = await call(jsonReq('/api/admin/feedback/read', 'POST',
    { id: errId, value: true }, { cookie, 'x-csrf': csrf }));
  const afterRead = await (await call(req('/api/admin/feedback', { headers: { cookie } }))).json();
  check('mark read persists, unread drops to 1',
    markRead.status === 200 && afterRead.unread === 1 &&
    afterRead.items.find((i) => i.id === errId).read === true);
  const archive = await call(jsonReq('/api/admin/feedback/archive', 'POST',
    { id: errId, value: true }, { cookie, 'x-csrf': csrf }));
  const afterArchive = await (await call(req('/api/admin/feedback', { headers: { cookie } }))).json();
  check('archive persists', archive.status === 200 &&
    afterArchive.items.find((i) => i.id === errId).archived === true);
  const del = await call(jsonReq('/api/admin/feedback/delete', 'POST',
    { id: errId }, { cookie, 'x-csrf': csrf }));
  const afterDelete = await (await call(req('/api/admin/feedback', { headers: { cookie } }))).json();
  check('delete removes submission', del.status === 200 && afterDelete.total === 2 &&
    !afterDelete.items.some((i) => i.id === errId));

  // --- logout clears the cookie; me without it is 401 ---
  const out = await call(req('/api/admin/logout', {
    method: 'POST', headers: { cookie, 'x-csrf': csrf },
  }));
  const clearCookie = out.headers.get('set-cookie') || '';
  check('POST /api/admin/logout clears cookie',
    out.status === 200 && clearCookie.startsWith('bd_admin=;') && clearCookie.includes('Max-Age=0'),
    clearCookie);
  const meAfter = await call(req('/api/admin/me')); // browser now sends no cookie
  check('GET /api/admin/me after logout 401', meAfter.status === 401);

  // --- rate limit: 10 failures/hour/IP, then 429 ---
  let last = null;
  for (let i = 0; i < 11; i++) {
    last = await call(jsonReq('/api/admin/login', 'POST', { password: 'wrong-' + i },
      { 'cf-connecting-ip': '198.51.100.99' }));
  }
  check('login rate limit 429 after 10 failures', last.status === 429, `status ${last.status}`);
}

// --- atlas.mjs wiring: admin captured, feedback untouched ---
{
  let feedbackHit = false;
  const worker = attachAtlas({
    async fetch() { feedbackHit = true; return new Response('feedback', { status: 200 }); },
  });
  const contentRes = await worker.fetch(req('/api/content'), env, {});
  check('atlas wiring serves /api/content before catalog', contentRes.status === 200);
  const feedbackRes = await worker.fetch(jsonReq('/api/feedback', 'POST', {}), env, {});
  check('atlas wiring leaves /api/feedback to existing worker',
    feedbackHit && feedbackRes.status === 200);
}

console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL PASS');
process.exit(failures ? 1 : 0);
