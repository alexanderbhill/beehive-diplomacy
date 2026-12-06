/* Beehive Diplomacy — interactive map */
(() => {
  const { pillars, sites, countries, stories, timeline } = BD;
  const UTAH = [-111.9, 40.7];
  const $ = s => document.querySelector(s);
  const svg = d3.select("#map");
  const tooltip = $("#tooltip");
  const panel = $("#panel");

  // ---------- Indexes ----------
  const siteById = Object.fromEntries(sites.map(s => [s.id, s]));
  const storyById = Object.fromEntries(stories.map(s => [s.id, s]));
  const storiesBySite = d3.group(stories, s => s.site);
  const storiesByCountry = new Map();
  stories.forEach(s => s.countries.forEach(c => {
    if (!storiesByCountry.has(c)) storiesByCountry.set(c, []);
    storiesByCountry.get(c).push(s);
  }));
  const siteCountries = id => [...new Set((storiesBySite.get(id) || []).flatMap(s => s.countries))];
  const sitePillar = id => {
    const list = storiesBySite.get(id) || [];
    return d3.greatest(d3.rollups(list, v => v.length, s => s.pillar), d => d[1])?.[0] || "gov";
  };

  const THREADS = {
    "five-eyes": { name: "Five Eyes", ids: ["826", "124", "036", "554"], text: "The intelligence alliance whose data runs through facilities like the NSA's Utah Data Center in Bluffdale.", site: "bluffdale" },
    "trade": { name: "Governor's trade missions", ids: ["392", "410", "124", "554", "036", "372", "484", "756", "276"], text: "Countries Gov. Spencer Cox has visited with World Trade Center Utah delegations since 2024, plus Mexico, where he has led repeat missions.", site: "capitol" },
    "people": { name: "Utahns abroad", ids: [], text: "Countries shaped by the Utahns profiled in People: industrialists, diplomats, church leaders and missionaries.", site: "temple-square" },
    "language": { name: "Language reach", ids: ["156", "643", "364", "410", "604", "484", "076", "250", "320", "158"], text: "Hard languages and immersion languages that Utah's missionaries, schools and the 300th MI Brigade supply.", site: "byu" },
    "lakes": { name: "Dying saline lakes", ids: ["364", "398", "860"], text: "Lake Urmia and the Aral Sea: scientific partners and cautionary tales for the Great Salt Lake.", site: "gsl" },
    "pacific": { name: "The Pacific bloc", ids: ["776", "882", "554"], text: "Diaspora ties that connect Salt Lake City to the South Pacific outside Washington channels.", site: "west-valley" },
    "brine": { name: "The brine shrimp trail", ids: ["764", "156", "360", "218", "704", "860"], text: "Fish farms whose harvests depend on artemia from the Great Salt Lake.", site: "gsl" }
  };

  THREADS.people.ids = [...new Set(stories.filter(s => s.pillar === "people").flatMap(s => s.countries))];
  const NP = Object.keys(pillars).length;
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

  // ---------- State ----------
  const state = {
    mode: "utah",
    pillars: new Set(Object.keys(pillars)),
    thread: "",
    selected: null, // {type:'site'|'country', id}
    hover: null
  };
  let utahGeo, worldGeo, worldFeatures, countryCentroid = {};
  let proj, zoomT = d3.zoomIdentity, zoom, gZoom, gOverlay;

  const activeStories = list => list.filter(s => state.pillars.has(s.pillar));
  const pillarColor = p => pillars[p].color;

  // ---------- Header bits ----------
  function renderStats() {
    const countriesCount = Object.keys(countries).length;
    $("#stats").innerHTML = [
      [stories.filter(s => s.pillar !== "people").length, "articles"], [stories.filter(s => s.pillar === "people").length, "people"], [sites.length, "places in Utah"], [countriesCount, "countries"]
    ].map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("");
  }

  function renderChips() {
    const wrap = $("#pillar-chips");
    wrap.innerHTML = Object.entries(pillars).map(([k, p]) =>
      `<button class="chip" data-p="${k}" aria-pressed="true"><i style="background:${p.color}"></i>${p.short}</button>`).join("");
    wrap.querySelectorAll(".chip").forEach(b => b.addEventListener("click", () => {
      const k = b.dataset.p;
      const all = state.pillars.size === NP;
      // First click isolates a pillar; later clicks toggle.
      if (all) { state.pillars = new Set([k]); }
      else if (state.pillars.has(k)) { state.pillars.delete(k); if (!state.pillars.size) state.pillars = new Set(Object.keys(pillars)); }
      else state.pillars.add(k);
      wrap.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", state.pillars.has(c.dataset.p)));
      applyFilters();
    }));
  }

  // ---------- Map setup ----------
  function size() {
    const r = svg.node().getBoundingClientRect();
    return [r.width, r.height];
  }

  function render() {
    hidePop();
    svg.selectAll("*").remove();
    const [w, h] = size();
    svg.attr("viewBox", `0 0 ${w} ${h}`);
    svg.append("rect").attr("class", "bg").attr("width", w).attr("height", h);
    gZoom = svg.append("g");
    gOverlay = svg.append("g").attr("class", "overlay");
    zoomT = d3.zoomIdentity;
    if (state.mode === "utah") renderUtah(w, h); else renderWorld(w, h);
    applyFilters();
    if (!state.selected) renderIntro();
  }

  // ---------- Utah view ----------
  function renderUtah(w, h) {
    const pad = Math.max(70, Math.min(w, h) * 0.14);
    proj = d3.geoConicConformal().parallels([38, 41.5]).rotate([111.6, 0])
      .fitExtent([[pad, pad * 0.75], [w - pad, h - pad * 0.75]], utahGeo.state);
    const path = d3.geoPath(proj);

    gZoom.append("path").datum(utahGeo.state).attr("class", "utah-state").attr("d", path)
      .attr("vector-effect", "non-scaling-stroke");
    gZoom.append("g").selectAll("path").data(utahGeo.counties).join("path")
      .attr("class", "county").attr("d", path).attr("vector-effect", "non-scaling-stroke");

    const hex = r => d3.range(6).map(i => { const a = Math.PI / 3 * i - Math.PI / 2; return [r * Math.cos(a), r * Math.sin(a)]; });
    const siteData = sites.filter(s => storiesBySite.has(s.id));
    const g = gZoom.append("g").selectAll("g.site").data(siteData, d => d.id).join("g")
      .attr("class", "site").attr("tabindex", 0).attr("role", "button")
      .attr("aria-label", d => `${d.name}: ${(storiesBySite.get(d.id) || []).length} articles`)
      .attr("transform", d => `translate(${proj([d.lon, d.lat])})`);
    const inner = g.append("g").attr("class", "marker");
    inner.append("circle").attr("class", "halo").attr("r", d => radius(d) + 4).attr("stroke", d => pillarColor(sitePillar(d.id)));
    inner.append("path").attr("class", "hex")
      .attr("d", d => "M" + hex(radius(d)).join("L") + "Z")
      .attr("fill", d => pillarColor(sitePillar(d.id)));
    inner.append("text").attr("class", "site-label").attr("x", d => radius(d) + 5).attr("y", 4)
      .text(d => d.name.replace(/ \(.+\)/, ""));

    g.on("mouseenter focus", (e, d) => hoverSite(d, e))
      .on("mousemove", (e) => moveTip(e))
      .on("mouseleave blur", () => hoverSite(null))
      .on("click", (e, d) => { e.stopPropagation(); select("site", d.id, e); })
      .on("keydown", (e, d) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select("site", d.id, e); } });

    zoom = d3.zoom().scaleExtent([1, 12]).translateExtent([[-w, -h], [2 * w, 2 * h]])
      .on("zoom", e => {
        zoomT = e.transform;
        if (e.sourceEvent) hidePop();
        gZoom.attr("transform", zoomT);
        gZoom.selectAll(".marker").attr("transform", `scale(${1 / zoomT.k})`);
        updateLabels();
        if (state.hover) drawRays(state.hover);
        else if (state.selected?.type === "site") drawRays(siteById[state.selected.id]);
      });
    svg.call(zoom).on("dblclick.zoom", null);
    svg.on("click", () => { hidePop(); if (state.selected) { state.selected = null; renderIntro(); drawRays(null); markActive(); } });
    updateLabels();
    $("#legend").innerHTML = `<div class="row">Hexagon size = number of articles</div><div class="row">Dotted rays point toward the countries a place reaches</div>`;
    markActive();
  }

  const radius = d => 6 + 2.6 * Math.sqrt((storiesBySite.get(d.id) || []).length);

  function updateLabels() {
    // Show all labels when zoomed in; otherwise only the busiest places.
    gZoom.selectAll(".site-label").style("display", d =>
      zoomT.k >= 2.6 || ["white-mesa", "topaz", "dugway", "spor", "hill-afb", "usu", "millard", "promontory", "park-city"].includes(d.id) ? null : "none");
  }

  function zoomTo(bounds) {
    const [w, h] = size();
    const [[x0, y0], [x1, y1]] = bounds.map(p => proj(p));
    const k = Math.min(12, 0.85 / Math.max(Math.abs(x1 - x0) / w, Math.abs(y1 - y0) / h));
    const t = d3.zoomIdentity.translate(w / 2, h / 2).scale(k).translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
    svg.transition().duration(750).call(zoom.transform, t);
  }

  // Bearing-based rays out to the countries a site reaches
  function bearing([lon1, lat1], [lon2, lat2]) {
    const r = Math.PI / 180, f1 = lat1 * r, f2 = lat2 * r, dl = (lon2 - lon1) * r;
    const y = Math.sin(dl) * Math.cos(f2);
    const x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl);
    return Math.atan2(y, x); // radians from north, clockwise
  }

  function drawRays(site) {
    gOverlay.selectAll(".rays").remove();
    if (state.mode !== "utah" || !site) return;
    const ids = siteCountries(site.id).filter(id => countryCentroid[id]);
    if (!ids.length) return;
    const [w, h] = size();
    const p = zoomT.apply(proj([site.lon, site.lat]));
    const c = [w / 2, h / 2];
    const R = Math.min(w, h) / 2 - 22;
    const color = pillarColor(sitePillar(site.id));
    // where a ray from p in direction d meets the circle (c, R)
    let items = ids.map(id => {
      const th = bearing([site.lon, site.lat], countryCentroid[id]);
      const d = [Math.sin(th), -Math.cos(th)];
      const fx = p[0] - c[0], fy = p[1] - c[1];
      const b = fx * d[0] + fy * d[1];
      const disc = b * b - (fx * fx + fy * fy - R * R);
      const t = disc > 0 ? -b + Math.sqrt(disc) : 60;
      const end = [p[0] + d[0] * t, p[1] + d[1] * t];
      return { id, end, ang: Math.atan2(end[1] - c[1], end[0] - c[0]) };
    }).sort((a, b) => a.ang - b.ang);
    // spread labels that collide along the circle
    const minGap = 22 / R;
    for (let i = 1; i < items.length; i++) if (items[i].ang - items[i - 1].ang < minGap) items[i].ang = items[i - 1].ang + minGap;
    items.forEach(it => it.label = [c[0] + Math.cos(it.ang) * R, c[1] + Math.sin(it.ang) * R]);

    const g = gOverlay.append("g").attr("class", "rays");
    g.selectAll("path").data(items).join("path").attr("class", "ray").attr("stroke", color)
      .attr("d", it => `M${p}L${it.label}`)
      .attr("stroke-dashoffset", 200).transition().duration(500).attr("stroke-dashoffset", 0);
    const lab = g.selectAll("g.lab").data(items).join("g").attr("class", "lab")
      .attr("transform", it => `translate(${it.label})`);
    lab.append("circle").attr("r", 13).attr("class", "ray-dot").attr("stroke", color);
    lab.append("text").attr("class", "ray-label").attr("text-anchor", "middle").attr("dy", 5)
      .text(it => countries[it.id].flag);
    lab.append("title").text(it => countries[it.id].name);
  }

  function hoverSite(site, e) {
    state.hover = site;
    if (!site) { hideTip(); drawRays(state.selected?.type === "site" ? siteById[state.selected.id] : null); return; }
    const list = activeStories(storiesBySite.get(site.id) || []);
    const flags = siteCountries(site.id).map(id => countries[id]?.flag).join(" ");
    tooltip.innerHTML = `<h4>${site.name}</h4><div class="place">${site.place}</div>
      <ul>${list.map(s => `<li><i style="background:${pillarColor(s.pillar)}"></i>${s.title}</li>`).join("") || "<li>No stories in the selected pillars</li>"}</ul>
      ${flags ? `<div class="flags">${flags}</div>` : ""}<div class="cta">Click for the articles</div>`;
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
    const color = d3.scaleLinear().domain([1, maxTies]).range([css("--tie-lo"), css("--honey")]);
    gZoom.append("g").selectAll("path").data(worldFeatures).join("path")
      .attr("class", d => "country" + (countries[d.id] ? " tied" : ""))
      .attr("d", path)
      .style("fill", d => countries[d.id] ? color(tieCount(d.id)) : null)
      .attr("vector-effect", "non-scaling-stroke")
      .on("mouseenter", (e, d) => countries[d.id] && hoverCountry(d.id, e))
      .on("mousemove", e => moveTip(e))
      .on("mouseleave", () => hoverCountry(null))
      .on("click", (e, d) => { e.stopPropagation(); if (countries[d.id]) select("country", d.id, e); });

    // Small island nations get a visible pin
    const islands = worldFeatures.filter(f => countries[f.id] && path.area(f) < 30);
    gZoom.append("g").selectAll("circle").data(islands).join("circle")
      .attr("class", "island").attr("r", 5).attr("transform", d => `translate(${proj(d3.geoCentroid(d))})`)
      .on("mouseenter", (e, d) => hoverCountry(d.id, e)).on("mousemove", e => moveTip(e))
      .on("mouseleave", () => hoverCountry(null))
      .on("click", (e, d) => { e.stopPropagation(); select("country", d.id, e); });

    gZoom.append("g").attr("class", "arcs");
    const pin = gZoom.append("g").attr("class", "utah-pin").attr("transform", `translate(${proj(UTAH)})`);
    pin.append("circle").attr("class", "ring").attr("r", 6);
    pin.append("circle").attr("class", "core").attr("r", 4.5);
    pin.append("title").text("Utah");

    zoom = d3.zoom().scaleExtent([1, 8]).translateExtent([[0, 0], [w, h]])
      .on("zoom", e => {
        zoomT = e.transform;
        if (e.sourceEvent) hidePop();
        gZoom.attr("transform", zoomT);
        gZoom.selectAll(".island, .utah-pin").attr("transform", function (d) {
          const pt = d ? proj(d3.geoCentroid(d)) : proj(UTAH);
          return `translate(${pt}) scale(${1 / zoomT.k})`;
        });
      });
    svg.call(zoom).on("dblclick.zoom", null);
    svg.on("click", () => { hidePop(); if (state.selected) { state.selected = null; renderIntro(); drawArcs(threadIds()); } });
    $("#legend").innerHTML = `<div class="row"><span class="swatch"></span> more ties</div><div class="row">Scroll or pinch to zoom</div>`;
    drawArcs(threadIds());
  }

  function tieCount(id) { return (countries[id]?.ties.length || 0) + (storiesByCountry.get(id)?.length || 0); }
  const threadIds = () => state.thread ? THREADS[state.thread].ids : [];

  // Curved arcs drawn in screen space so they never wrap off the edge of the map.
  function arcPath(a, b) {
    const [x0, y0] = proj(a), [x1, y1] = proj(b);
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dist = Math.hypot(x1 - x0, y1 - y0);
    return `M${x0},${y0}Q${mx},${my - dist * 0.32} ${x1},${y1}`;
  }
  function drawArcs(ids, strong) {
    if (state.mode !== "world") return;
    const g = gZoom.select(".arcs");
    const data = ids.filter(id => countryCentroid[id]).map(id => ({ id }));
    const sel = g.selectAll("path").data(data, d => d.id);
    sel.exit().remove();
    sel.enter().append("path").attr("class", "arc").attr("vector-effect", "non-scaling-stroke")
      .attr("d", d => arcPath(UTAH, countryCentroid[d.id]))
      .each(function () { const L = this.getTotalLength(); d3.select(this).attr("stroke-dasharray", `${L} ${L}`).attr("stroke-dashoffset", L).transition().duration(700).ease(d3.easeCubicOut).attr("stroke-dashoffset", 0); });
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
    tooltip.innerHTML = `<h4>${c.flag} ${c.name}</h4><div class="place">${list.length} ${list.length === 1 ? "article" : "articles"} · ${c.ties.length} ties</div>
      <ul>${c.ties.slice(0, 4).map(t => `<li><i style="background:var(--honey)"></i>${t}</li>`).join("")}</ul><div class="cta">Click for the articles</div>`;
    showTip(e);
    drawArcs([...new Set([...threadIds(), id])], id);
  }

  // ---------- Tooltip ----------
  function showTip(e) { tooltip.classList.add("show"); moveTip(e); }
  function hideTip() { tooltip.classList.remove("show"); }
  function moveTip(e) {
    if (!e || !e.clientX) {
      // keyboard focus: anchor to the element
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

  // ---------- Filters ----------
  function applyFilters() {
    if (state.mode === "utah") {
      gZoom?.selectAll(".site").classed("dim", d => !activeStories(storiesBySite.get(d.id) || []).length);
    } else {
      gZoom?.selectAll(".country.tied").classed("dim", d => !activeStories(storiesByCountry.get(d.id) || []).length);
    }
    document.querySelectorAll(".card").forEach(c => c.classList.toggle("hidden", !state.pillars.has(c.dataset.p)));
    if (state.selected) renderSelection();
  }

  // ---------- Panel ----------
  function storyButton(s) {
    return `<button class="story-link" style="--c:${pillarColor(s.pillar)}" data-story="${s.id}"><strong>${s.title}</strong><span>${s.dek}</span></button>`;
  }
  function wirePanel() {
    panel.querySelectorAll("[data-story]").forEach(b => b.addEventListener("click", () => openStory(b.dataset.story)));
    panel.querySelectorAll("[data-country]").forEach(b => b.addEventListener("click", () => goCountry(b.dataset.country)));
    panel.querySelectorAll("[data-site]").forEach(b => b.addEventListener("click", () => goSite(b.dataset.site)));
    panel.querySelectorAll("[data-thread]").forEach(b => b.addEventListener("click", () => { setMode("world"); setThread(b.dataset.thread); }));
  }

  function renderIntro() {
    const picks = ["brine-shrimp", "hill-afb", "huntsman-sr", "science"].map(id => storyById[id]);
    panel.innerHTML = state.mode === "utah" ? `
      <div class="intro"><div class="eyebrow">Utah in the World</div>
      <h3>Every place here has a foreign policy.</h3>
      <ol class="how"><li>Hover over a hexagon to preview its articles. Dotted rays point toward the countries it reaches.</li>
      <li>Click a place for direct links to its articles.</li><li>Switch to <b>The World</b> to start from a country instead.</li></ol>
      <h5>Start here</h5>${picks.map(storyButton).join("")}</div>` : `
      <div class="intro"><div class="eyebrow">The World</div>
      <h3>Utah's ties, country by country.</h3>
      <ol class="how"><li>Brighter countries have more ties to Utah.</li><li>Hover to draw the line home; click for the full picture.</li><li>Pick a thread to see a whole network at once.</li></ol>
      <h5>Threads</h5>${Object.entries(THREADS).map(([k, t]) => `<button class="pill" data-thread="${k}">${t.name}</button>`).join("")}</div>`;
    wirePanel();
  }

  function renderSelection() {
    const sel = state.selected;
    if (sel.type === "site") {
      const s = siteById[sel.id];
      const list = activeStories(storiesBySite.get(s.id) || []);
      const reach = siteCountries(s.id);
      panel.innerHTML = `<div class="eyebrow">${s.place}</div><h3>${s.name}</h3>
        <h5>${list.length} ${list.length === 1 ? "article" : "articles"}</h5>${list.map(storyButton).join("") || "<p>No articles in the selected pillars.</p>"}
        ${reach.length ? `<h5>Reaches</h5>${reach.map(id => `<button class="pill" data-country="${id}">${countries[id].flag} ${countries[id].name}</button>`).join("")}` : ""}`;
    } else {
      const c = countries[sel.id];
      const list = activeStories(storiesByCountry.get(sel.id) || []);
      const linkedSites = [...new Set(list.map(s => s.site))];
      panel.innerHTML = `<div class="flag-big">${c.flag}</div><h3>${c.name}</h3><p>${c.summary}</p>
        <h5>Ties to Utah</h5><ul class="ties">${c.ties.map(t => `<li>${t}</li>`).join("")}</ul>
        ${list.length ? `<h5>Articles</h5>${list.map(storyButton).join("")}` : ""}
        ${linkedSites.length ? `<h5>Where it happens in Utah</h5>${linkedSites.map(id => `<button class="pill" data-site="${id}">⬢ ${siteById[id].name}</button>`).join("")}` : ""}
        ${c.sources && c.sources.length ? `<h5>Sources</h5><ol class="src">${c.sources.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join("")}</ol>` : ""}`;
    }
    wirePanel();
  }

  function select(type, id, ev) {
    state.selected = { type, id };
    renderSelection();
    showPop(type, id, ev);
    if (type === "site") { markActive(); drawRays(siteById[id]); }
    else drawArcs([...new Set([...threadIds(), id])], id);
    setHash(`${type}/${id}`);
  }
  function markActive() {
    gZoom?.selectAll(".site").classed("active", d => state.selected?.type === "site" && state.selected.id === d.id);
  }

  function goSite(id) {
    setMode("utah");
    select("site", id, "defer");
    const s = siteById[id];
    const d = 0.5;
    zoomTo([[s.lon - d, s.lat + d * 0.75], [s.lon + d, s.lat - d * 0.75]]);
  }
  function goCountry(id) { setMode("world"); select("country", id); }

  // ---------- Modes & threads ----------
  function setMode(m) {
    if (state.mode === m) return;
    state.mode = m; state.selected = null; state.hover = null; hideTip(); hidePop();
    document.body.classList.toggle("mode-utah", m === "utah");
    document.body.classList.toggle("mode-world", m === "world");
    document.querySelectorAll(".modes button").forEach(b => b.setAttribute("aria-selected", b.dataset.mode === m));
    render();
    setHash(m === "world" ? "world" : "");
  }
  function setThread(t) {
    state.thread = t; $("#thread").value = t;
    if (t) {
      const th = THREADS[t];
      panel.innerHTML = `<div class="eyebrow">Thread</div><h3>${th.name}</h3><p>${th.text}</p>
        <h5>Countries</h5>${th.ids.filter(id => countries[id]).map(id => `<button class="pill" data-country="${id}">${countries[id].flag} ${countries[id].name}</button>`).join("")}
        <h5>Where it starts in Utah</h5><button class="pill" data-site="${th.site}">⬢ ${siteById[th.site].name}</button>`;
      wirePanel();
      state.selected = null;
    } else renderIntro();
    drawArcs(threadIds());
  }

  // ---------- Popover: direct links on click ----------
  const pop = $("#pop");
  function hidePop() { pop.hidden = true; }
  function popPoint(type, id) {
    const ll = type === "site" ? [siteById[id].lon, siteById[id].lat] : countryCentroid[id];
    return ll ? zoomT.apply(proj(ll)) : [40, 40];
  }
  function showPop(type, id, ev) {
    if (ev === "defer") { setTimeout(() => showPop(type, id), 800); return; }
    const all = type === "site" ? (storiesBySite.get(id) || []) : (storiesByCountry.get(id) || []);
    const list = activeStories(all);
    const head = type === "site"
      ? `<h4>${siteById[id].name}</h4><div class="place">${siteById[id].place}</div>`
      : `<h4>${countries[id].flag} ${countries[id].name}</h4><p class="sum">${countries[id].summary}</p>`;
    pop.innerHTML = `<button class="x" aria-label="Close">×</button>${head}
      ${list.map(s => `<button class="read" data-story="${s.id}"><i style="background:${pillarColor(s.pillar)}"></i><span>${s.title}</span><b>Read →</b></button>`).join("") || `<p class="sum">No articles in the selected pillars.</p>`}
      ${type === "country" ? `<button class="more" data-more>See every tie to Utah in the panel</button>` : ""}`;
    pop.hidden = false;
    pop.querySelector(".x").onclick = hidePop;
    pop.querySelectorAll("[data-story]").forEach(b => b.onclick = () => openStory(b.dataset.story));
    const more = pop.querySelector("[data-more]");
    if (more) more.onclick = () => { hidePop(); panel.scrollIntoView({ behavior: "smooth", block: "nearest" }); };
    // position near the click, kept inside the map
    const wrap = $(".map-wrap").getBoundingClientRect();
    let x, y;
    if (ev && ev.clientX) { x = ev.clientX - wrap.left; y = ev.clientY - wrap.top; }
    else [x, y] = popPoint(type, id);
    const pw = pop.offsetWidth, ph = pop.offsetHeight;
    let left = x + 18, top = y - 20;
    if (left + pw > wrap.width - 12) left = x - pw - 18;
    if (left < 12) left = Math.max(12, (wrap.width - pw) / 2);
    top = Math.min(Math.max(12, top), wrap.height - ph - 12);
    pop.style.left = left + "px"; pop.style.top = top + "px";
    hideTip();
  }

  // ---------- Theme ----------
  const themeBtn = $("#theme");
  function syncThemeBtn() {
    const t = document.documentElement.dataset.theme;
    themeBtn.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
  }
  themeBtn.addEventListener("click", () => {
    const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("bd-theme", t); } catch (e) {}
    syncThemeBtn();
    const sel = state.selected;
    render();
    if (sel) { state.selected = sel; renderSelection(); if (sel.type === "site") { markActive(); drawRays(siteById[sel.id]); } else drawArcs([...new Set([...threadIds(), sel.id])], sel.id); }
  });
  syncThemeBtn();

  // ---------- Drawer ----------
  const drawer = $("#drawer"), scrim = $("#scrim");
  let lastFocus = null;
  function openStory(id) {
    const s = storyById[id]; if (!s) return;
    hidePop();
    lastFocus = document.activeElement;
    const p = pillars[s.pillar];
    const siblings = stories.filter(x => x.pillar === s.pillar);
    const i = siblings.indexOf(s);
    const prev = siblings[i - 1], next = siblings[i + 1];
    const site = siteById[s.site];
    drawer.style.setProperty("--c", p.color);
    drawer.innerHTML = `<button class="close" aria-label="Close">×</button>
      <div class="eyebrow">${p.name}</div><h2>${s.title}</h2><p class="dek">${s.dek}</p>
      <div class="readmeta">${Math.max(1, Math.round(s.body.join(" ").split(/\s+/).length / 200))} min read · ${s.sources.length} sources</div>
      <div class="meta">
        <button class="pill" data-site="${s.site}">⬢ ${site.name}, ${site.place}</button>
        ${s.countries.filter(c => countries[c]).map(c => `<button class="pill" data-country="${c}">${countries[c].flag} ${countries[c].name}</button>`).join("")}</div>
      <div class="body">${s.body.map(t => `<p>${t}</p>`).join("")}</div>
      ${s.related ? `<p><button class="pill" data-story="${s.related}">Read: ${storyById[s.related].title}</button></p>` : ""}
      ${s.question ? `<div class="question"><small>The hard question</small><p>${s.question}</p></div>` : ""}
      ${s.sources.length ? `<h5>Sources</h5><ol class="sources">${s.sources.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join("")}</ol>` : ""}
      <div class="nav">${prev ? `<button data-story="${prev.id}">← Previous<strong>${prev.title}</strong></button>` : ""}
        ${next ? `<button data-story="${next.id}">Next →<strong>${next.title}</strong></button>` : ""}</div>`;
    drawer.querySelector(".close").addEventListener("click", closeStory);
    drawer.querySelectorAll("[data-story]").forEach(b => b.addEventListener("click", () => openStory(b.dataset.story)));
    drawer.querySelectorAll("[data-site]").forEach(b => b.addEventListener("click", () => { closeStory(); goSite(b.dataset.site); }));
    drawer.querySelectorAll("[data-country]").forEach(b => b.addEventListener("click", () => { closeStory(); goCountry(b.dataset.country); }));
    drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); scrim.hidden = false;
    drawer.scrollTop = 0; drawer.focus();
    setHash(`story/${id}`);
  }
  function closeStory() {
    drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); scrim.hidden = true;
    if (location.hash.startsWith("#story/")) setHash(state.mode === "world" ? "world" : "");
    lastFocus?.focus?.();
  }
  scrim.addEventListener("click", closeStory);

  // ---------- Timeline & index ----------
  function renderTimeline() {
    const now = new Date().getFullYear();
    $("#timeline").innerHTML = timeline.map(t => `<button class="moment${t.year > now ? " future" : ""}" style="--c:${pillarColor(storyById[t.story].pillar)}" data-story="${t.story}"><b>${t.year}</b><span>${t.label}</span></button>`).join("");
    document.querySelectorAll(".moment").forEach(b => {
      b.addEventListener("click", () => openStory(b.dataset.story));
      b.addEventListener("mouseenter", () => { if (state.mode === "utah") { const s = siteById[storyById[b.dataset.story].site]; hoverSiteFromOutside(s); } });
      b.addEventListener("mouseleave", () => { if (state.mode === "utah") hoverSiteFromOutside(null); });
    });
  }
  function hoverSiteFromOutside(s) {
    gZoom.selectAll(".site").classed("active", d => (s && d.id === s.id) || (state.selected?.type === "site" && state.selected.id === d.id));
    drawRays(s || (state.selected?.type === "site" ? siteById[state.selected.id] : null));
  }
  function renderIndex() {
    $("#index").innerHTML = stories.map(s => `<button class="card" data-p="${s.pillar}" style="--c:${pillarColor(s.pillar)}" data-story="${s.id}">
      <div class="eyebrow">${pillars[s.pillar].short} · ${siteById[s.site].place}</div><h3>${s.title}</h3><p>${s.dek}</p></button>`).join("");
    document.querySelectorAll(".card").forEach(b => b.addEventListener("click", () => openStory(b.dataset.story)));
  }

  // ---------- Search ----------
  const searchEl = $("#search"), input = $("#search-input"), results = $("#search-results");
  let items = [], cursor = 0;
  const index = [
    ...stories.map(s => ({ kind: s.pillar === "people" ? "Person" : "Article", label: s.title, sub: pillars[s.pillar].short, hay: `${s.title} ${s.dek} ${s.body.join(" ")}`, go: () => openStory(s.id) })),
    ...sites.map(s => ({ kind: "Place", label: s.name, sub: s.place, hay: `${s.name} ${s.place}`, go: () => goSite(s.id) })),
    ...Object.entries(countries).map(([id, c]) => ({ kind: "Country", label: `${c.flag} ${c.name}`, sub: `${c.ties.length} ties`, hay: `${c.name} ${c.summary} ${c.ties.join(" ")}`, go: () => goCountry(id) }))
  ];
  function openSearch() { searchEl.hidden = false; input.value = ""; runSearch(); input.focus(); }
  function closeSearch() { searchEl.hidden = true; }
  function runSearch() {
    const q = input.value.trim().toLowerCase();
    items = q ? index.filter(i => i.hay.toLowerCase().includes(q)).slice(0, 12) : index.filter(i => i.kind === "Article" || i.kind === "Person").slice(0, 8);
    cursor = 0;
    results.innerHTML = items.map((it, i) => `<li role="option" aria-selected="${i === cursor}" data-i="${i}">${it.label}<small>${it.kind} · ${it.sub}</small></li>`).join("") || `<li>No matches</li>`;
    results.querySelectorAll("li[data-i]").forEach(li => li.addEventListener("click", () => { closeSearch(); items[+li.dataset.i].go(); }));
  }
  input.addEventListener("input", runSearch);
  input.addEventListener("keydown", e => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault(); cursor = (cursor + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      results.querySelectorAll("li").forEach((li, i) => li.setAttribute("aria-selected", i === cursor));
    } else if (e.key === "Enter" && items[cursor]) { closeSearch(); items[cursor].go(); }
  });
  searchEl.addEventListener("click", e => { if (e.target === searchEl) closeSearch(); });
  $("#open-search").addEventListener("click", openSearch);
  document.addEventListener("keydown", e => {
    if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
    if (e.key === "Escape") { if (!searchEl.hidden) closeSearch(); else if (drawer.classList.contains("open")) closeStory(); else hidePop(); }
  });

  // ---------- Hash routing ----------
  let silentHash = false;
  function setHash(h) {
    silentHash = true;
    history.replaceState(null, "", h ? `#${h}` : location.pathname + location.search);
    silentHash = false;
  }
  function route() {
    const [type, id] = location.hash.slice(1).split("/");
    if (type === "story" && storyById[id]) { openStory(id); return; }
    if (drawer.classList.contains("open")) { drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); scrim.hidden = true; }
    if (type === "site" && siteById[id]) goSite(id);
    else if (type === "country" && countries[id]) goCountry(id);
    else if (type === "world") setMode("world");
  }
  window.addEventListener("hashchange", () => { if (!silentHash) route(); });

  // ---------- Wiring ----------
  document.querySelectorAll(".modes button").forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode)));
  $("#thread").addEventListener("change", e => setThread(e.target.value));
  $("#zoom-wasatch").addEventListener("click", () => zoomTo([[-112.15, 41.25], [-111.55, 40.15]]));
  $("#zoom-reset").addEventListener("click", () => svg.transition().duration(600).call(zoom.transform, d3.zoomIdentity));
  $("#surprise").addEventListener("click", () => {
    const pool = activeStories(stories);
    const s = pool[Math.floor(Math.random() * pool.length)];
    if (state.mode === "utah") { select("site", s.site); }
    openStory(s.id);
  });
  let rT; window.addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(render, 150); });

  // ---------- Load ----------
  Promise.all([d3.json("data/utah.json"), d3.json("data/world-50m.json")]).then(([u, w]) => {
    utahGeo = u; worldGeo = w;
    worldFeatures = topojson.feature(w, w.objects.countries).features;
    worldFeatures.forEach(f => { if (countries[f.id]) countryCentroid[f.id] = d3.geoCentroid(f); });
    // Manual centroids where the geometric centroid is misleading
    countryCentroid["250"] = [2.5, 46.6];   // France (excluding overseas territories)
    countryCentroid["643"] = [60, 58];      // Russia (European-weighted)
    countryCentroid["840"] = UTAH;
    document.body.classList.add("mode-utah");
    renderStats(); renderChips(); renderTimeline(); renderIndex();
    render();
    route();
  }).catch(err => {
    panel.innerHTML = `<h3>Map data failed to load</h3><p>${err.message}</p>`;
    console.error(err);
  });
})();
