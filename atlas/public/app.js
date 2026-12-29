/* Beehive Diplomacy — interactive map */
(async () => {
  // ---------- Analytics beacon (no cookies; once per pageview + SPA opens) ----------
  let lastTracked = "";
  function track(path) {
    if (!path || path === lastTracked) return;
    lastTracked = path;
    const payload = JSON.stringify({ path, referrer: document.referrer });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon("/api/track", new Blob([payload], { type: "application/json" }))) return;
      throw new Error("beacon unavailable");
    } catch {
      fetch("/api/track", { method: "POST", headers: { "content-type": "application/json" }, body: payload, keepalive: true }).catch(() => {});
    }
  }
  // A hash deep link (#/story/… style routes are #story/…) counts as that page, not "/".
  const initialPath = /^#(story|country|site)\//.test(location.hash) || location.hash === "#world"
    ? "/" + location.hash.slice(1) : location.pathname;
  if (document.readyState === "complete") track(initialPath);
  else window.addEventListener("load", () => track(initialPath), { once: true });

  // ---------- Admin overrides (GET /api/content; failure = render as built) ----------
  // The overlay carries the real photos/captions, so wait for it: a cold
  // /api/content can take well over a second, and giving up early renders
  // the built-in fallback photos with "not this kitchen's plate" captions.
  // Static page content is already visible while this resolves. One retry
  // on a fast failure; if the network is truly down, fall back to the last
  // overlay this browser saw (sessionStorage) rather than the built-ins.
  const mapData = Promise.all([d3.json("/data/utah.json"), d3.json("/data/world-50m.json")]);
  mapData.catch(() => {}); // real handler attaches below; avoid an unhandled rejection meanwhile
  const overrides = await (async () => {
    const deadline = Date.now() + 8000;
    for (let attempt = 0; attempt < 2; attempt++) {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), Math.max(0, deadline - Date.now()));
      try {
        const r = await fetch("/api/content", { signal: ctl.signal });
        if (!r.ok) throw new Error(r.status);
        const j = await r.json();
        if (!j || typeof j !== "object") throw new Error("bad content");
        try { sessionStorage.setItem("bd-content", JSON.stringify(j)); } catch {}
        return j;
      } catch {
        if (Date.now() >= deadline) break;
        await new Promise(res => setTimeout(res, 300));
      } finally { clearTimeout(timer); }
    }
    try {
      const cached = JSON.parse(sessionStorage.getItem("bd-content") || "null");
      return cached && typeof cached === "object" ? cached : null;
    } catch { return null; }
  })();

  const { pillars, sites, countries, timeline, threads } = BD;
  // Admin-created places/countries join the built-in records (ids that
  // collide with built-ins are ignored), so map pins, filters, drawer,
  // search, and stats treat them like any other place/country.
  const num = (v, lo, hi) => typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi ? v : null;
  for (const s of (overrides && Array.isArray(overrides.sites) ? overrides.sites : [])) {
    if (!s || typeof s.id !== "string" || sites.some(x => x.id === s.id) || !str0(s.name)) continue;
    const lon = num(s.lon, -180, 180), lat = num(s.lat, -90, 90);
    if (lon === null || lat === null) continue;
    sites.push({ id: s.id, name: s.name, label: str0(s.label) || s.name,
      place: str0(s.place) || str0(s.county) || "Utah", lon, lat });
  }
  for (const c of (overrides && Array.isArray(overrides.countries) ? overrides.countries : [])) {
    if (!c || typeof c.id !== "string" || countries[c.id] || !str0(c.name)) continue;
    const point = Array.isArray(c.point) && num(c.point[0], -180, 180) !== null && num(c.point[1], -90, 90) !== null
      ? [c.point[0], c.point[1]] : null;
    countries[c.id] = { name: c.name, flag: str0(c.flag) || "🌐", point,
      summary: "", ties: [], sources: [] };
  }
  function str0(v) { return typeof v === "string" && v ? v : undefined; }
  const siteIds = new Set(sites.map(s => s.id));
  const str = v => typeof v === "string" && v ? v : undefined;
  let stories = [];
  {
    const ov = (overrides && overrides.stories) || {};
    const seen = new Set();
    for (const s of BD.stories) {
      const o = ov[s.id] || {};
      if (o.hidden) continue;
      seen.add(s.id);
      stories.push({ ...s,
        pillar: pillars[o.pillar] ? o.pillar : s.pillar,
        site: siteIds.has(o.site) ? o.site : s.site,
        countries: Array.isArray(o.countries) ? o.countries.filter(c => countries[c]) : s.countries,
        title: str(o.title) || s.title, dek: str(o.dek) || s.dek,
        _bodyHtml: str(o.bodyHtml), _photoUrl: str(o.photoUrl), _photoCaptionHtml: str(o.photoCaptionHtml) });
    }
    for (const a of (overrides && Array.isArray(overrides.addedStories) ? overrides.addedStories : [])) {
      if (!a || !str(a.id) || seen.has(a.id) || !pillars[a.pillar] || !siteIds.has(a.site)) continue;
      seen.add(a.id);
      stories.push({ id: a.id, pillar: a.pillar, site: a.site,
        countries: Array.isArray(a.countries) ? a.countries.filter(c => countries[c]) : [],
        title: str(a.title) || "", dek: str(a.dek) || "", body: [], sources: [],
        _bodyHtml: str(a.bodyHtml), _photoUrl: str(a.photoUrl), _photoCaptionHtml: str(a.photoCaptionHtml) });
    }
  }
  const UTAH = [-111.9, 40.7];
  const {features,portraits} = EDITION_IMAGES;
  const SITE_TITLE = "Beehive Diplomacy — Utah in the World";
  const $ = s => document.querySelector(s);
  const svg = d3.select("#map");
  const tooltip = $("#tooltip");
  const panel = $("#panel");
  const speed = n => matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : n;
  for (const [id,step] of [["in",1.8],["out",1/1.8]]) {
    $("#zoom-"+id).onclick = () => {
      if(!zoom)return;
      svg.interrupt().transition().duration(speed(320)).call(zoom.scaleBy,step);
      setZoomState(null);
    };
  }
  const touch = matchMedia("(hover: none), (pointer: coarse)").matches;
  const narrow = () => innerWidth < 760;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slugify = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  // ---------- Indexes ----------
  const siteById = Object.fromEntries(sites.map(s => [s.id, s]));
  const storyById = Object.fromEntries(stories.map(s => [s.id, s]));
  Object.entries(countries).forEach(([id, c]) => { c.id = id; c.slug = slugify(c.name); });
  const countryBySlug = Object.fromEntries(Object.values(countries).map(c => [c.slug, c.id]));
  const storiesBySite = d3.group(stories, s => s.site);
  const storiesByCountry = new Map();
  stories.forEach(s => s.countries.forEach(c => {
    if (!storiesByCountry.has(c)) storiesByCountry.set(c, []);
    storiesByCountry.get(c).push(s);
  }));
  const siteCountries = id => [...new Set((storiesBySite.get(id) || []).flatMap(s => s.countries))].filter(c => countries[c]);
  const isPerson = s => s.pillar === "people";
  threads.people.ids = [...new Set(stories.filter(isPerson).flatMap(s => s.countries))];
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const pillarColor = p => pillars[p].color;

  // ---------- State ----------
  // pillar: "" means every topic; otherwise only that topic's places and countries show on the map.
  const state = { mode: "world", pillar: "", thread: "", selected: null, hover: null };
  let worldFeatures, utahGeo, countryCentroid = {}, pendingMap;
  const controls=document.querySelectorAll(".map-bar button,.mag button");
  controls.forEach(b=>b.disabled=true);
  let proj, zoomT = d3.zoomIdentity, zoom, gZoom, gOverlay;

  const matches = s => !state.pillar || s.pillar === state.pillar;
  const activeStories = list => list.filter(matches);
  // A place's color: the topic being shown, or else its most common topic
  const sitePillar = id => {
    const list = storiesBySite.get(id) || [];
    if (state.pillar && list.some(s => s.pillar === state.pillar)) return state.pillar;
    return d3.greatest(d3.rollups(list, v => v.length, s => s.pillar), d => d[1])?.[0] || "gov";
  };

  // ---------- Header bits ----------
  // Featured stories, in Alexander's order. Title and dek come from the story itself.
  // An admin featured list (non-null) replaces these ids, in order, skipping
  // hidden/missing stories; its kicker is derived from place + country names.
  const DEFAULT_FEATURED = [
    ["asia-campus", "Salt Lake City · South Korea"],
    ["choir", "Temple Square · Russia"],
    ["morocco", "Draper · Morocco"],
    ["phalaropes", "Great Salt Lake · Argentina, Bolivia, and Chile"],
    ["pacific", "West Valley · Tonga"]
  ];
  const kickerFor = st => {
    const names = st.countries.filter(c => countries[c]).map(c => countries[c].name);
    return siteById[st.site].place + (names.length ? " · " + names.join(", ") : "");
  };
  let FEATURED = DEFAULT_FEATURED.filter(([id]) => storyById[id]);
  if (overrides && Array.isArray(overrides.featured)) {
    const picked = [...new Set(overrides.featured)].filter(id => storyById[id])
      .map(id => [id, kickerFor(storyById[id])]);
    if (picked.length) FEATURED = picked;
  }
  // A story's picture: admin photoUrl wins over the built feature/portrait photo.
  const thumb = st => st._photoUrl
    ? `<img src="${esc(st._photoUrl)}" alt="" loading="lazy">`
    : features[st.id] ? `<img src="/features/${features[st.id].file}" alt="" loading="lazy">` : "";
  function renderFeatures() {
    $("#picks").innerHTML=FEATURED.map(([id,kicker])=>{const st=storyById[id],img=thumb(st),pic=img?`<span class="picture">${img.replace('alt=""',`alt="${esc(features[id]?.alt||st.title)}"`)}</span>`:"";
      return `<article class="dispatch"><button class="dispatch-main${pic?"":" no-photo"}" data-story="${id}">${pic}<span class="dateline">${esc(kicker)}</span><strong>${esc(st.title)}</strong><span class="intro">${esc(st.dek)}</span></button><button class="dispatch-map" data-show-place="${st.site}">Show this place on the map ↓</button></article>`}).join("");
    wire($("#picks"));
  }
  function photo(id){
    const st=storyById[id];
    if(st?._photoUrl){
      const cap=st._photoCaptionHtml?`<figcaption>${st._photoCaptionHtml}</figcaption>`:"";
      return `<figure class="story-photo${isPerson(st)?" portrait":""}"><img src="${esc(st._photoUrl)}" alt="${esc(st.title)}">${cap}</figure>`;
    }
    const item=features[id]||portraits[id];
    if(!item)return st?._photoCaptionHtml?`<figure class="story-photo"><figcaption>${st._photoCaptionHtml}</figcaption></figure>`:"";
    const cap=st?._photoCaptionHtml||('<a target="_blank" rel="noopener" href="'+item.source+'">'+esc(item.credit)+'</a> · '+(item.licenseUrl?'<a href="'+item.licenseUrl+'" target="_blank" rel="noopener">'+esc(item.license)+'</a>':esc(item.license)));
    return '<figure class="story-photo'+(features[id]?'':' portrait')+'"><img src="/'+(features[id]?'features':'portraits')+'/'+item.file+'" alt="'+esc(item.alt||item.name)+'"><figcaption>'+cap+'</figcaption></figure>';
  }
  function renderStats() {
    const rows=[
      [stories.filter(s => !isPerson(s)).length, "institution stories"], [stories.filter(isPerson).length, "people profiles"],
      [sites.filter(s => storiesBySite.has(s.id)).length, "places in Utah"], [Object.keys(countries).length, "countries"]
    ];
    const html=rows.map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("");
    $("#stats").innerHTML=html; const cover=$("#cover-stats"); if(cover)cover.innerHTML=html;
  }

  function renderChips() {
    $("#pillar-chips").innerHTML = `<button class="chip" data-p="" aria-pressed="true">All topics</button>` +
      Object.entries(pillars).map(([k, p]) =>
        `<button class="chip" data-p="${k}" aria-pressed="false" title="${esc(p.desc)}"><i style="background:${p.color}"></i>${p.short}</button>`).join("");
    $("#pillar-chips").querySelectorAll(".chip").forEach(b => b.addEventListener("click", () => setPillar(state.pillar === b.dataset.p ? "" : b.dataset.p)));
    $("#thread-chips").innerHTML = `<span class="chips-label">Networks:</span>` +
      Object.entries(threads).map(([k, t]) => `<button class="chip" data-thread="${k}" aria-pressed="false" title="${esc(t.text)}">${esc(t.name)}</button>`).join("");
    $("#thread-chips").querySelectorAll(".chip").forEach(b => b.addEventListener("click", () => setThread(state.thread === b.dataset.thread ? "" : b.dataset.thread)));
  }
  function setPillar(p) {
    state.pillar = p;
    document.querySelectorAll("#pillar-chips .chip").forEach(c => c.setAttribute("aria-pressed", c.dataset.p === p));
    applyFilters();
    if(!state.selected && !state.thread) renderIntro();
    syncBanner();
  }

  // Menu: one dropdown, topics as accordions, so every story is two taps away
  function renderMenu() {
    const order = Object.keys(pillars);
    $("#menu-topics").innerHTML = order.map(k => {
      const p = pillars[k], list = stories.filter(s => s.pillar === k);
      return `<details class="menu-topic" style="--c:${p.color}"><summary><i></i>${p.name}<span>${list.length}</span></summary>
        <ul>${list.map(s => `<li><button data-story="${s.id}">${esc(s.title)}</button></li>`).join("")}</ul></details>`;
    }).join("");
    const menu = $("#menu");
    const btns = [$("#menu-btn"), $("#topics-btn")];
    const setOpen = open => {
      menu.hidden = !open;
      btns.forEach(b => b.setAttribute("aria-expanded", open));
      document.body.classList.toggle("menu-open", open);
    };
    btns.forEach(b => b.addEventListener("click", e => { e.stopPropagation(); setOpen(menu.hidden); }));
    menu.addEventListener("click", e => {
      const t = e.target.closest("[data-story], a, [data-open-feedback]");
      if (t) setOpen(false);
      if (t?.dataset.story) openStory(t.dataset.story);
    });
    document.addEventListener("click", e => { if (!menu.hidden && !menu.contains(e.target)) setOpen(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !menu.hidden) setOpen(false); });
    window.closeMenu = () => setOpen(false);
  }

  // ---------- Map setup ----------
  function size() { const r = svg.node().getBoundingClientRect(); return [r.width, r.height]; }

  function render() {
    hidePop();
    svg.interrupt().property("__zoom", d3.zoomIdentity).selectAll("*").remove();
    const [w, h] = size();
    svg.attr("viewBox", `0 0 ${w} ${h}`);
    svg.append("rect").attr("class", "bg").attr("width", w).attr("height", h);
    gZoom = svg.append("g");
    gOverlay = svg.append("g").attr("class", "overlay");
    zoomT = d3.zoomIdentity;
    if(!utahGeo)return;
    if (state.mode === "utah") renderUtah(w, h); else renderWorld(w, h);
    applyFilters();
    if (state.selected) { renderSelection(); if(state.selected.type==="country")drawArcs([...new Set([...threadIds(),state.selected.id])],state.selected.id); else drawRays(siteById[state.selected.id]); }
    else if (state.thread && state.mode === "world") renderThreadPanel();
    else renderIntro();
  }

  // ---------- Utah view ----------
  const hexPts = r => d3.range(6).map(i => { const a = Math.PI / 3 * i - Math.PI / 2; return [r * Math.cos(a), r * Math.sin(a)]; });
  const radius = d => (narrow() ? 0.72 : 1) * (6 + 2.6 * Math.sqrt((storiesBySite.get(d.id) || []).length));

  function renderUtah(w, h) {
    const pad = narrow() ? 22 : Math.max(60, Math.min(w, h) * 0.1);
    proj = d3.geoConicConformal().parallels([38, 41.5]).rotate([111.6, 0])
      .fitExtent([[pad, pad * 0.75], [w - pad, h - pad * 0.75]], utahGeo.state);
    const path = d3.geoPath(proj);

    gZoom.append("path").datum(utahGeo.state).attr("class", "utah-state").attr("d", path).attr("vector-effect", "non-scaling-stroke");
    gZoom.append("g").selectAll("path").data(utahGeo.counties).join("path").attr("class", "county").attr("d", path).attr("vector-effect", "non-scaling-stroke");

    const siteData = sites.filter(s => storiesBySite.has(s.id))
      .sort((a, b) => (storiesBySite.get(a.id).length) - (storiesBySite.get(b.id).length));
    const g = gZoom.append("g").selectAll("g.site").data(siteData, d => d.id).join("g")
      .attr("class", "site").attr("tabindex", 0).attr("role", "button")
      .attr("aria-label", d => `${d.name}, ${d.place}: ${storiesBySite.get(d.id).length} stories`)
      .attr("transform", d => `translate(${proj([d.lon, d.lat])})`);
    const inner = g.append("g").attr("class", "marker");
    inner.append("circle").attr("class", "hit").attr("r", d => radius(d) + (touch ? 10 : 6));
    inner.append("circle").attr("class", "halo").attr("r", d => radius(d) + 4);
    inner.append("path").attr("class", "hex").attr("d", d => "M" + hexPts(radius(d)).join("L") + "Z");
    const leftIds = new Set(["promontory", "white-mesa", "midway", "park-city", "grantsville", "garland"]);
    inner.append("text").attr("class", "site-label")
      .attr("text-anchor", d => (leftIds.has(d.id) || proj([d.lon, d.lat])[0] > w * 0.7) ? "end" : "start")
      .attr("x", function (d) { return (d3.select(this).attr("text-anchor") === "end" ? -1 : 1) * (radius(d) + 5); })
      .attr("y", 4).text(d => d.label || d.name.replace(/ \(.+\)/, ""));
    colorSites();

    if (!touch) g.on("mouseenter", (e, d) => hoverSite(d, e)).on("mousemove", e => moveTip(e)).on("mouseleave", () => hoverSite(null));
    g.on("focus", (e, d) => { if (!touch) hoverSite(d, e); }).on("blur", () => hoverSite(null))
      .on("click", (e, d) => { e.stopPropagation(); clickSite(d, e); })
      .on("keydown", (e, d) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select("site", d.id); } });

    zoom = d3.zoom().scaleExtent([1, 128]).translateExtent([[-w, -h], [2 * w, 2 * h]])
      .on("zoom", e => {
        zoomT = e.transform;
        if (e.sourceEvent) { hidePop(); setZoomState(null); }
        gZoom.attr("transform", zoomT);
        gZoom.selectAll(".marker").attr("transform", `scale(${1 / zoomT.k})`);
        updateLabels();
        if (state.hover) drawRays(state.hover);
        else if (state.selected?.type === "site") drawRays(siteById[state.selected.id]);
      });
    svg.call(zoom).on("dblclick.zoom", null);
    svg.on("click", () => { hidePop(); if (state.selected) clearSelection(); });
    updateLabels();
    $("#legend").innerHTML = `<div class="row"><svg width="14" height="14" viewBox="-7 -7 14 14"><path d="M${hexPts(6).join("L")}Z" fill="var(--honey)"/></svg> Bigger hexagon = more stories</div><div class="row wide">Dotted rays point to the countries a place reaches</div>`;
    markActive();
  }
  function colorSites() {
    gZoom?.selectAll(".site .hex").attr("fill", d => pillarColor(sitePillar(d.id)));
    gZoom?.selectAll(".site .halo").attr("stroke", d => pillarColor(sitePillar(d.id)));
  }

  function updateLabels() {
    const outlying = ["white-mesa", "topaz", "dugway", "spor", "hill-afb", "usu", "millard", "promontory", "park-city", "ephraim", "spanish-fork", "midway", "gsl", "cedar-city", "hurricane-mesa", "winter-quarters", "helper", "sunnyside", "castle-gate"];
    const threshold = narrow() ? 4 : 2.6;
    const labels = gZoom.selectAll(".site:not(.off) .site-label").style("display", d =>
      zoomT.k >= threshold || (!narrow() && outlying.includes(d.id)) || (narrow() && zoomT.k >= 1.6 && outlying.includes(d.id)) || (state.pillar && zoomT.k >= 1.4) ? null : "none");
    const shown = [];
    labels.filter(function () { return this.style.display !== "none"; }).nodes()
      .sort((a, b) => storiesBySite.get(d3.select(b).datum().id).length - storiesBySite.get(d3.select(a).datum().id).length)
      .forEach(n => {
        const r = n.getBoundingClientRect();
        if (shown.some(q => r.left < q.right + 2 && r.right > q.left - 2 && r.top < q.bottom && r.bottom > q.top)) n.style.display = "none";
        else shown.push(r);
      });
  }

  function zoomTo(bounds) {
    const [w, h] = size();
    const [[x0, y0], [x1, y1]] = bounds.map(p => proj(p));
    const k = Math.min(128, 0.85 / Math.max(Math.abs(x1 - x0) / w, Math.abs(y1 - y0) / h));
    const t = d3.zoomIdentity.translate(w / 2, h / 2).scale(k).translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
    svg.transition().duration(speed(750)).call(zoom.transform, t);
  }
  function setZoomState(which) {
    document.querySelectorAll("[data-zoom]").forEach(b => b.setAttribute("aria-pressed", b.dataset.zoom === which));
  }

  // Taps in crowded areas: offer a list of the nearby places instead of guessing.
  function clickSite(d, e) {
    const p = zoomT.apply(proj([d.lon, d.lat]));
    const near = sites.filter(s => storiesBySite.has(s.id) && activeStories(storiesBySite.get(s.id)).length).filter(s => {
      const q = zoomT.apply(proj([s.lon, s.lat]));
      return Math.hypot(q[0] - p[0], q[1] - p[1]) < (touch ? 26 : 12);
    });
    if (near.length > 6 && zoomT.k<127.9) { hidePop(); svg.transition().duration(speed(650)).call(zoom.scaleBy, Math.min(4, 128 / zoomT.k), p); }
    else if (near.length > 1) showChooser(near, e);
    else select("site", d.id);
  }
  function showChooser(list, ev) {
    hideTip();
    pop.innerHTML = `<button class="x" aria-label="Close">×</button><h4>${list.length} places here</h4><p class="sum">Pick one, or zoom in to separate them.</p>
      ${list.map(s => `<button class="read" data-site="${s.id}"><i style="background:${pillarColor(sitePillar(s.id))}"></i><span>${esc(s.name)}</span><b>${activeStories(storiesBySite.get(s.id)).length}</b></button>`).join("")}`;
    placePop(ev);
    pop.querySelector(".x").onclick = hidePop;
    pop.querySelectorAll("[data-site]").forEach(b => b.onclick = e => { e.stopPropagation(); hidePop(); select("site", b.dataset.site); });
  }

  // Bearing-based rays out to the countries a site reaches
  function bearing([lon1, lat1], [lon2, lat2]) {
    const r = Math.PI / 180, f1 = lat1 * r, f2 = lat2 * r, dl = (lon2 - lon1) * r;
    return Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl));
  }
  function drawRays(site) {
    gOverlay.selectAll(".rays").remove();
    if (state.mode !== "utah" || !site) return;
    const ids = [...new Set(activeStories(storiesBySite.get(site.id) || []).flatMap(s => s.countries))].filter(id => countryCentroid[id]);
    if (!ids.length) return;
    const [w, h] = size();
    const p = zoomT.apply(proj([site.lon, site.lat]));
    const c = [w / 2, h / 2];
    const R = Math.min(w, h) / 2 - 16;
    const color = pillarColor(sitePillar(site.id));
    const items = ids.map(id => {
      const th = bearing([site.lon, site.lat], countryCentroid[id]);
      const d = [Math.sin(th), -Math.cos(th)];
      const fx = p[0] - c[0], fy = p[1] - c[1];
      const b = fx * d[0] + fy * d[1];
      const disc = b * b - (fx * fx + fy * fy - R * R);
      const t = disc > 0 ? -b + Math.sqrt(disc) : 60;
      const end = [p[0] + d[0] * t, p[1] + d[1] * t];
      return { id, ang: Math.atan2(end[1] - c[1], end[0] - c[0]) };
    }).sort((a, b) => a.ang - b.ang);
    const minGap = 26 / R;
    for (let i = 1; i < items.length; i++) if (items[i].ang - items[i - 1].ang < minGap) items[i].ang = items[i - 1].ang + minGap;
    items.forEach(it => it.label = [c[0] + Math.cos(it.ang) * R, c[1] + Math.sin(it.ang) * R]);

    const g = gOverlay.append("g").attr("class", "rays");
    g.selectAll("path").data(items).join("path").attr("class", "ray").attr("stroke", color)
      .attr("d", it => `M${p}L${it.label}`);
    const lab = g.selectAll("g.lab").data(items).join("g").attr("class", "lab").attr("transform", it => `translate(${it.label})`)
      .attr("role", "button").attr("tabindex", 0).attr("aria-label", it => `Open ${countries[it.id].name}`)
      .on("click", (e, it) => { e.stopPropagation(); goCountry(it.id); });
    lab.append("circle").attr("r", 13).attr("class", "ray-dot").attr("stroke", color);
    lab.append("text").attr("class", "ray-label").attr("text-anchor", "middle").attr("dy", 5).text(it => countries[it.id].flag);
    lab.append("title").text(it => countries[it.id].name);
  }

  function hoverSite(site, e) {
    state.hover = site;
    if (!site) { hideTip(); drawRays(state.selected?.type === "site" ? siteById[state.selected.id] : null); return; }
    const list = activeStories(storiesBySite.get(site.id) || []);
    tooltip.innerHTML = `<h4>${esc(site.name)}</h4><div class="place">${esc(site.place)}</div>
      <ul>${list.slice(0, 6).map(s => `<li><i style="background:${pillarColor(s.pillar)}"></i>${esc(s.title)}</li>`).join("")}${list.length > 6 ? `<li class="more">+ ${list.length - 6} more</li>` : ""}</ul>`;
    showTip(e);
    drawRays(site);
  }

  // ---------- World view ----------
  function renderWorld(w, h) {
    proj = d3.geoNaturalEarth1().rotate([20, 0]).fitExtent([[8, 8], [w - 8, h - 8]], { type: "Sphere" });
    const path = d3.geoPath(proj);
    gZoom.append("path").datum({ type: "Sphere" }).attr("class", "sphere").attr("d", path);
    gZoom.append("path").datum(d3.geoGraticule10()).attr("class", "graticule").attr("d", path);

    const maxTies = d3.max(Object.keys(countries), id => tieCount(id));
    // Darker = more ties, in both themes
    const color = d3.scaleSequential().domain([1, maxTies]).interpolator(d3.interpolateRgb(css("--tie-lo"), css("--tie-hi")));
    const cs = gZoom.append("g").selectAll("path").data(worldFeatures).join("path")
      .attr("class", d => "country" + (countries[d.id] ? " tied" : ""))
      .attr("d", path).style("fill", d => countries[d.id] ? color(tieCount(d.id)) : null)
      .attr("vector-effect", "non-scaling-stroke")
      .attr("tabindex", d=>countries[d.id]?0:null).attr("role",d=>countries[d.id]?"button":null).attr("aria-label",d=>countries[d.id]?.name)
      .on("keydown",(e,d)=>{if(countries[d.id]&&["Enter"," "].includes(e.key)){e.preventDefault();select("country",d.id)}})
      .on("click", (e, d) => { e.stopPropagation(); if (countries[d.id]) select("country", d.id); });
    if (!touch) cs.on("mouseenter", (e, d) => countries[d.id] && hoverCountry(d.id, e)).on("mousemove", e => moveTip(e)).on("mouseleave", () => hoverCountry(null));

    // Small countries and places that aren't modern countries get a dot
    const dots = worldFeatures.filter(f => countries[f.id] && path.area(f) < (narrow() ? 10 : 30)).map(f => ({ id: f.id, ll: d3.geoCentroid(f) }))
      .concat(Object.values(countries).filter(c => c.point).map(c => ({ id: c.id, ll: c.point })));
    const is = gZoom.append("g").selectAll("circle").data(dots).join("circle")
      .attr("role","button").attr("tabindex",0).attr("aria-label", d=>countries[d.id].name).on("keydown",(e,d)=>{if([" ","Enter"].includes(e.key)){e.preventDefault();select("country",d.id)}})
      .attr("class", "island").attr("r", touch ? 6 : 5).style("fill", d => color(tieCount(d.id)))
      .attr("transform", d => `translate(${proj(d.ll)})`)
      .on("click", (e, d) => { e.stopPropagation(); select("country", d.id); });
    if (!touch) is.on("mouseenter", (e, d) => hoverCountry(d.id, e)).on("mousemove", e => moveTip(e)).on("mouseleave", () => hoverCountry(null));

    gZoom.append("g").attr("class", "arcs");
    const pin = gZoom.append("g").attr("class", "utah-pin").attr("transform", `translate(${proj(UTAH)})`);
    pin.append("circle").attr("class", "ring").attr("r", 6);
    pin.append("circle").attr("class", "core").attr("r", 4.5);
    pin.append("title").text("Utah");

    zoom = d3.zoom().scaleExtent([1, 24]).translateExtent([[-w, -h], [2 * w, 2 * h]])
      .on("zoom", e => {
        zoomT = e.transform;
        if (e.sourceEvent) hidePop();
        gZoom.attr("transform", zoomT);
        gZoom.selectAll(".island").attr("transform", d => `translate(${proj(d.ll)}) scale(${1 / zoomT.k})`);
        gZoom.selectAll(".utah-pin").attr("transform", `translate(${proj(UTAH)}) scale(${1 / zoomT.k})`);
      });
    svg.call(zoom).on("dblclick.zoom", null);
    svg.on("click", () => { hidePop(); if (state.selected) clearSelection(); });
    $("#legend").innerHTML = `<div class="row"><span class="swatch"></span> Darker = more ties to Utah</div>`;
    drawArcs(threadIds());
  }

  function tieCount(id) { return (countries[id]?.ties.length || 0) + (storiesByCountry.get(id)?.length || 0); }
  const threadIds = () => state.thread ? threads[state.thread].ids.filter(id => countries[id]) : [];

  function arcPath(a, b) {
    const [x0, y0] = proj(a), [x1, y1] = proj(b);
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dist = Math.hypot(x1 - x0, y1 - y0);
    return `M${x0},${y0}Q${mx},${my - dist * 0.32} ${x1},${y1}`;
  }
  function drawArcs(ids, strong) {
    if (state.mode !== "world" || !gZoom) return;
    const g = gZoom.select(".arcs");
    const data = ids.filter(id => countryCentroid[id]).map(id => ({ id }));
    const sel = g.selectAll("path").data(data, d => d.id);
    sel.exit().remove();
    sel.enter().append("path").attr("class", "arc").attr("vector-effect", "non-scaling-stroke")
      .attr("d", d => arcPath(UTAH, countryCentroid[d.id]))
      .each(function () { const L = this.getTotalLength(); d3.select(this).attr("stroke-dasharray", `${L} ${L}`).attr("stroke-dashoffset", L).transition().duration(speed(700)).ease(d3.easeCubicOut).attr("stroke-dashoffset", 0); });
    g.selectAll("path").classed("faint", d => strong && d.id !== strong);
    gZoom.selectAll(".country").classed("hot", d => !!strong && d.id === strong);
  }

  function hoverCountry(id, e) {
    state.hover = id;
    if (!id) {
      hideTip();
      const sel = state.selected?.type === "country" ? state.selected.id : null;
      drawArcs(sel ? [...new Set([...threadIds(), sel])] : threadIds(), sel);
      return;
    }
    const c = countries[id];
    const list = activeStories(storiesByCountry.get(id) || []);
    tooltip.innerHTML = `<h4>${c.flag} ${esc(c.name)}</h4><div class="place">${list.length} ${list.length === 1 ? "story" : "stories"}</div>
      <ul>${c.ties.slice(0, 3).map(t => `<li><i style="background:var(--honey)"></i>${esc(t)}</li>`).join("")}</ul>`;
    showTip(e);
    drawArcs([...new Set([...threadIds(), id])], id);
  }

  // ---------- Tooltip ----------
  function showTip(e) { tooltip.classList.add("show"); moveTip(e); }
  function hideTip() { tooltip.classList.remove("show"); }
  function moveTip(e) {
    if (!e || !e.clientX) {
      const r = e?.target?.getBoundingClientRect?.(); if (!r) return;
      e = { clientX: r.right, clientY: r.top };
    }
    const wrap = $(".map-wrap").getBoundingClientRect();
    let x = e.clientX - wrap.left + 16, y = e.clientY - wrap.top + 16;
    const tw = tooltip.offsetWidth, th = tooltip.offsetHeight;
    if (x + tw > wrap.width - 8) x = e.clientX - wrap.left - tw - 16;
    if (y + th > wrap.height - 8) y = wrap.height - th - 8;
    tooltip.style.left = Math.max(8, x) + "px"; tooltip.style.top = Math.max(8, y) + "px";
  }

  // ---------- Filters (map only; the story lists below are never filtered) ----------
  function applyFilters() {
    if (!gZoom) return;
    if (state.mode === "utah") {
      gZoom.selectAll(".site").classed("off", d => !activeStories(storiesBySite.get(d.id) || []).length);
      colorSites();
      updateLabels();
      if (state.selected?.type === "site" && !activeStories(storiesBySite.get(state.selected.id) || []).length) clearSelection();
      else if (state.selected?.type === "site") drawRays(siteById[state.selected.id]);
    } else {
      gZoom.selectAll(".country.tied").classed("dim", d => !activeStories(storiesByCountry.get(d.id) || []).length);
      gZoom.selectAll(".island").classed("off", d => !activeStories(storiesByCountry.get(d.id) || []).length);
    }
    if (state.selected) renderSelection();
  }

  // Map banner: what's filtered, with one tap to undo
  function syncBanner() {
    const b = $("#banner");
    const parts = [];
    if (state.pillar) parts.push(`<span><i style="background:${pillarColor(state.pillar)}"></i>Showing <b>${pillars[state.pillar].short}</b> only</span><button data-clear="pillar" aria-label="Show all topics">× Show all</button>`);
    if (state.thread && state.mode === "world") parts.push(`<span>Network: <b>${esc(threads[state.thread].name)}</b></span><button data-clear="thread" aria-label="Back to all ties">All ties</button>`);
    b.hidden = !parts.length;
    b.innerHTML = parts.map(p => `<div>${p}</div>`).join("");
    b.querySelectorAll("[data-clear]").forEach(x => x.addEventListener("click", e => {
      e.stopPropagation();
      if (x.dataset.clear === "pillar") setPillar(""); else setThread("");
    }));
  }

  // ---------- Panel ----------
  function storyButton(s) {
    return `<button class="story-link" style="--c:${pillarColor(s.pillar)}" data-story="${s.id}"><small>${pillars[s.pillar].short}</small><strong>${esc(s.title)}</strong><span>${esc(s.dek)}</span></button>`;
  }
  function wire(root) {
    root.querySelectorAll("[data-story]").forEach(b => b.addEventListener("click", () => openStory(b.dataset.story)));
    root.querySelectorAll("[data-country]").forEach(b => b.addEventListener("click", () => goCountry(b.dataset.country)));
    root.querySelectorAll("[data-site]").forEach(b => b.addEventListener("click", () => goSite(b.dataset.site)));
    root.querySelectorAll("[data-show-place]").forEach(b => b.addEventListener("click", () => goSite(b.dataset.showPlace)));
    root.querySelectorAll("[data-thread]").forEach(b => b.addEventListener("click", () => { setMode("world"); setThread(b.dataset.thread); }));
    root.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", e => { e.stopPropagation(); clearSelection(); }));
    root.querySelectorAll("[data-back-thread]").forEach(b => b.addEventListener("click", () => setThread("")));
  }
  function setPanel(html, sheet) {
    panel.innerHTML = html;
    panel.classList.toggle("sheet", !!sheet);
    document.body.classList.toggle("sheet-open", !!sheet && narrow());
    panel.scrollTop = 0;
    wire(panel);
  }
  const closeBtn = `<button class="panel-close" data-close aria-label="Close">×</button>`;

  function renderIntro() {
    if(state.mode==="utah" && !state.pillar){
      setPanel(`
      <div class="eyebrow">Featured stories</div>
      <h3>Stories to start with</h3>
      <p class="panel-intro">Or tap a hexagon on the map. <b>Show on map</b> flies to a story's Utah place; the title opens the story.</p>
      <div class="featured-mini">${FEATURED.map(([id,kicker])=>{const st=storyById[id];return `<div class="mini" style="--c:${pillars[st.pillar].color}"><button class="mini-main" data-story="${id}">${thumb(st)}<span><small>${esc(kicker)}</small><strong>${esc(st.title)}</strong></span></button><button class="mini-map" data-show-place="${st.site}" aria-label="Show ${esc(siteById[st.site].name)} on the map">Show on map ↓</button></div>`}).join("")}</div>`);
      return;
    }
    const picks = state.pillar ? activeStories(stories) : [];
    setPanel(state.mode === "utah" ? `
      <div class="eyebrow">On the map</div>
      <h3>${pillars[state.pillar].name}</h3>
      <p class="panel-intro">${esc(pillars[state.pillar].desc)} Choose a highlighted place on the map, or read from the list.</p>
      ${picks.map(storyButton).join("")}` : `
      <div class="eyebrow">The World map</div>
      <h3>Explore by country</h3>
      <p>Choose a country on the map, or follow a network of connections back to Utah.</p>
      <div class="pill-list">${Object.entries(threads).map(([k, t]) => `<button class="pill" data-thread="${k}">${esc(t.name)}</button>`).join("")}</div>
      <h5>Featured stories</h5>
      <div class="featured-mini">${FEATURED.map(([id,kicker])=>{const st=storyById[id];return `<div class="mini" style="--c:${pillars[st.pillar].color}"><button class="mini-main" data-story="${id}">${thumb(st)}<span><small>${esc(kicker)}</small><strong>${esc(st.title)}</strong></span></button></div>`}).join("")}</div>`);
  }

  function renderSelection() {
    const sel = state.selected;
    if (sel.type === "site") {
      const s = siteById[sel.id];
      const all = storiesBySite.get(s.id) || [];
      const list = activeStories(all);
      const reach = [...new Set(list.flatMap(x => x.countries))].filter(id => countries[id]);
      const hidden = all.length - list.length;
      setPanel(`${closeBtn}<div class="eyebrow">${esc(s.place)}</div><h3>${esc(s.name)}</h3>
        ${list.map(storyButton).join("")}
        ${hidden ? `<p class="muted small">${hidden} more ${hidden === 1 ? "story" : "stories"} here in other topics. <button class="linkish" data-show-all>Show all topics</button></p>` : ""}
        ${reach.length ? `<h5>Reaches</h5><div class="pill-list">${reach.map(id => `<button class="pill" data-country="${id}">${countries[id].flag} ${esc(countries[id].name)}</button>`).join("")}</div>` : ""}`, true);
      panel.querySelector("[data-show-all]")?.addEventListener("click", () => setPillar(""));
    } else {
      const c = countries[sel.id];
      const list = activeStories(storiesByCountry.get(sel.id) || []);
      const linkedSites = [...new Set(list.map(s => s.site))];
      setPanel(`${closeBtn}<div class="flag-big">${c.flag}</div><h3>${esc(c.name)}</h3><p>${esc(c.summary)}</p>
        ${list.length ? `<h5>Stories</h5>${list.map(storyButton).join("")}` : ""}
        <details class="ties-more"><summary>Every tie to Utah (${c.ties.length})</summary><ul class="ties">${c.ties.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
        ${c.sources && c.sources.length ? `<ol class="src">${c.sources.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ol>` : ""}</details>
        ${linkedSites.length ? `<h5>Where it happens in Utah</h5><div class="pill-list">${linkedSites.map(id => `<button class="pill" data-site="${id}">⬢ ${esc(siteById[id].name)}</button>`).join("")}</div>` : ""}`, true);
    }
  }

  function renderThreadPanel() {
    const th = threads[state.thread];
    setPanel(`<button class="back" data-back-thread>All ties</button>
      <div class="eyebrow">Network</div><h3>${esc(th.name)}</h3><p>${esc(th.text)}</p>
      <h5>Countries</h5><div class="pill-list">${threadIds().map(id => `<button class="pill" data-country="${id}">${countries[id].flag} ${esc(countries[id].name)}</button>`).join("")}</div>
      <h5>Where it starts in Utah</h5><button class="pill" data-site="${th.site}">⬢ ${esc(siteById[th.site].name)}</button>`, false);
  }

  function select(type, id) {
    hidePop(); hideTip();
    state.selected = { type, id };
    renderSelection();
    if (type === "site") { markActive(); drawRays(siteById[id]); }
    else drawArcs([...new Set([...threadIds(), id])], id);
    setRoute(type === "site" ? `site/${id}` : `country/${countries[id].slug}`);
    track(type === "site" ? `/site/${id}` : `/country/${countries[id].slug}`);
  }
  function clearSelection() {
    state.selected = null;
    if (state.mode === "utah") { drawRays(null); markActive(); }
    else drawArcs(threadIds());
    if (state.thread && state.mode === "world") renderThreadPanel(); else renderIntro();
    setRoute(state.mode === "world" ? "world" : "");
  }
  function markActive() { gZoom?.selectAll(".site").classed("active", d => state.selected?.type === "site" && state.selected.id === d.id); }

  function goSite(id) {
    if(!zoom){pendingMap=()=>goSite(id);return}
    if (state.pillar && !activeStories(storiesBySite.get(id) || []).length) setPillar("");
    setMode("utah");
    select("site", id);
    const s = siteById[id];
    const d = narrow() ? 0.12 : 0.35;
    zoomTo([[s.lon - d, s.lat + d * 0.75], [s.lon + d, s.lat - d * 0.75]]);
    scrollToMap();
  }
  function goCountry(id) { if(!zoom){pendingMap=()=>goCountry(id);return} setMode("world"); select("country", id); scrollToMap(); }
  function scrollToMap() {
    const top = $(".map-wrap").getBoundingClientRect().top;
    if (top < -100 || top > innerHeight * 0.5) $("#map-section").scrollIntoView({ behavior: speed(1)?"smooth":"instant", block: "start" });
  }

  // ---------- Modes & threads ----------
  function setMode(m) {
    if (!worldFeatures||state.mode === m) return;
    svg.interrupt();
    state.mode = m; state.selected = null; state.hover = null; hideTip(); hidePop();
    document.body.classList.toggle("mode-utah", m === "utah");
    document.body.classList.toggle("mode-world", m === "world");
    document.querySelectorAll(".modes button").forEach(b => b.setAttribute("aria-selected", b.dataset.mode === m));
    render();
    syncBanner();
    setRoute(m === "world" ? "world" : "");
  }
  function setThread(t) {
    state.thread = t;
    setRoute("world");
    document.querySelectorAll("#thread-chips .chip").forEach(c => c.setAttribute("aria-pressed", c.dataset.thread === t));
    state.selected = null;
    if (t) renderThreadPanel(); else renderIntro();
    drawArcs(threadIds());
    syncBanner();
  }

  // ---------- Popover (only for choosing among crowded places) ----------
  const pop = $("#pop");
  function hidePop() { pop.hidden = true; }
  function placePop(ev) {
    pop.hidden = false;
    const wrap = $(".map-wrap").getBoundingClientRect();
    let x = wrap.width / 2, y = wrap.height / 2;
    if (ev && ev.clientX) { x = ev.clientX - wrap.left; y = ev.clientY - wrap.top; }
    const pw = pop.offsetWidth, ph = pop.offsetHeight;
    let left = x + 18, top = y - 20;
    if (left + pw > wrap.width - 12) left = x - pw - 18;
    if (left < 12) left = Math.max(12, (wrap.width - pw) / 2);
    top = Math.min(Math.max(12, top), wrap.height - ph - 12);
    pop.style.left = left + "px"; pop.style.top = top + "px";
  }

  // ---------- Theme: admin-set site theme, else the visitor's OS ----------
  // The worker injects data-theme="light|dark" on <html> when the admin has
  // forced Day/Night; with no attribute (Auto) prefers-color-scheme governs.
  // Re-render map colors when the OS scheme flips (Auto only — a forced
  // theme ignores OS changes, matching the CSS).
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  scheme.addEventListener("change", () => {
    if (document.documentElement.dataset.theme) return;
    if (!utahGeo) return;
    const sel = state.selected;
    render();
    if (sel) { state.selected = sel; renderSelection(); if (sel.type === "site") { markActive(); drawRays(siteById[sel.id]); } else drawArcs([...new Set([...threadIds(), sel.id])], sel.id); }
  });

  // ---------- Story drawer ----------
  const drawer = $("#drawer"), scrim = $("#scrim");
  let lastFocus = null, routeBeforeStory = "";
  function openStory(id) {
    const s = storyById[id]; if (!s) return;
    hidePop(); closeSearch(); drawer.inert=false; window.closeMenu?.();
    if (!drawer.classList.contains("open")) { lastFocus = document.activeElement; routeBeforeStory = currentRoute().startsWith("story/")?"":currentRoute(); }
    const p = pillars[s.pillar];
    const siblings = stories.filter(x => x.pillar === s.pillar);
    const i = siblings.indexOf(s);
    const prev = siblings[i - 1], next = siblings[i + 1];
    const site = siteById[s.site];
    drawer.style.setProperty("--c", p.color);
    drawer.innerHTML = `<div class="drawer-bar"><span class="eyebrow">${p.name}</span><button class="close" aria-label="Close story">×</button></div>
      <h2 id="drawer-title">${esc(s.title)}</h2>
      ${s.role ? `<p class="role">${esc(s.role)}${s.years ? ` · ${esc(s.years)}` : ""}</p>` : ""}
      <p class="dek">${esc(s.dek)}</p>
      <div class="meta">
        <button class="pill" data-site="${s.site}">⬢ ${esc(site.name)}, ${esc(site.place)}</button>
        ${s.countries.filter(c => countries[c]).map(c => `<button class="pill" data-country="${c}">${countries[c].flag} ${esc(countries[c].name)}</button>`).join("")}</div>
      ${photo(id)}<div class="body">${s._bodyHtml || s.body.map(t => `<p>${esc(t)}</p>`).join("")}</div>
      ${s.sources.length ? `<h5>Sources</h5><ol class="sources">${s.sources.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a> <span class="host">${new URL(u).hostname.replace(/^www\./, "")}</span></li>`).join("")}</ol>` : ""}
      <div class="article-actions">
        <button class="ghost small" data-share>Share</button>
        <button class="ghost small" data-feedback="error">Report an error</button>
        <button class="ghost small" data-feedback="suggestion">Suggest a related tie</button>
      </div>
      <div class="nav">${prev ? `<button data-story="${prev.id}">Previous<strong>${esc(prev.title)}</strong></button>` : "<span></span>"}
        ${next ? `<button data-story="${next.id}">Next<strong>${esc(next.title)}</strong></button>` : ""}</div>`;
    drawer.setAttribute("aria-labelledby", "drawer-title");
    drawer.querySelector(".close").addEventListener("click", () => closeStory());
    drawer.querySelectorAll("[data-story]").forEach(b => b.addEventListener("click", () => openStory(b.dataset.story)));
    drawer.querySelectorAll("[data-site]").forEach(b => b.addEventListener("click", () => { closeStory(true); goSite(b.dataset.site); }));
    drawer.querySelectorAll("[data-country]").forEach(b => b.addEventListener("click", () => { closeStory(true); goCountry(b.dataset.country); }));
    drawer.querySelectorAll("[data-feedback]").forEach(b => b.addEventListener("click", () => openFeedback(b.dataset.feedback, `Story: ${s.title}`)));
    drawer.querySelector("[data-share]").addEventListener("click", async e => {
      const url = location.origin + "/story/" + s.id;
      try { if (navigator.share) await navigator.share({ title: s.title, text: s.dek, url }); else { await navigator.clipboard.writeText(url); e.target.textContent = "Link copied"; } }
      catch (err) { if(err.name!=="AbortError")window.prompt("Copy the story link",url); }
    });
    drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); scrim.hidden = false;
    document.body.classList.add("drawer-open");
    drawer.scrollTop = 0; drawer.focus();
    setRoute(`story/${id}`);
    track(`/story/${id}`);
  }
  function closeStory(silent) {
    if (!drawer.classList.contains("open")) return;
    drawer.inert=true; drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); scrim.hidden = true;
    document.body.classList.remove("drawer-open");
    if (!silent) { setRoute(routeBeforeStory); lastFocus?.focus?.(); }
  }
  scrim.addEventListener("click", () => closeStory());

  // ---------- Lists below the map ----------
  function renderTopics() {
    $("#topics").innerHTML = Object.entries(pillars).filter(([k]) => k !== "people").map(([k, p]) => {
      const list = stories.filter(s => s.pillar === k);
      return `<details class="topic" style="--c:${p.color}" id="topic-${k}"><summary><span class="t-swatch"></span><span class="t-name">${p.name}<small>${p.desc}</small></span><span class="t-count">${list.length}</span></summary>
        <div class="index-grid">${list.map(s => `<button class="card" data-story="${s.id}"><div class="eyebrow">${esc(siteById[s.site].place)}</div><h4>${esc(s.title)}</h4><p>${esc(s.dek)}</p></button>`).join("")}</div></details>`;
    }).join("");
    wire($("#topics"));
  }
  function renderPeople() {
    const order=["halvorsen","peterson","tueller","eubank","cannon","clark",...stories.map(s=>s.id)];
    $("#people").innerHTML = stories.filter(isPerson).sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id)).map(s => {
      const pic=s._photoUrl?`<img loading="lazy" src="${esc(s._photoUrl)}" alt="">`:portraits[s.id]?'<img loading="lazy" src="/portraits/'+portraits[s.id].file+'" alt="">':"";
      return `<button class="person${pic?"":" no-photo"}" data-story="${s.id}">${pic}
        <span class="who"><strong>${esc(s.title)}</strong><small>${esc(s.role || "")}${s.years ? ` · ${esc(s.years)}` : ""}</small><span>${esc(s.dek)}</span></span></button>`;
    }).join("");
    wire($("#people"));
  }
  function renderTimeline() {
    const now = new Date().getFullYear();
    $("#timeline").innerHTML = timeline.filter(t => storyById[t.story]).map(t => `<button class="moment${t.year > now ? " future" : ""}" style="--c:${pillarColor(storyById[t.story].pillar)}" data-story="${t.story}"><b>${t.year}</b><span>${esc(t.label)}</span></button>`).join("");
    wire($("#timeline"));
  }

  // ---------- Search ----------
  const searchEl = $("#search"), input = $("#search-input"), results = $("#search-results");
  let items = [], cursor = 0;
  const index = [
    ...stories.map(s => ({ kind: isPerson(s) ? "Person" : "Story", label: s.title, sub: isPerson(s) ? (s.role || "People") : pillars[s.pillar].short, title: s.title, mid: `${s.dek} ${s.role || ""}`, body: s._bodyHtml ? s._bodyHtml.replace(/<[^>]*>/g, " ") : s.body.join(" "), go: () => openStory(s.id) })),
    ...sites.filter(s => storiesBySite.has(s.id)).map(s => ({ kind: "Place", label: s.name, sub: s.place, title: `${s.name} ${s.label || ""} ${s.place}`, mid: s.place, body: "", go: () => goSite(s.id) })),
    ...Object.values(countries).map(c => ({ kind: "Country", label: `${c.flag} ${c.name}`, sub: `${c.ties.length} ${c.ties.length === 1 ? "tie" : "ties"}`, title: c.name, mid: c.summary, body: c.ties.join(" "), go: () => goCountry(c.id) }))
  ];
  const kindRank = { Person: 0, Country: 1, Place: 2, Story: 3 };
  const fold=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  function score(it, q) {
    const t = fold(it.title);
    if (t === q) return 100;
    if (t.startsWith(q)) return 90;
    if (t.split(/[^a-z0-9]+/).some(w => w.startsWith(q))) return 80;
    if (t.includes(q)) return 70;
    if (fold(it.mid).includes(q)) return 40;
    if (fold(it.body).includes(q)) return 10;
    return 0;
  }
  function openSearch() { window.closeMenu?.(); searchEl.hidden = false; input.value = ""; runSearch(); input.focus(); }
  function closeSearch() { searchEl.hidden = true; }
  function runSearch() {
    const q = fold(input.value.trim());
    items = q ? index.map(it => ({ it, s: score(it, q) })).filter(x => x.s > 0)
      .sort((a, b) => b.s - a.s || kindRank[a.it.kind] - kindRank[b.it.kind] || a.it.label.localeCompare(b.it.label)).slice(0, 14).map(x => x.it)
      : index.filter(i => i.kind === "Person").slice(0, 4).concat(index.filter(i => i.kind === "Story").slice(0, 4));
    cursor = 0;
    results.innerHTML = items.map((it, i) => `<li role="option" id="opt-${i}" aria-selected="${i === cursor}" data-i="${i}">${esc(it.label)}<small>${it.kind} · ${esc(it.sub)}</small></li>`).join("")
      || `<li class="empty">No matches for “${esc(input.value)}”. Try a country, a town, or a last name, or <button class="linkish" id="suggest-from-search">suggest a tie we're missing</button>.</li>`;
    input.setAttribute("aria-activedescendant", items.length ? "opt-0" : "");
    results.querySelectorAll("li[data-i]").forEach(li => li.addEventListener("click", () => { closeSearch(); items[+li.dataset.i].go(); }));
    $("#suggest-from-search")?.addEventListener("click", () => { closeSearch(); openFeedback("suggestion", `Searched for: ${input.value}`); });
  }
  input.addEventListener("input", runSearch);
  input.addEventListener("keydown", e => {
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && items.length) {
      e.preventDefault(); cursor = (cursor + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      results.querySelectorAll("li[data-i]").forEach((li, i) => li.setAttribute("aria-selected", i === cursor));
      input.setAttribute("aria-activedescendant", `opt-${cursor}`);
      results.querySelector(`#opt-${cursor}`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && items[cursor]) { closeSearch(); items[cursor].go(); }
  });
  searchEl.addEventListener("click", e => { if (e.target === searchEl) closeSearch(); });
  $("#search-close").addEventListener("click", closeSearch);
  $("#open-search").addEventListener("click", openSearch);
  document.addEventListener("keydown", e => {
    if(document.querySelector("dialog[open]"))return;
    if (e.key === "/" && !drawer.classList.contains("open") && !/input|textarea|select/i.test(document.activeElement.tagName) && feedbackEl.hidden) { e.preventDefault(); openSearch(); }
    if (e.key === "Escape") {
      if (!feedbackEl.hidden) closeFeedback();
      else if (!searchEl.hidden) closeSearch();
      else if (drawer.classList.contains("open")) closeStory();
      else if (!pop.hidden) hidePop();
      else if (state.selected) clearSelection();
    }
  });

  $("#archive-search").onclick=openSearch;
  window.addEventListener("read-route",e=>openStory(e.detail));
  const profiles=$("#all-people");
  profiles.textContent=`All ${stories.filter(isPerson).length} profiles`;
  profiles.onclick=()=>{
    const expanded=$("#people").classList.toggle("expanded");
    profiles.setAttribute("aria-expanded",expanded);
    profiles.textContent=expanded?"Show fewer":`All ${stories.filter(isPerson).length} profiles`;
  };
  // ---------- Feedback ----------
  const feedbackEl = $("#feedback"), fbForm = $("#feedback-form"), fbStatus = $("#fb-status");
  function openFeedback(kind, ctx) {
    window.closeMenu?.();
    fbForm.reset(); fbStatus.textContent = ""; fbStatus.className=""; fbForm.querySelector("button[type=submit]").textContent="Send"; fbForm.querySelector(".note").textContent="Notes go privately to the editor. Name and email are optional; leave an email if you'd like a reply."; fbForm.querySelector("button[type=submit]").disabled = false;
    fbForm.elements.kind.value = kind || "suggestion";
    fbForm.elements.context.value = ctx || (drawer.classList.contains("open") ? `Story: ${$("#drawer-title")?.textContent}` : "");
    syncFbKind();
    if(document.documentElement.dataset.editorApi!=="enabled"){
      fbForm.querySelector(".note").innerHTML='This is a preview, so direct sending is off. Draft a note here, then copy it into <a href="https://beehive.alexanderbhill.com/#suggest" rel="noopener" target="_blank">the feedback form on the live site</a>.';
      fbForm.querySelector("button[type=submit]").textContent="Copy note";
    }
    feedbackEl.hidden = false; fbForm.elements.message.focus();
  }
  function closeFeedback() { feedbackEl.hidden = true; }
  function syncFbKind() {
    const err = fbForm.elements.kind.value === "error";
    $("#fb-title").textContent = err ? "Report an error" : "Suggest a tie";
    fbForm.elements.message.placeholder = err ? "What's wrong, and what's the correct information? A link to a source helps." : "Which Utah institution, place, or community is connected to which country, and how? A link to a source helps.";
  }
  fbForm.querySelectorAll("input[name=kind]").forEach(r => r.addEventListener("change", syncFbKind));
  $("#fb-cancel").addEventListener("click", closeFeedback);
  feedbackEl.addEventListener("click", e => { if (e.target === feedbackEl) closeFeedback(); });
  fbForm.addEventListener("submit", async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(fbForm));
    if(!data.message.trim()){fbForm.elements.message.focus();return}
    if(document.documentElement.dataset.editorApi!=="enabled"){
      const note=[data.context,data.message,data.source,data.name,data.email].filter(Boolean).join("\n");
      try{await navigator.clipboard.writeText(note);fbStatus.textContent="Note copied. Paste it into the original site’s form."}
      catch {fbStatus.textContent="Select and copy the note before opening the form.";fbForm.elements.message.select()}
      return;
    }
    data.page = location.pathname;
    const btn = fbForm.querySelector("button[type=submit]");
    btn.disabled = true; fbStatus.textContent = "Sending…";
    try {
      // Goes to the one inbox for all of Alexander’s sites, at alexanderbhill.com/admin.
      const r = await fetch("https://alexanderbhill.com/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...data, kind: data.kind === "error" ? "Error report" : "Suggestion" }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !r.headers.get("content-type")?.includes("json")) throw new Error(j.error || "Something went wrong.");
      fbStatus.className="ok"; fbStatus.textContent = "Thank you — your note was sent. The editor reads every one.";
      setTimeout(closeFeedback, 1800);
    } catch (err) { fbStatus.className="err"; fbStatus.textContent = err.message + " Please check your note and try again."; btn.disabled = false; }
  });
  document.querySelectorAll("[data-open-feedback]").forEach(b => b.addEventListener("click", () => openFeedback(b.dataset.openFeedback)));

  // ---------- Routing (real paths so shared links get their own previews) ----------
  let silent = false;
  const usePaths=["beehive.alexanderbhill.com","beehive-diplomacy.alexander-079.workers.dev","localhost","127.0.0.1"].includes(location.hostname);
  const isAtlasRoute=hash=>/^#(story\/|country\/|site\/|world$)/.test(hash);
  function currentRoute() { return isAtlasRoute(location.hash)?location.hash.slice(1):location.pathname.replace(/^\/+|\/+$/g, ""); }
  function titleFor(route) {
    const [type, id] = route.split("/");
    if (type === "story" && storyById[id]) return `${storyById[id].title} — Beehive Diplomacy`;
    if (type === "country" && countryBySlug[id]) return `${countries[countryBySlug[id]].name} and Utah — Beehive Diplomacy`;
    if (type === "site" && siteById[id]) return `${siteById[id].name} — Beehive Diplomacy`;
    if (type === "world") return "The World — Beehive Diplomacy";
    return SITE_TITLE;
  }
  function setRoute(route) {
    route = route || "";
    document.title = titleFor(route);
    if (currentRoute() === route) return;
    silent = true;
    history.replaceState(null, "", "/" + (route?(usePaths?"":"#")+route:(!isAtlasRoute(location.hash)?location.hash:"")));
    silent = false;
  }
  function route() {
    let r = currentRoute();
    if (isAtlasRoute(location.hash) && usePaths) history.replaceState(null, "", "/" + r);
    if (location.hash && document.getElementById(location.hash.slice(1))) {
      const dest=location.hash;
      if(drawer.classList.contains("open"))closeStory(true);
      if(state.selected && dest!=="#map-section")clearSelection();
      if(location.pathname!=="/" || location.hash!==dest)history.replaceState(null,"","/"+dest);
      document.title=SITE_TITLE;return;
    }
    if (location.hash === "#utah") { setMode("utah"); scrollToMap(); document.title = titleFor(""); return; }
    let [type, id] = r.split("/");
    if (type === "country" && countries[id]) id = countries[id].slug;
    if (type === "story" && storyById[id]) { openStory(id); document.title = titleFor(r); return; }
    closeStory(true);
    if (type === "site" && siteById[id]) goSite(id);
    else if (type === "country" && countryBySlug[id]) goCountry(countryBySlug[id]);
    else if (type === "world") {setMode("world");scrollToMap()}
    if (location.hash === "#correction") { history.replaceState(null, "", "/"); openFeedback("error", "The World Table"); }
    if (location.hash === "#suggest") { history.replaceState(null, "", "/"); openFeedback("suggestion", "The World Table"); }
    document.title = titleFor(currentRoute());
  }
  window.addEventListener("popstate", () => { if (!silent) route(); });
  // Same-page footer links (#world / #utah / #story/…) only fire hashchange.
  window.addEventListener("hashchange", () => {
    if (!silent && (isAtlasRoute(location.hash) || location.hash === "#utah")) route();
  });

  // ---------- Wiring ----------
  document.querySelectorAll(".modes button").forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode)));
  document.querySelector('[data-zoom="slv"]').addEventListener("click", () => {
    hidePop(); zoomTo([[-112.12, 40.84], [-111.74, 40.48]]); setZoomState("slv");
  });
  document.querySelector('[data-zoom="all"]').addEventListener("click", () => {
    hidePop(); svg.transition().duration(speed(600)).call(zoom.transform, d3.zoomIdentity); setZoomState("all");
  });
  let rT, lastW = innerWidth;
  window.addEventListener("resize", () => { if (touch && innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rT); rT = setTimeout(render, 150); });

  // ---------- Load ----------
  renderFeatures(); renderStats(); renderChips(); renderMenu(); renderTopics(); renderPeople(); renderTimeline();
  mapData.then(([u, w]) => {
    utahGeo = u;
    worldFeatures = topojson.feature(w, w.objects.countries).features;
    worldFeatures.forEach(f => { if (countries[f.id]) countryCentroid[f.id] = d3.geoCentroid(f); });
    Object.values(countries).forEach(c => { if (c.point) countryCentroid[c.id] = c.point; });
    countryCentroid["250"] = [2.5, 46.6];   // France without overseas territories
    countryCentroid["643"] = [60, 58];      // Russia, European-weighted
    countryCentroid["578"] = [9, 61];       // Norway without Svalbard
    countryCentroid["840"] = [-98, 39];
    document.body.classList.toggle("mode-world", state.mode === "world");
    document.body.classList.toggle("mode-utah", state.mode === "utah");
    document.querySelectorAll(".modes button").forEach(b => b.setAttribute("aria-selected", b.dataset.mode === state.mode));
    render();
    setZoomState("all");
    controls.forEach(b=>b.disabled=false);
    if(pendingMap){pendingMap();pendingMap=null}else route();
    if(location.hash && document.getElementById(location.hash.slice(1)))document.getElementById(location.hash.slice(1)).scrollIntoView({behavior:"instant"});
  }).catch(err => {
    panel.innerHTML = `<h3>Map data failed to load</h3><p>${esc(err.message)}</p>`;
    console.error(err);
  });
})();
