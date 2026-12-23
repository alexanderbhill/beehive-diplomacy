/* Beehive Diplomacy — admin UI.
 *
 * Talks to the admin API:
 *   POST /api/admin/login {password}        -> {ok, csrf} + session cookie
 *   GET  /api/admin/me                      -> {ok, csrf} | 401
 *   POST /api/admin/logout
 *   GET  /api/content                       -> the whole editable overlay
 *   PUT  /api/admin/content   (x-csrf)      -> saves the whole overlay
 *   POST /api/admin/photo     (x-csrf, raw image bytes) -> {url}
 *   GET  /api/admin/analytics?days=30       -> {days: [...]}
 *
 * Base content comes from the same data scripts the public site loads
 * (BD.stories / BD.pillars / BD.sites / BD.countries / BD.eats and
 * EDITION_IMAGES from photos.js). The overlay only stores differences:
 * an override field is written only when it differs from the base value,
 * so "Reset to original" is just deleting the override.
 *
 * EATS ID RULE (public merge must use the same): BD.eats entries have no id,
 * so an eat's id is slugify(name) — lowercase, strip diacritics (NFD),
 * every run of non [a-z0-9] becomes one "-", leading/trailing "-" trimmed.
 * e.g. "Mahider Ethiopian Restaurant & Market" -> "mahider-ethiopian-restaurant-market".
 * (Same slugify the public app.js uses for country slugs; current names
 * produce no collisions.)
 */
(() => {
  "use strict";

  const $ = (s, root) => (root || document).querySelector(s);
  const $$ = (s, root) => Array.from((root || document).querySelectorAll(s));
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slugify = s => String(s).toLowerCase().normalize("NFD")
    .replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const fmt = n => Number(n || 0).toLocaleString("en-US");

  const DEFAULT_FEATURED = ["asia-campus", "choir", "morocco", "phalaropes", "pacific"];
  const EAT_KINDS = ["Restaurant", "Market", "Restaurant & market", "Bakery", "Deli", "Coffee"];
  const CONTINENTS = ["Africa", "Asia", "Europe", "North America", "South America", "Oceania"];

  /* ---------------- Base data ---------------- */
  const BD = window.BD || {};
  const pillars = BD.pillars || {};
  const sites = BD.sites || [];
  const countries = BD.countries || {};           // id -> {name, ...}
  const baseStories = BD.stories || [];
  const images = window.EDITION_IMAGES || { features: {}, portraits: {} };
  const siteById = Object.fromEntries(sites.map(s => [s.id, s]));
  const countryName = id => (countries[id] && countries[id].name) || id;

  // Eats get their stable id from the slug rule documented above.
  const baseEats = (BD.eats || []).map(e => Object.assign({}, e, { _id: slugify(e.name) }));
  const eatCounties = [...new Set(baseEats.map(e => e.county).filter(Boolean))].sort();

  function baseStoryPhotoUrl(story) {
    if (images.features && images.features[story.id]) return "/features/" + images.features[story.id].file;
    if (images.portraits && images.portraits[story.id]) return "/portraits/" + images.portraits[story.id].file;
    return "";
  }
  function baseStoryCaptionHtml(story) {
    const item = (images.features && images.features[story.id]) ||
                 (images.portraits && images.portraits[story.id]);
    if (!item) return "";
    const credit = item.source
      ? '<a href="' + esc(item.source) + '" target="_blank" rel="noopener">' + esc(item.credit) + "</a>"
      : esc(item.credit);
    const license = item.licenseUrl
      ? '<a href="' + esc(item.licenseUrl) + '" target="_blank" rel="noopener">' + esc(item.license) + "</a>"
      : esc(item.license);
    return credit + " · " + license;
  }
  const baseBodyHtml = story => (story.body || []).map(p => "<p>" + esc(p) + "</p>").join("");
  const baseEatPhotoUrl = eat => (eat.photo ? "/eats-photos/" + eat.photo + ".webp" : "");
  const baseEatNoteHtml = eat => (eat.note ? "<p>" + esc(eat.note) + "</p>" : "");

  /* ---------------- State ---------------- */
  let csrf = null;
  let content = null;          // the overlay object from /api/content
  let eatCredits = {};         // /eats-photos/credits.json, for default captions
  let featuredDraft = null;    // working copy in the Featured tab
  const dirtyEditors = new Set();

  function normalizeContent(raw) {
    const c = raw && typeof raw === "object" ? raw : {};
    return {
      theme: ["auto", "light", "dark"].includes(c.theme) ? c.theme : "auto",
      featured: Array.isArray(c.featured) ? c.featured.slice() : null,
      stories: c.stories && typeof c.stories === "object" ? c.stories : {},
      eats: c.eats && typeof c.eats === "object" ? c.eats : {},
      addedStories: Array.isArray(c.addedStories) ? c.addedStories : [],
      addedEats: Array.isArray(c.addedEats) ? c.addedEats : [],
      sites: Array.isArray(c.sites) ? c.sites : [],
      countries: Array.isArray(c.countries) ? c.countries : []
    };
  }

  /* Admin-created places/countries (content.sites / content.countries)
     join the built-in records everywhere in the editor. */
  const allSites = () => {
    const seen = new Set(sites.map(x => x.id));
    return sites.concat((content.sites || []).filter(x => x && x.id && !seen.has(x.id)));
  };
  const allCountries = () => {
    const out = Object.assign({}, countries);
    for (const c of content.countries || []) {
      if (c && c.id && !out[c.id]) out[c.id] = { name: c.name || c.id, flag: c.flag || "" };
    }
    return out;
  };
  const siteName = id => {
    const found = allSites().find(x => x.id === id);
    return found ? found.name : id;
  };
  const anyCountryName = id => {
    const all = allCountries();
    return (all[id] && all[id].name) || id;
  };

  /* Merged views: base item + overlay (or an added item as-is). */
  function mergedStories() {
    const out = baseStories.map(s => {
      const o = content.stories[s.id] || {};
      return {
        id: s.id, added: false,
        pillar: o.pillar && pillars[o.pillar] ? o.pillar : s.pillar,
        site: o.site || s.site,
        countries: Array.isArray(o.countries) ? o.countries.slice() : (s.countries || []),
        title: o.title != null ? o.title : s.title,
        dek: o.dek != null ? o.dek : (s.dek || ""),
        bodyHtml: o.bodyHtml != null ? o.bodyHtml : baseBodyHtml(s),
        photoUrl: o.photoUrl != null ? o.photoUrl : baseStoryPhotoUrl(s),
        photoCaptionHtml: o.photoCaptionHtml != null ? o.photoCaptionHtml : baseStoryCaptionHtml(s),
        hidden: !!o.hidden,
        edited: Object.keys(o).length > 0,
        base: s
      };
    });
    for (const a of content.addedStories) {
      out.push({
        id: a.id, added: true, pillar: a.pillar || "civic", site: a.site || "",
        countries: a.countries || [], title: a.title || "", dek: a.dek || "",
        bodyHtml: a.bodyHtml || "", photoUrl: a.photoUrl || "",
        photoCaptionHtml: a.photoCaptionHtml || "", hidden: false, edited: false, base: null
      });
    }
    return out;
  }
  function mergedEats() {
    const out = baseEats.map(e => {
      const o = content.eats[e._id] || {};
      return {
        id: e._id, added: false,
        name: o.name != null ? o.name : e.name,
        noteHtml: o.noteHtml != null ? o.noteHtml : baseEatNoteHtml(e),
        photoUrl: o.photoUrl != null ? o.photoUrl : baseEatPhotoUrl(e),
        photoCaptionHtml: o.photoCaptionHtml != null ? o.photoCaptionHtml : "",
        hidden: !!o.hidden, edited: Object.keys(o).length > 0,
        country: o.country != null ? o.country : (e.country || ""),
        countryGroup: o.countryGroup != null ? o.countryGroup : (e.countryGroup || ""),
        continent: o.continent != null ? o.continent : (e.continent || ""),
        kind: o.kind != null ? o.kind : (e.kind || ""),
        address: o.address != null ? o.address : (e.address || ""),
        city: o.city != null ? o.city : (e.city || ""),
        county: o.county != null ? o.county : (e.county || ""),
        base: e
      };
    });
    for (const a of content.addedEats) {
      out.push({
        id: a.id, added: true, name: a.name || "", noteHtml: a.noteHtml || "",
        photoUrl: a.photoUrl || "", photoCaptionHtml: a.photoCaptionHtml || "",
        hidden: false, edited: false,
        country: a.country || "", countryGroup: a.countryGroup || "", continent: a.continent || "",
        kind: a.kind || "", address: a.address || "", city: a.city || "", county: a.county || "",
        base: null
      });
    }
    return out;
  }
  const storyMeta = s => [
    pillars[s.pillar] ? pillars[s.pillar].name : s.pillar,
    siteName(s.site),
    (s.countries || []).map(anyCountryName).join(", ")
  ].filter(Boolean).join(" · ");
  const eatMeta = e => [e.kind, e.country, [e.city, e.county].filter(Boolean).join(", ")]
    .filter(Boolean).join(" · ");

  /* ---------------- Toast ---------------- */
  let toastTimer = null;
  function toast(message, isError) {
    const t = $("#toast");
    t.textContent = message;
    t.className = "toast" + (isError ? " error" : "");
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, isError ? 6000 : 3600);
  }

  /* ---------------- API ---------------- */
  async function api(path, options) {
    const opts = Object.assign({ credentials: "same-origin" }, options || {});
    opts.headers = Object.assign({}, opts.headers || {});
    if (csrf && opts.method && opts.method !== "GET") opts.headers["x-csrf"] = csrf;
    let res;
    try {
      res = await fetch(path, opts);
    } catch (e) {
      const err = new Error("Could not reach the server. Check your connection and try again.");
      err.status = 0;
      throw err;
    }
    let data = null;
    try { data = await res.json(); } catch (e) { /* empty / non-JSON body */ }
    if (!res.ok) {
      const err = new Error((data && (data.error || data.message)) || ("Request failed (" + res.status + ")."));
      err.status = res.status;
      err.retryAfter = res.headers.get("Retry-After");
      throw err;
    }
    return data || {};
  }

  async function saveContent(successMessage) {
    try {
      await api("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content)
      });
      toast(successMessage || "Saved.");
      return true;
    } catch (err) {
      if (err.status === 401) { sessionExpired(); }
      else toast("Save failed: " + err.message, true);
      return false;
    }
  }

  /* ---------------- Site theme (what visitors see) ---------------- */
  /* Day/Night force that theme for every visitor; Auto follows each
     visitor's OS. Persisted server-side in content.theme; the worker
     injects data-theme into public HTML. The admin chrome previews the
     same choice (Auto previews this device's OS scheme). */
  const themeButtons = [...document.querySelectorAll("[data-site-theme]")];
  const osDark = () => !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  function paintSiteTheme() {
    let stored = null;
    try { stored = localStorage.getItem("bd-site-theme"); } catch (e) { /* ignore */ }
    const setting = content ? content.theme
      : (["auto", "light", "dark"].includes(stored) ? stored : "auto");
    for (const btn of themeButtons) {
      btn.setAttribute("aria-pressed", btn.dataset.siteTheme === setting ? "true" : "false");
    }
    const preview = setting === "auto" ? (osDark() ? "dark" : "light") : setting;
    document.documentElement.setAttribute("data-theme", preview);
    try { localStorage.setItem("bd-site-theme", setting); } catch (e) { /* ignore */ }
  }
  for (const btn of themeButtons) {
    btn.addEventListener("click", async () => {
      if (!content) { toast("Log in first — the site theme is saved on the server.", true); return; }
      const next = btn.dataset.siteTheme;
      if (next === content.theme) return;
      const previous = content.theme;
      content.theme = next;
      paintSiteTheme();
      const label = next === "light" ? "Day" : next === "dark" ? "Night" : "Auto (visitor's system)";
      const ok = await saveContent("Site theme set to " + label + ". Visitors see it within about a minute.");
      if (!ok) { content.theme = previous; paintSiteTheme(); }
    });
  }
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
      if (!content || content.theme === "auto") paintSiteTheme();
    });
  }
  paintSiteTheme();
  // /api/content is public: sync the control to the saved site theme even
  // before login, so the header never shows a stale choice.
  fetch("/api/content", { credentials: "same-origin" })
    .then(r => (r.ok ? r.json() : null))
    .then(c => {
      if (!content && c && ["auto", "light", "dark"].includes(c.theme)) {
        try { localStorage.setItem("bd-site-theme", c.theme); } catch (e) { /* ignore */ }
        paintSiteTheme();
      }
    })
    .catch(() => { /* keep cached preview */ });

  /* ---------------- Login / session ---------------- */
  const loginView = $("#login-view"), appView = $("#app-view"), logoutBtn = $("#logout-btn");

  function showLogin(message) {
    appView.hidden = true;
    logoutBtn.hidden = true;
    loginView.hidden = false;
    const err = $("#login-error");
    if (message) { err.textContent = message; err.hidden = false; }
    else err.hidden = true;
    $("#login-password").focus();
  }
  function sessionExpired() {
    csrf = null;
    showLogin("Your session has expired. Log in again to keep editing.");
  }

  $("#login-form").addEventListener("submit", async e => {
    e.preventDefault();
    const btn = $("#login-submit"), err = $("#login-error");
    err.hidden = true;
    btn.disabled = true;
    btn.textContent = "Logging in…";
    try {
      const data = await api("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: $("#login-password").value })
      });
      csrf = data.csrf || null;
      $("#login-password").value = "";
      await enterApp();
    } catch (ex) {
      let msg;
      if (ex.status === 401) msg = "That password didn't work. Try again.";
      else if (ex.status === 429) {
        msg = "Too many attempts. Wait a few minutes before trying again" +
          (ex.retryAfter ? " (about " + ex.retryAfter + " seconds)." : ".");
      } else msg = ex.message;
      err.textContent = msg;
      err.hidden = false;
      $("#login-password").select();
    } finally {
      btn.disabled = false;
      btn.textContent = "Log in";
    }
  });

  logoutBtn.addEventListener("click", async () => {
    try { await api("/api/admin/logout", { method: "POST" }); } catch (e) { /* still leave */ }
    csrf = null;
    content = null;
    dirtyEditors.clear();
    paintSiteTheme();
    showLogin();
    toast("Logged out.");
  });

  async function enterApp() {
    loginView.hidden = true;
    appView.hidden = false;
    logoutBtn.hidden = false;
    try {
      content = normalizeContent(await api("/api/content"));
    } catch (err) {
      content = normalizeContent(null);
      toast("Could not load saved edits: " + err.message, true);
    }
    featuredDraft = (content.featured || DEFAULT_FEATURED).slice();
    paintSiteTheme();
    renderFeatured();
    renderList("stories");
    renderList("people");
    renderList("restaurants");
    loadAnalytics();
    loadInbox();
    // Default dish-photo captions, so the editor can show what the site prints.
    fetch("/eats-photos/credits.json", { credentials: "same-origin" })
      .then(r => (r.ok ? r.json() : {}))
      .then(c => { eatCredits = c || {}; })
      .catch(() => { /* captions just won't preview */ });
    const tab = (location.hash || "").replace("#", "");
    if (["inbox", "analytics", "featured", "stories", "people", "restaurants"].includes(tab)) switchTab(tab);
  }

  /* ---------------- Tabs ---------------- */
  function switchTab(name) {
    $$(".tabs [data-tab]").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === name ? "true" : "false"));
    ["inbox", "analytics", "featured", "stories", "people", "restaurants"].forEach(n => {
      $("#panel-" + n).hidden = n !== name;
    });
    if (location.hash !== "#" + name) history.replaceState(null, "", "#" + name);
  }
  $$(".tabs [data-tab]").forEach(b => b.addEventListener("click", () => switchTab(b.dataset.tab)));

  window.addEventListener("beforeunload", e => {
    if (dirtyEditors.size > 0 || featuredIsDirty()) {
      e.preventDefault();
      e.returnValue = "";
    }
  });

  /* ---------------- Inbox (form submissions) ---------------- */
  let inboxItems = [];
  let inboxFilter = "";
  const KIND_LABEL = { error: "Error report", suggestion: "Idea / tie" };

  function paintInboxBadge(unread) {
    const badge = $("#inbox-badge");
    badge.hidden = !unread;
    badge.textContent = unread > 99 ? "99+" : String(unread || "");
  }

  async function loadInbox() {
    const body = $("#inbox-body");
    let data;
    try {
      data = await api("/api/admin/feedback");
    } catch (err) {
      if (err.status === 401) { sessionExpired(); return; }
      body.innerHTML = '<div class="empty-state">Inbox could not be loaded (' + esc(err.message) + ').</div>';
      return;
    }
    inboxItems = Array.isArray(data.items) ? data.items : [];
    paintInboxBadge(data.unread || 0);
    renderInbox();
  }
  $("#inbox-refresh").addEventListener("click", loadInbox);
  $$("[data-inbox-filter]").forEach(b => b.addEventListener("click", () => {
    inboxFilter = b.dataset.inboxFilter;
    $$("[data-inbox-filter]").forEach(x =>
      x.setAttribute("aria-pressed", x.dataset.inboxFilter === inboxFilter ? "true" : "false"));
    renderInbox();
  }));
  $("#inbox-show-archived").addEventListener("change", renderInbox);

  function renderInbox() {
    const showArchived = $("#inbox-show-archived").checked;
    const shown = inboxItems.filter(i =>
      (!inboxFilter || i.kind === inboxFilter) && (showArchived || !i.archived));
    const unread = inboxItems.filter(i => !i.read && !i.archived).length;
    $("#inbox-count").textContent = shown.length + " of " + inboxItems.length + " shown" +
      (unread ? " · " + unread + " unread" : "");
    const body = $("#inbox-body");
    if (!shown.length) {
      body.innerHTML = '<div class="empty-state">' +
        (inboxItems.length ? "Nothing matches that filter." :
          "No submissions yet — fixes, errors, and ideas people send will land here.") + "</div>";
      return;
    }
    body.innerHTML = '<ul class="inbox-list">' + shown.map(i => {
      const when = i.receivedAt ? new Date(i.receivedAt) : null;
      const whenText = when && !isNaN(when)
        ? when.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }) : "";
      const contact = [i.name, i.email].filter(Boolean).join(" · ");
      const meta = [contact, i.page, i.country].filter(Boolean).join(" · ");
      return '<li class="inbox-item' + (i.read ? "" : " unread") + (i.archived ? " is-archived" : "") +
        '" data-id="' + esc(i.id) + '">' +
        '<div class="inbox-head"><span class="inbox-kind ' + esc(i.kind) + '">' +
        esc(KIND_LABEL[i.kind] || i.kind) + "</span>" +
        (i.read ? "" : '<span class="badge teal">New</span>') +
        (i.archived ? '<span class="badge">Archived</span>' : "") +
        '<span class="inbox-when">' + esc(whenText) + "</span></div>" +
        (i.context ? '<p class="inbox-context">' + esc(i.context) + "</p>" : "") +
        '<p class="inbox-message">' + esc(i.message) + "</p>" +
        (i.source ? '<p class="inbox-meta">Source: ' + esc(i.source) + "</p>" : "") +
        (meta ? '<p class="inbox-meta">' + esc(meta) +
          (i.email ? ' — <a href="mailto:' + esc(i.email) + '">reply by email</a>' : "") + "</p>" : "") +
        '<div class="inbox-actions">' +
        '<button type="button" class="small-btn" data-act="read">' +
        (i.read ? "Mark unread" : "Mark read") + "</button>" +
        '<button type="button" class="small-btn" data-act="archive">' +
        (i.archived ? "Unarchive" : "Archive") + "</button>" +
        '<button type="button" class="small-btn danger" data-act="delete">Delete</button>' +
        "</div></li>";
    }).join("") + "</ul>";
    $$(".inbox-item", body).forEach(li => {
      const item = inboxItems.find(i => i.id === li.dataset.id);
      $$("[data-act]", li).forEach(btn => btn.addEventListener("click", async () => {
        const act = btn.dataset.act;
        if (act === "delete" && !confirm("Delete this submission for good?")) return;
        btn.disabled = true;
        try {
          await api("/api/admin/feedback/" + act, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(act === "delete" ? { id: item.id }
              : { id: item.id, value: act === "read" ? !item.read : !item.archived })
          });
          if (act === "delete") inboxItems = inboxItems.filter(i => i.id !== item.id);
          else if (act === "read") item.read = !item.read;
          else item.archived = !item.archived;
          paintInboxBadge(inboxItems.filter(i => !i.read && !i.archived).length);
          renderInbox();
          toast(act === "delete" ? "Deleted." : act === "archive"
            ? (item.archived ? "Archived." : "Unarchived.")
            : (item.read ? "Marked read." : "Marked unread."));
        } catch (err) {
          if (err.status === 401) sessionExpired();
          else { toast("That didn't save: " + err.message, true); btn.disabled = false; }
        }
      }));
    });
  }

  /* ---------------- Analytics ---------------- */
  async function loadAnalytics() {
    const body = $("#analytics-body");
    body.innerHTML = '<p class="muted">Loading…</p>';
    let data;
    try {
      data = await api("/api/admin/analytics?days=30");
    } catch (err) {
      if (err.status === 401) { sessionExpired(); return; }
      body.innerHTML = '<div class="empty-state">Analytics could not be loaded (' +
        esc(err.message) + ').</div>';
      return;
    }
    renderAnalytics(Array.isArray(data.days) ? data.days : []);
  }
  $("#analytics-refresh").addEventListener("click", loadAnalytics);

  function renderAnalytics(days) {
    const body = $("#analytics-body");
    if (!days.length) {
      body.innerHTML = '<div class="empty-state">No visits recorded yet. ' +
        'Analytics start when this deploys — check back after the site has had some readers.</div>';
      return;
    }
    const sum = (list, key) => list.reduce((a, d) => a + (Number(d[key]) || 0), 0);
    const todayIso = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD, local
    const today = days.find(d => d.date === todayIso) || { views: 0, visitors: 0 };
    const last7 = days.slice(-7);

    const cards = [
      [fmt(sum(days, "views")), "Page views", "last " + days.length + " days"],
      [fmt(sum(days, "visitors")), "Visitors", "last " + days.length + " days"],
      [fmt(today.views), "Views today", fmt(today.visitors) + " visitors"],
      [fmt(sum(last7, "views")), "Views, last 7 days", fmt(sum(last7, "visitors")) + " visitors"]
    ].map(([num, lbl, sub]) =>
      '<div class="stat-card"><div class="num">' + esc(num) + '</div>' +
      '<div class="lbl">' + esc(lbl) + '</div><div class="sub">' + esc(sub) + "</div></div>"
    ).join("");

    const maxViews = Math.max(1, ...days.map(d => Number(d.views) || 0));
    const bars = days.map(d => {
      const v = Number(d.views) || 0;
      const h = Math.max(2, Math.round((v / maxViews) * 100));
      return '<div class="bar-wrap"><div class="bar" style="height:' + h + '%" title="' +
        esc(d.date) + ": " + fmt(v) + " views, " + fmt(d.visitors) + ' visitors"></div></div>';
    }).join("");
    const labels = days.map((d, i) => {
      const show = i === 0 || i === days.length - 1 || i % 5 === 0;
      const short = String(d.date || "").slice(5).replace("-", "/");
      return "<span>" + (show ? esc(short) : "") + "</span>";
    }).join("");

    const aggregate = key => {
      const totals = {};
      for (const d of days) {
        const map = d[key] || {};
        for (const [k, v] of Object.entries(map)) totals[k] = (totals[k] || 0) + (Number(v) || 0);
      }
      return Object.entries(totals).sort((a, b) => b[1] - a[1]).slice(0, 10);
    };
    const topCard = (title, key, emptyText) => {
      const rows = aggregate(key);
      const max = rows.length ? rows[0][1] : 1;
      const items = rows.length
        ? rows.map(([k, v]) =>
            '<li><div class="top-row"><span class="k" title="' + esc(k) + '">' + esc(k) +
            '</span><span class="v">' + fmt(v) + '</span></div>' +
            '<div class="meter"><i style="width:' + Math.max(3, Math.round((v / max) * 100)) + '%"></i></div></li>'
          ).join("")
        : '<li class="muted">' + esc(emptyText) + "</li>";
      return '<div class="top-card"><h3>' + esc(title) + '</h3><ul class="top-list">' + items + "</ul></div>";
    };

    body.innerHTML =
      '<div class="stat-grid">' + cards + "</div>" +
      '<div class="chart-card"><h3>Views per day</h3>' +
      '<div class="chart">' + bars + '</div><div class="chart-labels">' + labels + "</div></div>" +
      '<div class="top-grid">' +
        topCard("Top pages", "pages", "No page views yet.") +
        topCard("Countries", "countries", "No country data yet.") +
        topCard("Regions — where they're from", "regions", "No region data yet.") +
        topCard("Cities — where they're from", "cities", "No city data yet.") +
        topCard("Referrers", "referrers", "No referrers yet — mostly direct visits.") +
        topCard("Devices", "devices", "No device data yet.") +
      "</div>";
  }

  /* ---------------- Featured ---------------- */
  const featuredSaved = () => (content && content.featured) || DEFAULT_FEATURED;
  function featuredIsDirty() {
    if (!content || !featuredDraft) return false;
    const saved = featuredSaved();
    return featuredDraft.length !== saved.length ||
      featuredDraft.some((id, i) => id !== saved[i]);
  }

  function renderFeatured() {
    const byId = Object.fromEntries(mergedStories().map(s => [s.id, s]));
    $("#featured-note").textContent = content.featured
      ? "You have a saved featured list."
      : "Showing the default five until you save a change.";
    const list = $("#featured-list");
    list.innerHTML = "";
    if (!featuredDraft.length) {
      list.innerHTML = '<li class="empty-state">Nothing is featured right now. Add a story below.</li>';
    }
    featuredDraft.forEach((id, i) => {
      const s = byId[id];
      const li = document.createElement("li");
      li.className = "item" + (s && s.hidden ? " is-hidden-item" : "");
      li.innerHTML =
        '<div class="item-row">' + thumbHtml(s) +
        '<div class="item-main"><div class="item-title">' + esc(s ? s.title : id) +
        (s && s.hidden ? '<span class="badges"><span class="badge red">Hidden</span></span>' : "") +
        '</div><div class="item-meta">' + esc(s ? storyMeta(s) : "Story not found — it may have been deleted.") + "</div></div>" +
        '<div class="item-actions">' +
          '<button type="button" class="small-btn" data-move="-1" ' + (i === 0 ? "disabled" : "") + ' aria-label="Move up">↑ Up</button>' +
          '<button type="button" class="small-btn" data-move="1" ' + (i === featuredDraft.length - 1 ? "disabled" : "") + ' aria-label="Move down">↓ Down</button>' +
          '<button type="button" class="small-btn" data-remove aria-label="Remove from featured">Remove</button>' +
        "</div></div>";
      $$("[data-move]", li).forEach(b => b.addEventListener("click", () => {
        const j = i + Number(b.dataset.move);
        [featuredDraft[i], featuredDraft[j]] = [featuredDraft[j], featuredDraft[i]];
        renderFeatured();
      }));
      $("[data-remove]", li).addEventListener("click", () => {
        featuredDraft.splice(i, 1);
        renderFeatured();
      });
      list.appendChild(li);
    });
    const saveBtn = $("#featured-save");
    saveBtn.disabled = !featuredIsDirty();
    saveBtn.classList.toggle("dirty", featuredIsDirty());
    renderFeaturedPicker();
  }

  function renderFeaturedPicker() {
    const q = ($("#featured-search").value || "").trim().toLowerCase();
    const results = $("#featured-results");
    results.innerHTML = "";
    if (!q) {
      results.innerHTML = '<li class="muted">Start typing to find a story or person to feature.</li>';
      return;
    }
    const matches = mergedStories()
      .filter(s => !featuredDraft.includes(s.id))
      .filter(s => (s.title + " " + s.dek + " " + storyMeta(s)).toLowerCase().includes(q))
      .slice(0, 20);
    if (!matches.length) {
      results.innerHTML = '<li class="muted">No matches (already-featured stories are left out).</li>';
      return;
    }
    for (const s of matches) {
      const li = document.createElement("li");
      li.innerHTML = thumbHtml(s) +
        '<div class="item-main"><div class="item-title">' + esc(s.title) +
        (s.hidden ? '<span class="badges"><span class="badge red">Hidden</span></span>' : "") +
        '</div><div class="item-meta">' + esc(storyMeta(s)) + "</div></div>" +
        '<button type="button" class="small-btn">+ Feature</button>';
      $("button", li).addEventListener("click", () => {
        featuredDraft.push(s.id);
        renderFeatured();
      });
      results.appendChild(li);
    }
  }
  $("#featured-search").addEventListener("input", renderFeaturedPicker);
  $("#featured-reset").addEventListener("click", () => {
    featuredDraft = DEFAULT_FEATURED.slice();
    renderFeatured();
  });
  $("#featured-save").addEventListener("click", async () => {
    const btn = $("#featured-save");
    btn.disabled = true;
    const previous = content.featured;
    content.featured = featuredDraft.slice();
    const ok = await saveContent("Featured stories saved.");
    if (!ok) content.featured = previous; // draft stays dirty so it can be retried
    renderFeatured();
  });

  function thumbHtml(item) {
    if (item && item.photoUrl) {
      return '<img class="thumb" src="' + esc(item.photoUrl) + '" alt="" loading="lazy">';
    }
    const letter = item && (item.title || item.name) ? (item.title || item.name).trim().charAt(0).toUpperCase() : "·";
    return '<span class="thumb-empty" aria-hidden="true">' + esc(letter) + "</span>";
  }

  /* ---------------- Rich text field ---------------- */
  // Returns {el, getHtml, onChange}. Toolbar: Bold / Italic / Link / Unlink.
  function richField(label, html, options) {
    const opts = options || {};
    const wrap = document.createElement("div");
    wrap.className = "rich-wrap";
    wrap.innerHTML =
      '<span class="rich-label">' + esc(label) + "</span>" +
      '<div class="rich-toolbar" role="toolbar" aria-label="' + esc(label) + ' formatting">' +
        '<button type="button" data-cmd="bold" title="Bold"><b>B</b></button>' +
        '<button type="button" data-cmd="italic" title="Italic"><i>I</i></button>' +
        '<button type="button" data-cmd="link" title="Add a link to the selected text">Link</button>' +
        '<button type="button" data-cmd="unlink" title="Remove link">Unlink</button>' +
      "</div>" +
      '<div class="rich' + (opts.tall ? " tall" : "") + '" contenteditable="true" role="textbox" aria-multiline="true" aria-label="' +
        esc(label) + '" data-placeholder="' + esc(opts.placeholder || "") + '"></div>' +
      (opts.hint ? '<div class="rich-hint">' + esc(opts.hint) + "</div>" : "");
    const box = $(".rich", wrap);
    box.innerHTML = html || "";
    let changeHandler = null;
    const notify = () => { if (changeHandler) changeHandler(); };
    box.addEventListener("input", notify);
    // Paste as plain text so stray formatting from other sites stays out.
    box.addEventListener("paste", e => {
      e.preventDefault();
      const text = (e.clipboardData || window.clipboardData).getData("text/plain");
      document.execCommand("insertText", false, text);
      notify();
    });
    $$(".rich-toolbar button", wrap).forEach(btn => {
      // Keep the selection alive when the toolbar is clicked.
      btn.addEventListener("mousedown", e => e.preventDefault());
      btn.addEventListener("click", () => {
        box.focus();
        const cmd = btn.dataset.cmd;
        if (cmd === "bold" || cmd === "italic" || cmd === "unlink") {
          document.execCommand(cmd, false, null);
        } else if (cmd === "link") {
          const sel = window.getSelection();
          const selectedText = sel && !sel.isCollapsed ? sel.toString() : "";
          const url = window.prompt("Link address (https://…):", "https://");
          if (!url) return;
          const trimmed = url.trim();
          if (!/^(https?:\/\/|mailto:|\/)/i.test(trimmed)) {
            toast("Links must start with https://, http://, mailto:, or /.", true);
            return;
          }
          if (selectedText) {
            document.execCommand("createLink", false, trimmed);
          } else {
            document.execCommand("insertHTML", false,
              '<a href="' + esc(trimmed) + '">' + esc(trimmed) + "</a>");
          }
        }
        notify();
      });
    });
    return {
      el: wrap,
      getHtml() {
        if (!box.textContent.trim()) return "";
        return box.innerHTML.trim();
      },
      onChange(fn) { changeHandler = fn; }
    };
  }

  /* ---------------- Photo field ---------------- */
  // Downscales in the browser (max 1600px, JPEG 0.85), then POSTs raw bytes.
  async function uploadPhoto(file) {
    const bitmap = await createImageBitmap(file).catch(() => null);
    let source = bitmap, width, height;
    if (bitmap) { width = bitmap.width; height = bitmap.height; }
    else {
      source = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = URL.createObjectURL(file);
      });
      width = source.naturalWidth; height = source.naturalHeight;
    }
    const scale = Math.min(1, 1600 / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff"; // JPEG has no transparency
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (!blob) throw new Error("That image could not be processed.");
    if (blob.size > 2.5 * 1024 * 1024) throw new Error("That image is still over 2.5 MB after resizing.");
    const data = await api("/api/admin/photo", {
      method: "POST",
      headers: { "Content-Type": "image/jpeg" },
      body: blob
    });
    if (!data.url) throw new Error("The server did not return a photo URL.");
    return data.url;
  }

  // Returns {el, getUrl, onChange}. currentUrl may be "" (no photo).
  function photoField(currentUrl) {
    const wrap = document.createElement("div");
    wrap.className = "rich-wrap";
    let url = currentUrl || "";
    let changeHandler = null;
    wrap.innerHTML =
      '<span class="rich-label">Photo</span>' +
      '<div class="photo-box">' +
        '<div class="photo-slot"></div>' +
        '<div class="photo-controls">' +
          '<label class="field"><span>Upload a new photo</span>' +
          '<input type="file" accept="image/jpeg,image/png,image/webp,image/*"></label>' +
          '<p class="hint">Large photos are resized to at most 1600px before uploading. ' +
          'The new photo replaces the current one when you save.</p>' +
          '<p class="upload-status" role="status"></p>' +
        "</div>" +
      "</div>";
    const slot = $(".photo-slot", wrap);
    const status = $(".upload-status", wrap);
    function paint() {
      slot.innerHTML = url
        ? '<img class="photo-preview" src="' + esc(url) + '" alt="Current photo">'
        : '<div class="photo-none">No photo — the story shows without one.</div>';
    }
    paint();
    $("input[type=file]", wrap).addEventListener("change", async e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      status.className = "upload-status";
      status.textContent = "Resizing and uploading…";
      try {
        url = await uploadPhoto(file);
        paint();
        status.textContent = "Photo uploaded — remember to save.";
        if (changeHandler) changeHandler();
      } catch (err) {
        if (err.status === 401) { sessionExpired(); return; }
        status.className = "upload-status error";
        status.textContent = "Upload failed: " + err.message;
        toast("Photo upload failed: " + err.message, true);
      } finally {
        e.target.value = "";
      }
    });
    return {
      el: wrap,
      getUrl: () => url,
      onChange(fn) { changeHandler = fn; }
    };
  }

  /* ---------------- Small form builders ---------------- */
  function textField(label, value, options) {
    const opts = options || {};
    const wrap = document.createElement("label");
    wrap.className = "field";
    wrap.innerHTML = "<span>" + esc(label) + "</span>" +
      '<input type="text" value="' + esc(value || "") + '"' +
      (opts.placeholder ? ' placeholder="' + esc(opts.placeholder) + '"' : "") + ">" +
      (opts.hint ? '<span class="hint">' + esc(opts.hint) + "</span>" : "");
    const input = $("input", wrap);
    return { el: wrap, input, get: () => input.value.trim() };
  }

  function selectField(label, options, value) {
    // options: [[value, label], ...]
    const wrap = document.createElement("label");
    wrap.className = "field";
    wrap.innerHTML = "<span>" + esc(label) + "</span><select>" +
      options.map(([v, l]) =>
        '<option value="' + esc(v) + '"' + (v === value ? " selected" : "") + ">" + esc(l) + "</option>"
      ).join("") + "</select>";
    const select = $("select", wrap);
    return { el: wrap, input: select, get: () => select.value };
  }

  const pillarOptions = includePeople => Object.entries(pillars)
    .filter(([id]) => includePeople || id !== "people")
    .map(([id, p]) => [id, p.name]);
  const siteOptions = () => allSites().slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(s => [s.id, s.name + (s.place ? " — " + s.place : "")]);

  /* Utah place picker: existing places plus "＋ New place…", which opens
     name / city / county / latitude / longitude fields (coords default to
     Salt Lake City; the pin lands wherever they point). The new place is
     only written to content.sites when the editor saves (getNew()). */
  function sitePicker(currentId, onChange) {
    const wrap = document.createElement("div");
    const options = siteOptions();
    if (currentId && !options.some(([v]) => v === currentId)) options.unshift([currentId, currentId]);
    const sel = selectField("Utah place", options.concat([["__new__", "＋ New place…"]]),
      currentId || (options[0] && options[0][0]));
    wrap.appendChild(sel.el);
    const fresh = document.createElement("div");
    fresh.hidden = true;
    const name = textField("New place name", "", { placeholder: "e.g. Ogden Union Station" });
    const place = textField("City / area", "", { placeholder: "e.g. Ogden" });
    const county = textField("County", "", { placeholder: "e.g. Weber County" });
    const lat = textField("Latitude", "40.76", { placeholder: "40.76" });
    const lon = textField("Longitude", "-111.89", { placeholder: "-111.89" });
    const rowA = document.createElement("div"); rowA.className = "row2";
    rowA.append(place.el, county.el);
    const rowB = document.createElement("div"); rowB.className = "row2";
    rowB.append(lat.el, lon.el);
    const hint = document.createElement("p");
    hint.className = "note";
    hint.textContent = "The map pin goes at these coordinates (approximate is fine — " +
      "Salt Lake City is 40.76, -111.89; Ogden 41.22, -111.97; Provo 40.23, -111.66).";
    fresh.append(name.el, rowA, rowB, hint);
    wrap.appendChild(fresh);
    const sync = () => { fresh.hidden = sel.get() !== "__new__"; };
    sel.input.addEventListener("change", () => { sync(); onChange(); });
    [name, place, county, lat, lon].forEach(f => f.input.addEventListener("input", onChange));
    sync();
    const numOr = (v, fallback) => {
      const n = parseFloat(v);
      return Number.isFinite(n) ? n : fallback;
    };
    return {
      el: wrap,
      get() {
        if (sel.get() !== "__new__") return sel.get();
        const taken = new Set(allSites().map(x => x.id));
        return uniqueId(slugify(name.get()) || "new-place", taken);
      },
      getNew() {
        if (sel.get() !== "__new__" || !name.get()) return null;
        return {
          id: this.get(), name: name.get(), label: name.get(),
          place: place.get(), county: county.get(),
          lat: Math.min(90, Math.max(-90, numOr(lat.get(), 40.76))),
          lon: Math.min(180, Math.max(-180, numOr(lon.get(), -111.89)))
        };
      },
      valid: () => sel.get() !== "__new__" || !!name.get()
    };
  }

  /* Searchable checkbox list of countries (values are country ids), plus
     "＋ Add a new country" for records the atlas doesn't have yet. New
     countries are written to content.countries only when the editor saves
     (getNew()); optional latitude/longitude puts a dot + arc endpoint on
     the world map. */
  function countryPicker(selectedIds, onChange) {
    const selected = new Set(selectedIds || []);
    const wrap = document.createElement("div");
    wrap.className = "country-picker";
    const entries = Object.entries(allCountries())
      .map(([id, c]) => [id, c.name])
      .sort((a, b) => a[1].localeCompare(b[1]));
    wrap.innerHTML =
      '<span class="rich-label">Countries</span>' +
      '<input type="search" placeholder="Filter countries…" aria-label="Filter countries">' +
      '<div class="country-list">' +
      entries.map(([id, name]) =>
        '<label data-name="' + esc(name.toLowerCase()) + '">' +
        '<input type="checkbox" value="' + esc(id) + '"' + (selected.has(id) ? " checked" : "") + "> " +
        esc(name) + "</label>"
      ).join("") + "</div>";
    const filter = $('input[type="search"]', wrap);
    filter.addEventListener("input", () => {
      const q = filter.value.trim().toLowerCase();
      $$(".country-list label", wrap).forEach(l => {
        l.style.display = !q || l.dataset.name.includes(q) ? "" : "none";
      });
    });
    const pending = []; // new country records created in this picker
    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "ghost-btn";
    addBtn.textContent = "＋ Add a new country";
    const fresh = document.createElement("div");
    fresh.hidden = true;
    const cName = textField("Country name", "", { placeholder: "e.g. Bhutan" });
    const cFlag = textField("Flag emoji (optional)", "", { placeholder: "🇧🇹" });
    const cLat = textField("Latitude (optional)", "", { placeholder: "27.5" });
    const cLon = textField("Longitude (optional)", "", { placeholder: "90.4" });
    const rowA = document.createElement("div"); rowA.className = "row2";
    rowA.append(cName.el, cFlag.el);
    const rowB = document.createElement("div"); rowB.className = "row2";
    rowB.append(cLat.el, cLon.el);
    const hint = document.createElement("p");
    hint.className = "note";
    hint.textContent = "Coordinates put a dot and arc endpoint on the world map; " +
      "leave them blank and the country is still listed and searchable.";
    const addConfirm = document.createElement("button");
    addConfirm.type = "button";
    addConfirm.className = "small-btn";
    addConfirm.textContent = "Add country";
    fresh.append(rowA, rowB, hint, addConfirm);
    addBtn.addEventListener("click", () => { fresh.hidden = !fresh.hidden; if (!fresh.hidden) cName.input.focus(); });
    addConfirm.addEventListener("click", () => {
      if (!cName.get()) { toast("Give the new country a name first.", true); cName.input.focus(); return; }
      const taken = new Set(Object.keys(allCountries()).concat(pending.map(c => c.id)));
      const lat = parseFloat(cLat.get()), lon = parseFloat(cLon.get());
      const record = {
        id: uniqueId(slugify(cName.get()) || "new-country", taken),
        name: cName.get(), flag: cFlag.get(),
        point: Number.isFinite(lat) && Number.isFinite(lon)
          ? [Math.min(180, Math.max(-180, lon)), Math.min(90, Math.max(-90, lat))] : null
      };
      pending.push(record);
      const label = document.createElement("label");
      label.dataset.name = record.name.toLowerCase();
      label.innerHTML = '<input type="checkbox" value="' + esc(record.id) + '" checked> ' + esc(record.name);
      $(".country-list", wrap).appendChild(label);
      label.querySelector("input").addEventListener("change", onChange);
      cName.input.value = ""; cFlag.input.value = ""; cLat.input.value = ""; cLon.input.value = "";
      fresh.hidden = true;
      onChange();
    });
    wrap.append(addBtn, fresh);
    const boxes = () => $$('.country-list input[type="checkbox"]', wrap);
    boxes().forEach(i => i.addEventListener("change", onChange));
    return {
      el: wrap,
      get: () => boxes().filter(i => i.checked).map(i => i.value),
      getNew: () => pending.filter(c => boxes().some(i => i.value === c.id && i.checked))
    };
  }

  /* Merge picker-created places/countries into the overlay (on save). */
  function absorbNew(sitePick, countryPick) {
    const site = sitePick && sitePick.getNew();
    if (site && !content.sites.some(x => x.id === site.id)) content.sites.push(site);
    for (const c of (countryPick ? countryPick.getNew() : [])) {
      if (!content.countries.some(x => x.id === c.id)) content.countries.push(c);
    }
  }

  function uniqueId(baseSlug, taken) {
    let id = baseSlug || "untitled";
    let n = 2;
    while (taken.has(id)) id = baseSlug + "-" + (n++);
    return id;
  }

  /* ---------------- Lists (stories / people / restaurants) ---------------- */
  const SECTIONS = {
    stories: {
      items: () => mergedStories().filter(s => s.pillar !== "people"),
      title: s => s.title, meta: storyMeta,
      searchText: s => s.title + " " + s.dek + " " + storyMeta(s) + " " + s.id
    },
    people: {
      items: () => mergedStories().filter(s => s.pillar === "people"),
      title: s => s.title, meta: storyMeta,
      searchText: s => s.title + " " + s.dek + " " + storyMeta(s) + " " + s.id
    },
    restaurants: {
      items: () => mergedEats(),
      title: e => e.name, meta: eatMeta,
      searchText: e => e.name + " " + eatMeta(e) + " " + e.address + " " + e.id
    }
  };
  let openEditorKey = null; // "stories:<id>" etc. — one editor open at a time

  function badgesHtml(item) {
    const b = [];
    if (item.added) b.push('<span class="badge teal">Added</span>');
    if (item.edited) b.push('<span class="badge">Edited</span>');
    if (item.hidden) b.push('<span class="badge red">Hidden</span>');
    return b.length ? '<span class="badges">' + b.join("") + "</span>" : "";
  }

  function renderList(section) {
    const cfg = SECTIONS[section];
    const q = ($("#" + section + "-search").value || "").trim().toLowerCase();
    const all = cfg.items().sort((a, b) => cfg.title(a).localeCompare(cfg.title(b)));
    const shown = q ? all.filter(i => cfg.searchText(i).toLowerCase().includes(q)) : all;
    $("#" + section + "-count").textContent =
      shown.length + " of " + all.length + " shown" +
      (all.some(i => i.hidden) ? " · " + all.filter(i => i.hidden).length + " hidden" : "");
    const list = $("#" + section + "-list");
    list.innerHTML = "";
    if (!shown.length) {
      list.innerHTML = '<li class="empty-state">Nothing matches that search.</li>';
      return;
    }
    for (const item of shown) {
      const li = document.createElement("li");
      li.className = "item" + (item.hidden ? " is-hidden-item" : "");
      const key = section + ":" + item.id;
      li.innerHTML =
        '<div class="item-row">' + thumbHtml(item) +
        '<div class="item-main"><div class="item-title">' + esc(cfg.title(item)) + badgesHtml(item) +
        '</div><div class="item-meta">' + esc(cfg.meta(item)) + "</div></div>" +
        '<div class="item-actions"><button type="button" class="small-btn">' +
        (openEditorKey === key ? "Close" : "Edit") + "</button></div></div>";
      $("button", li).addEventListener("click", () => {
        if (openEditorKey === key) {
          if (dirtyEditors.has(key) && !confirm("Discard unsaved changes to this item?")) return;
          dirtyEditors.delete(key);
          openEditorKey = null;
        } else {
          if (dirtyEditors.size && !confirm("Discard unsaved changes in the open editor?")) return;
          dirtyEditors.clear();
          openEditorKey = key;
        }
        renderList(section);
      });
      if (openEditorKey === key) {
        li.appendChild(section === "restaurants"
          ? eatEditor(item, section)
          : storyEditor(item, section));
      }
      list.appendChild(li);
    }
  }
  ["stories", "people", "restaurants"].forEach(section => {
    $("#" + section + "-search").addEventListener("input", () => renderList(section));
  });

  /* Shared editor scaffolding: dirty tracking + save/close buttons. */
  function editorShell(key, heading) {
    const form = document.createElement("form");
    form.className = "editor";
    form.innerHTML = "<h3>" + esc(heading) + "</h3>";
    const actions = document.createElement("div");
    actions.className = "editor-actions";
    const saveBtn = document.createElement("button");
    saveBtn.type = "submit";
    saveBtn.className = "primary-btn";
    saveBtn.textContent = "Save changes";
    saveBtn.disabled = true;
    const dirtyNote = document.createElement("span");
    dirtyNote.className = "dirty-note";
    dirtyNote.hidden = true;
    dirtyNote.textContent = "Unsaved changes";
    const spacer = document.createElement("span");
    spacer.className = "spacer";
    actions.append(saveBtn, dirtyNote, spacer);
    let dirty = false;
    return {
      form, actions, saveBtn,
      markDirty() {
        dirty = true;
        dirtyEditors.add(key);
        saveBtn.disabled = false;
        saveBtn.classList.add("dirty");
        dirtyNote.hidden = false;
      },
      isDirty: () => dirty,
      finish(section) {
        dirtyEditors.delete(key);
        openEditorKey = null;
        renderList(section);
        renderFeatured();
      }
    };
  }

  /* ---------------- Story / person editor ---------------- */
  function storyEditor(item, section) {
    const key = section + ":" + item.id;
    const isPerson = item.pillar === "people";
    const shell = editorShell(key, (item.added ? "Edit added " : "Edit ") + (isPerson ? "person" : "story"));
    const form = shell.form;
    const touched = new Set();
    const touch = field => () => { touched.add(field); shell.markDirty(); };

    const title = textField(isPerson ? "Name" : "Title", item.title);
    const dek = textField("Dek (the one-line summary)", item.dek);
    title.input.addEventListener("input", touch("title"));
    dek.input.addEventListener("input", touch("dek"));
    form.append(title.el, dek.el);

    // Topic / place / countries: editable for every story and person.
    // (People stay in the People topic; stories pick among the other seven.)
    let pillarSel = null;
    const row = document.createElement("div");
    row.className = "row2";
    if (isPerson) {
      const fixed = textField("Topic", "People");
      fixed.input.disabled = true;
      row.appendChild(fixed.el);
    } else {
      pillarSel = selectField("Topic", pillarOptions(false), item.pillar);
      pillarSel.input.addEventListener("change", touch("pillar"));
      row.appendChild(pillarSel.el);
    }
    const sitePick = sitePicker(item.site, touch("site"));
    row.appendChild(sitePick.el);
    form.appendChild(row);
    const countryPick = countryPicker(item.countries, touch("countries"));
    form.appendChild(countryPick.el);

    const body = richField("Body", item.bodyHtml, {
      tall: true, placeholder: "Write the story…",
      hint: "Blank line between paragraphs. Select text, then Bold, Italic, or Link."
    });
    body.onChange(touch("bodyHtml"));
    form.appendChild(body.el);

    const photo = photoField(item.photoUrl);
    photo.onChange(touch("photoUrl"));
    form.appendChild(photo.el);

    const caption = richField("Photo caption", item.photoCaptionHtml, {
      placeholder: "Caption and photo credit…",
      hint: item.photoUrl ? "" : "Shown under the photo once one is uploaded."
    });
    caption.onChange(touch("photoCaptionHtml"));
    form.appendChild(caption.el);

    // Hide / restore (base items) and delete / reset.
    let hidden = item.hidden;
    if (!item.added) {
      const hideBtn = document.createElement("button");
      hideBtn.type = "button";
      hideBtn.className = hidden ? "ghost-btn" : "danger-btn";
      hideBtn.textContent = hidden ? "Restore (show on site)" : "Hide from site";
      hideBtn.addEventListener("click", () => {
        hidden = !hidden;
        hideBtn.textContent = hidden ? "Restore (show on site)" : "Hide from site";
        hideBtn.className = hidden ? "ghost-btn" : "danger-btn";
        touch("hidden")();
      });
      shell.actions.appendChild(hideBtn);

      if (item.edited) {
        const resetBtn = document.createElement("button");
        resetBtn.type = "button";
        resetBtn.className = "ghost-btn";
        resetBtn.textContent = "Reset to original";
        resetBtn.addEventListener("click", async () => {
          if (!confirm("Throw away all edits to “" + item.title + "” and restore the original?")) return;
          delete content.stories[item.id];
          if (await saveContent("Restored the original.")) shell.finish(section);
          else renderList(section);
        });
        shell.actions.appendChild(resetBtn);
      }
    } else {
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "danger-btn";
      delBtn.textContent = "Delete permanently";
      delBtn.addEventListener("click", async () => {
        if (!confirm("Delete “" + item.title + "” for good? This cannot be undone.")) return;
        content.addedStories = content.addedStories.filter(a => a.id !== item.id);
        if (content.featured) content.featured = content.featured.filter(id => id !== item.id);
        if (featuredDraft) featuredDraft = featuredDraft.filter(id => id !== item.id);
        if (await saveContent("Deleted.")) shell.finish(section);
        else renderList(section);
      });
      shell.actions.appendChild(delBtn);
    }
    form.appendChild(shell.actions);

    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (!title.get()) { toast("Give it a " + (isPerson ? "name" : "title") + " first.", true); title.input.focus(); return; }
      if (!sitePick.valid()) { toast("Give the new place a name first.", true); return; }
      shell.saveBtn.disabled = true;
      absorbNew(sitePick, countryPick);
      if (item.added) {
        const entry = content.addedStories.find(a => a.id === item.id);
        if (entry) {
          entry.title = title.get();
          entry.dek = dek.get();
          entry.bodyHtml = body.getHtml();
          entry.photoUrl = photo.getUrl();
          entry.photoCaptionHtml = caption.getHtml();
          if (pillarSel) entry.pillar = pillarSel.get();
          entry.site = sitePick.get();
          entry.countries = countryPick.get();
        }
      } else {
        // Write only fields the editor actually touched, and drop any that
        // are back to the base value — the overlay stays a pure diff.
        const base = item.base;
        const baseValues = {
          title: base.title, dek: base.dek || "", bodyHtml: baseBodyHtml(base),
          photoUrl: baseStoryPhotoUrl(base), photoCaptionHtml: baseStoryCaptionHtml(base),
          pillar: base.pillar, site: base.site, countries: base.countries || []
        };
        const values = {
          title: title.get(), dek: dek.get(), bodyHtml: body.getHtml(),
          photoUrl: photo.getUrl(), photoCaptionHtml: caption.getHtml(),
          pillar: pillarSel ? pillarSel.get() : base.pillar,
          site: sitePick.get(), countries: countryPick.get()
        };
        const same = (a, b) => Array.isArray(a) && Array.isArray(b)
          ? a.length === b.length && a.every((v, i) => v === b[i]) : a === b;
        const override = Object.assign({}, content.stories[item.id]);
        for (const field of touched) {
          if (field === "hidden") {
            if (hidden) override.hidden = true; else delete override.hidden;
          } else if (same(values[field], baseValues[field])) {
            delete override[field];
          } else {
            override[field] = values[field];
          }
        }
        if (Object.keys(override).length) content.stories[item.id] = override;
        else delete content.stories[item.id];
      }
      if (await saveContent("Saved “" + title.get() + "”.")) shell.finish(section);
      else { shell.saveBtn.disabled = false; }
    });
    return form;
  }

  /* ---------------- Restaurant editor ---------------- */
  function eatEditor(item, section) {
    const key = section + ":" + item.id;
    const shell = editorShell(key, item.added ? "Edit added restaurant" : "Edit restaurant");
    const form = shell.form;
    const touched = new Set();
    const touch = field => () => { touched.add(field); shell.markDirty(); };

    const name = textField("Name", item.name);
    name.input.addEventListener("input", touch("name"));
    form.appendChild(name.el);

    // Country / continent / kind / county / city / address: editable for
    // every restaurant. County is free text (with suggestions) so a new
    // county can be typed straight in.
    const country = textField("Country / cuisine", item.country, { placeholder: "e.g. Ethiopia" });
    const continent = selectField("Continent", CONTINENTS.map(c => [c, c]),
      CONTINENTS.includes(item.continent) ? item.continent : "Asia");
    const kind = selectField("Kind", EAT_KINDS.map(k => [k, k]),
      EAT_KINDS.includes(item.kind) ? item.kind : "Restaurant");
    const address = textField("Address", item.address, { placeholder: "123 Main St, Salt Lake City" });
    const city = textField("City", item.city);
    const county = textField("County", item.county, { placeholder: "e.g. Salt Lake County" });
    county.input.setAttribute("list", "eat-county-suggestions");
    if (!document.getElementById("eat-county-suggestions")) {
      const dl = document.createElement("datalist");
      dl.id = "eat-county-suggestions";
      dl.innerHTML = eatCounties.map(c => '<option value="' + esc(c) + '">').join("");
      document.body.appendChild(dl);
    }
    [country, address, city, county].forEach(f => f.input.addEventListener("input", touch("extra")));
    [continent, kind].forEach(f => f.input.addEventListener("change", touch("extra")));
    const row1 = document.createElement("div"); row1.className = "row3";
    row1.append(country.el, continent.el, kind.el);
    const row2 = document.createElement("div"); row2.className = "row3";
    row2.append(address.el, city.el, county.el);
    form.append(row1, row2);
    const extra = { country, continent, kind, address, city, county };

    const note = richField("Note", item.noteHtml, {
      placeholder: "What makes this place worth the trip?",
      hint: "Select text, then Bold, Italic, or Link."
    });
    note.onChange(touch("noteHtml"));
    form.appendChild(note.el);

    const photo = photoField(item.photoUrl);
    photo.onChange(touch("photoUrl"));
    form.appendChild(photo.el);

    // Base eats get a generated dish caption on the site; an empty caption
    // field here means "keep the generated one".
    const dish = item.base && item.base.photo && eatCredits[item.base.photo]
      ? eatCredits[item.base.photo].dish : null;
    const caption = richField("Photo caption", item.photoCaptionHtml, {
      placeholder: dish ? "Leave empty for the site's caption." : "Caption and photo credit…",
      hint: dish && !item.photoCaptionHtml
        ? "Site currently prints: “Shown: " + dish + " — a classic of the cuisine, not this kitchen's plate.” Type here to replace it."
        : ""
    });
    caption.onChange(touch("photoCaptionHtml"));
    form.appendChild(caption.el);

    let hidden = item.hidden;
    if (!item.added) {
      const hideBtn = document.createElement("button");
      hideBtn.type = "button";
      hideBtn.className = hidden ? "ghost-btn" : "danger-btn";
      hideBtn.textContent = hidden ? "Restore (show on site)" : "Hide from site";
      hideBtn.addEventListener("click", () => {
        hidden = !hidden;
        hideBtn.textContent = hidden ? "Restore (show on site)" : "Hide from site";
        hideBtn.className = hidden ? "ghost-btn" : "danger-btn";
        touch("hidden")();
      });
      shell.actions.appendChild(hideBtn);

      if (item.edited) {
        const resetBtn = document.createElement("button");
        resetBtn.type = "button";
        resetBtn.className = "ghost-btn";
        resetBtn.textContent = "Reset to original";
        resetBtn.addEventListener("click", async () => {
          if (!confirm("Throw away all edits to “" + item.name + "” and restore the original?")) return;
          delete content.eats[item.id];
          if (await saveContent("Restored the original.")) shell.finish(section);
          else renderList(section);
        });
        shell.actions.appendChild(resetBtn);
      }
    } else {
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "danger-btn";
      delBtn.textContent = "Delete permanently";
      delBtn.addEventListener("click", async () => {
        if (!confirm("Delete “" + item.name + "” for good? This cannot be undone.")) return;
        content.addedEats = content.addedEats.filter(a => a.id !== item.id);
        if (await saveContent("Deleted.")) shell.finish(section);
        else renderList(section);
      });
      shell.actions.appendChild(delBtn);
    }
    form.appendChild(shell.actions);

    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (!name.get()) { toast("Give the place a name first.", true); name.input.focus(); return; }
      shell.saveBtn.disabled = true;
      if (item.added) {
        const entry = content.addedEats.find(a => a.id === item.id);
        if (entry) {
          entry.name = name.get();
          entry.noteHtml = note.getHtml();
          entry.photoUrl = photo.getUrl();
          entry.photoCaptionHtml = caption.getHtml();
          entry.country = extra.country.get();
          entry.countryGroup = extra.country.get();
          entry.continent = extra.continent.get();
          entry.kind = extra.kind.get();
          entry.address = extra.address.get();
          entry.city = extra.city.get();
          entry.county = extra.county.get();
        }
      } else {
        const base = item.base;
        const baseValues = {
          name: base.name, noteHtml: baseEatNoteHtml(base),
          photoUrl: baseEatPhotoUrl(base), photoCaptionHtml: "",
          country: base.country || "", countryGroup: base.countryGroup || "",
          continent: base.continent || "", kind: base.kind || "",
          address: base.address || "", city: base.city || "", county: base.county || ""
        };
        const values = {
          name: name.get(), noteHtml: note.getHtml(),
          photoUrl: photo.getUrl(), photoCaptionHtml: caption.getHtml(),
          country: extra.country.get(), countryGroup: extra.country.get(),
          continent: extra.continent.get(), kind: extra.kind.get(),
          address: extra.address.get(), city: extra.city.get(), county: extra.county.get()
        };
        const override = Object.assign({}, content.eats[item.id]);
        for (const field of touched) {
          if (field === "hidden") {
            if (hidden) override.hidden = true; else delete override.hidden;
          } else if (field === "extra") {
            for (const f of ["country", "countryGroup", "continent", "kind", "address", "city", "county"]) {
              if (values[f] === baseValues[f]) delete override[f];
              else override[f] = values[f];
            }
          } else if (values[field] === baseValues[field]) {
            delete override[field];
          } else {
            override[field] = values[field];
          }
        }
        if (Object.keys(override).length) content.eats[item.id] = override;
        else delete content.eats[item.id];
      }
      if (await saveContent("Saved “" + name.get() + "”.")) shell.finish(section);
      else { shell.saveBtn.disabled = false; }
    });
    return form;
  }

  /* ---------------- Add forms ---------------- */
  function addStoryForm(section) {
    const isPerson = section === "people";
    const form = document.createElement("form");
    form.className = "add-card";
    form.innerHTML = "<h3>" + (isPerson ? "Add a person" : "Add a story") + "</h3>";

    const title = textField(isPerson ? "Name" : "Title", "", {
      placeholder: isPerson ? "e.g. Jane Doe" : "e.g. The Night Train to …"
    });
    const dek = textField("Dek (the one-line summary)", "");
    form.append(title.el, dek.el);

    const row = document.createElement("div");
    row.className = "row2";
    let pillarSel = null;
    if (isPerson) {
      const fixed = textField("Topic", "People");
      fixed.input.disabled = true;
      row.appendChild(fixed.el);
    } else {
      pillarSel = selectField("Topic", pillarOptions(false), "civic");
      row.appendChild(pillarSel.el);
    }
    const sitePick = sitePicker(sites.length ? sites[0].id : "", () => {});
    row.appendChild(sitePick.el);
    form.appendChild(row);

    const countryPick = countryPicker([], () => {});
    form.appendChild(countryPick.el);

    const body = richField("Body", "", {
      tall: true, placeholder: "Write the story…",
      hint: "Blank line between paragraphs. Select text, then Bold, Italic, or Link."
    });
    form.appendChild(body.el);

    const photo = photoField("");
    form.appendChild(photo.el);
    const caption = richField("Photo caption", "", { placeholder: "Caption and photo credit…" });
    form.appendChild(caption.el);

    const actions = document.createElement("div");
    actions.className = "editor-actions";
    const submit = document.createElement("button");
    submit.type = "submit";
    submit.className = "primary-btn";
    submit.textContent = isPerson ? "Add person" : "Add story";
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "ghost-btn";
    cancel.textContent = "Cancel";
    cancel.addEventListener("click", () => { $("#add-" + section).hidden = true; });
    actions.append(submit, cancel);
    form.appendChild(actions);

    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (!title.get()) { toast("Give it a " + (isPerson ? "name" : "title") + " first.", true); title.input.focus(); return; }
      if (!sitePick.valid()) { toast("Give the new place a name first.", true); return; }
      submit.disabled = true;
      absorbNew(sitePick, countryPick);
      const taken = new Set(mergedStories().map(s => s.id));
      const entry = {
        id: uniqueId(slugify(title.get()), taken),
        pillar: isPerson ? "people" : pillarSel.get(),
        site: sitePick.get(),
        countries: countryPick.get(),
        title: title.get(),
        dek: dek.get(),
        bodyHtml: body.getHtml(),
        photoUrl: photo.getUrl(),
        photoCaptionHtml: caption.getHtml()
      };
      content.addedStories.push(entry);
      if (await saveContent("Added “" + entry.title + "”.")) {
        $("#add-" + section).hidden = true;
        $("#add-" + section).innerHTML = "";
        renderList(section);
        renderFeatured();
      } else {
        content.addedStories = content.addedStories.filter(a => a.id !== entry.id);
        submit.disabled = false;
      }
    });
    return form;
  }

  function addEatForm() {
    const section = "restaurants";
    const form = document.createElement("form");
    form.className = "add-card";
    form.innerHTML = "<h3>Add a restaurant</h3>";

    const name = textField("Name", "", { placeholder: "e.g. Mahider Ethiopian Restaurant & Market" });
    form.appendChild(name.el);

    const country = textField("Country / cuisine", "", { placeholder: "e.g. Ethiopia" });
    const continent = selectField("Continent", CONTINENTS.map(c => [c, c]), "Asia");
    const kind = selectField("Kind", EAT_KINDS.map(k => [k, k]), "Restaurant");
    const row1 = document.createElement("div"); row1.className = "row3";
    row1.append(country.el, continent.el, kind.el);
    form.appendChild(row1);

    const address = textField("Address", "", { placeholder: "123 Main St, Salt Lake City" });
    const city = textField("City", "");
    const county = textField("County", eatCounties[0] || "", { placeholder: "e.g. Salt Lake County" });
    const row2 = document.createElement("div"); row2.className = "row3";
    row2.append(address.el, city.el, county.el);
    form.appendChild(row2);

    const note = richField("Note", "", {
      placeholder: "What makes this place worth the trip?",
      hint: "Select text, then Bold, Italic, or Link."
    });
    form.appendChild(note.el);

    const photo = photoField("");
    form.appendChild(photo.el);
    const caption = richField("Photo caption", "", { placeholder: "Caption and photo credit…" });
    form.appendChild(caption.el);

    const actions = document.createElement("div");
    actions.className = "editor-actions";
    const submit = document.createElement("button");
    submit.type = "submit";
    submit.className = "primary-btn";
    submit.textContent = "Add restaurant";
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "ghost-btn";
    cancel.textContent = "Cancel";
    cancel.addEventListener("click", () => { $("#add-" + section).hidden = true; });
    actions.append(submit, cancel);
    form.appendChild(actions);

    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (!name.get()) { toast("Give the place a name first.", true); name.input.focus(); return; }
      submit.disabled = true;
      const taken = new Set(mergedEats().map(x => x.id));
      const entry = {
        id: uniqueId(slugify(name.get()), taken),
        name: name.get(),
        country: country.get(),
        countryGroup: country.get(), // grouping label defaults to the country
        continent: continent.get(),
        kind: kind.get(),
        address: address.get(),
        city: city.get(),
        county: county.get(),
        noteHtml: note.getHtml(),
        photoUrl: photo.getUrl(),
        photoCaptionHtml: caption.getHtml()
      };
      content.addedEats.push(entry);
      if (await saveContent("Added “" + entry.name + "”.")) {
        $("#add-" + section).hidden = true;
        $("#add-" + section).innerHTML = "";
        renderList(section);
      } else {
        content.addedEats = content.addedEats.filter(a => a.id !== entry.id);
        submit.disabled = false;
      }
    });
    return form;
  }

  $$("[data-add-toggle]").forEach(btn => {
    btn.addEventListener("click", () => {
      const section = btn.dataset.addToggle;
      const slot = $("#add-" + section);
      if (!slot.hidden) { slot.hidden = true; return; }
      slot.innerHTML = "";
      slot.appendChild(section === "restaurants" ? addEatForm() : addStoryForm(section));
      slot.hidden = false;
      const first = $("input", slot);
      if (first) first.focus();
    });
  });

  /* ---------------- Boot ---------------- */
  (async () => {
    try {
      const me = await api("/api/admin/me");
      if (me && me.ok) {
        csrf = me.csrf || null;
        await enterApp();
        return;
      }
    } catch (e) {
      /* 401 (not logged in) or API not deployed yet — show the login form. */
    }
    showLogin();
  })();
})();
