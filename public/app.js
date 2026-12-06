/* Beehive Diplomacy — interactive map */
(() => {
  const { pillars, sites, countries, stories, timeline, getInvolved } = BD;
  const UTAH = [-111.9, 40.7];
  const SITE_TITLE = "Beehive Diplomacy — Utah in the World";
  const $ = s => document.querySelector(s);
  const svg = d3.select("#map");
  const tooltip = $("#tooltip");
  const panel = $("#panel");
  const touch = matchMedia("(hover: none), (pointer: coarse)").matches;
  const narrow = () => innerWidth < 720;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slugify = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const point = touch ? "Tap" : "Hover over or click";
  const pointLower = touch ? "tap" : "hover over or click";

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
  const siteCountries = id => [...new Set((storiesBySite.get(id) || []).flatMap(s => s.countries))];
  const sitePillar = id => {
    const list = storiesBySite.get(id) || [];
    return d3.greatest(d3.rollups(list, v => v.length, s => s.pillar), d => d[1])?.[0] || "gov";
  };
  const isPerson = s => s.pillar === "people";

  const THREADS = {
    "five-eyes": { name: "Five Eyes", ids: ["826", "124", "036", "554"], text: "The four allies that share signals intelligence with the U.S., whose data runs through facilities like the NSA's Utah Data Center.", site: "bluffdale" },
    "heritage": { name: "European roots", ids: ["352", "756", "208", "752", "578", "300"], text: "Countries whose immigrants founded Utah towns and festivals: Iceland in Spanish Fork, Switzerland in Midway, Scandinavia in Sanpete, and Greece in Salt Lake City.", site: "spanish-fork" },
    "people": { name: "Utahns abroad", ids: [], text: "Countries shaped by the Utahns profiled in People: diplomats, a pilot, a justice, industrialists, and church leaders.", site: "temple-square" },
    "language": { name: "Language reach", ids: ["156", "643", "364", "410", "604", "484", "076", "250", "320", "158"], text: "Countries whose languages Utah's missionaries, immersion schools, and the 300th MI Brigade supply.", site: "byu" },
    "nonprofits": { name: "Nonprofit partners", ids: ["466", "604", "524", "404", "068", "320", "608", "288", "222"], text: "Countries where Utah-based nonprofits run long-term village, health, and microcredit partnerships.", site: "nonprofits" },
    "lakes": { name: "Saline lake science", ids: ["364", "398", "860"], text: "Lake Urmia and the Aral Sea: research partners and cautionary comparisons for the Great Salt Lake.", site: "gsl" },
    "pacific": { name: "The Pacific bloc", ids: ["776", "882", "554"], text: "Diaspora ties that connect Salt Lake County to the South Pacific outside Washington channels.", site: "west-valley" },
    "brine": { name: "The brine shrimp trail", ids: ["764", "156", "360", "218", "704", "860"], text: "Fish and shrimp farms whose harvests depend on brine shrimp cysts from the Great Salt Lake.", site: "gsl" }
  };
  THREADS.people.ids = [...new Set(stories.filter(isPerson).flatMap(s => s.countries))];
  const NP = Object.keys(pillars).length;
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

  // ---------- State ----------
  const state = { mode: "utah", pillars: new Set(Object.keys(pillars)), thread: "", selected: null, hover: null };
  let worldFeatures, utahGeo, countryCentroid = {};
  let proj, zoomT = d3.zoomIdentity, zoom, gZoom, gOverlay;

  const activeStories = list => list.filter(s => state.pillars.has(s.pillar));
  const pillarColor = p => pillars[p].color;

  // ---------- Header bits ----------
  function renderStats() {
    $("#stats").innerHTML = [
      [stories.filter(s => !isPerson(s)).length, "articles"], [stories.filter(isPerson).length, "people"],
      [sites.length, "places in Utah"], [Object.keys(countries).length, "countries"]
    ].map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("");
    $("#hint-utah").textContent = `${point} a place in Utah to see its articles and the countries it reaches.`;
    $("#hint-world").textContent = `${point} a country to see what binds it to Utah.`;
  }

  function renderChips() {
    const wrap = $("#pillar-chips");
    wrap.innerHTML = Object.entries(pillars).map(([k, p]) =>
      `<button class="chip" data-p="${k}" aria-pressed="true" title="${esc(p.desc)}"><i style="background:${p.color}"></i>${p.short}</button>`).join("") +
      `<button class="chip clear" id="clear-filters" hidden>Show all</button>`;
    wrap.querySelectorAll(".chip[data-p]").forEach(b => b.addEventListener("click", () => {
      const k = b.dataset.p;
      if (state.pillars.size === NP) state.pillars = new Set([k]);
      else if (state.pillars.has(k)) { state.pillars.delete(k); if (!state.pillars.size) state.pillars = new Set(Object.keys(pillars)); }
      else state.pillars.add(k);
      syncChips(); applyFilters();
    }));
    $("#clear-filters").addEventListener("click", () => { state.pillars = new Set(Object.keys(pillars)); syncChips(); applyFilters(); });
    $("#pillar-key").innerHTML = Object.values(pillars).map(p => `<li><i style="background:${p.color}"></i><b>${p.name}.</b> ${p.desc}</li>`).join("");
  }
  function syncChips() {
    document.querySelectorAll(".chip[data-p]").forEach(c => c.setAttribute("aria-pressed", state.pillars.has(c.dataset.p)));
    $("#clear-filters").hidden = state.pillars.size === NP;
  }

  function renderJumpLists() {
    const byName = (a, b) => a.name.localeCompare(b.name);
    $("#jump-site").innerHTML = `<option value="">Jump to a place…</option>` +
      sites.filter(s => storiesBySite.has(s.id)).sort(byName).map(s => `<option value="${s.id}">${esc(s.name)} (${esc(s.place)})</option>`).join("");
    $("#jump-country").innerHTML = `<option value="">Jump to a country…</option>` +
      Object.values(countries).sort(byName).map(c => `<option value="${c.id}">${c.flag} ${esc(c.name)}</option>`).join("");
    $("#thread").innerHTML = `<option value="">All ties</option>` + Object.entries(THREADS).map(([k, t]) => `<option value="${k}">${t.name}</option>`).join("");
  }

  // ---------- Map setup ----------
  function size() { const r = svg.node().getBoundingClientRect(); return [r.width, r.height]; }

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
    const pad = narrow() ? 26 : Math.max(70, Math.min(w, h) * 0.14);
    proj = d3.geoConicConformal().parallels([38, 41.5]).rotate([111.6, 0])
      .fitExtent([[pad, pad * 0.75], [w - pad, h - pad * 0.75]], utahGeo.state);
    const path = d3.geoPath(proj);

    gZoom.append("path").datum(utahGeo.state).attr("class", "utah-state").attr("d", path).attr("vector-effect", "non-scaling-stroke");
    gZoom.append("g").selectAll("path").data(utahGeo.counties).join("path").attr("class", "county").attr("d", path).attr("vector-effect", "non-scaling-stroke");

    const hex = r => d3.range(6).map(i => { const a = Math.PI / 3 * i - Math.PI / 2; return [r * Math.cos(a), r * Math.sin(a)]; });
    const siteData = sites.filter(s => storiesBySite.has(s.id));
    const g = gZoom.append("g").selectAll("g.site").data(siteData, d => d.id).join("g")
      .attr("class", "site").attr("tabindex", 0).attr("role", "button")
      .attr("aria-label", d => `${d.name}, ${d.place}: ${(storiesBySite.get(d.id) || []).length} articles`)
      .attr("transform", d => `translate(${proj([d.lon, d.lat])})`);
    const inner = g.append("g").attr("class", "marker");
    inner.append("circle").attr("class", "hit").attr("r", d => radius(d) + 8);
    inner.append("circle").attr("class", "halo").attr("r", d => radius(d) + 4).attr("stroke", d => pillarColor(sitePillar(d.id)));
    inner.append("path").attr("class", "hex").attr("d", d => "M" + hex(radius(d)).join("L") + "Z").attr("fill", d => pillarColor(sitePillar(d.id)));
    // Labels on the side with room: right of the marker, or left when near the east edge or a crowded neighbor
    const leftIds = new Set(["promontory", "white-mesa", "midway", "park-city", "grantsville", "garland"]);
    inner.append("text").attr("class", "site-label")
      .attr("text-anchor", d => (leftIds.has(d.id) || proj([d.lon, d.lat])[0] > w * 0.7) ? "end" : "start")
      .attr("x", function (d) { return (d3.select(this).attr("text-anchor") === "end" ? -1 : 1) * (radius(d) + 5); })
      .attr("y", 4).text(d => d.label || d.name.replace(/ \(.+\)/, ""));

    if (!touch) {
      g.on("mouseenter", (e, d) => hoverSite(d, e)).on("mousemove", e => moveTip(e)).on("mouseleave", () => hoverSite(null));
    }
    g.on("focus", (e, d) => hoverSite(d, e)).on("blur", () => hoverSite(null))
      .on("click", (e, d) => { e.stopPropagation(); clickSite(d, e); })
      .on("keydown", (e, d) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select("site", d.id, e); } });

    zoom = d3.zoom().scaleExtent([1, 24]).translateExtent([[-w, -h], [2 * w, 2 * h]])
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
    svg.on("click", () => { hidePop(); if (state.selected) { state.selected = null; renderIntro(); drawRays(null); markActive(); setRoute(""); } });
    updateLabels();
    $("#legend").innerHTML = `<div class="row wide">Hexagon size = number of articles; color = main category</div><div class="row wide">Dotted rays point toward the countries a place reaches</div><div class="row">${touch ? "Pinch" : "Scroll or pinch"} to zoom</div>`;
    markActive();
  }

  const radius = d => (narrow() ? 0.72 : 1) * (6 + 2.6 * Math.sqrt((storiesBySite.get(d.id) || []).length));

  function updateLabels() {
    // Show every label when zoomed in; otherwise only the places that stand alone.
    const outlying = ["white-mesa", "topaz", "dugway", "spor", "hill-afb", "usu", "millard", "promontory", "park-city", "ephraim", "spanish-fork", "midway", "gsl"];
    const threshold = narrow() ? 4 : 2.6;
    const labels = gZoom.selectAll(".site-label").style("display", d =>
      zoomT.k >= threshold || (!narrow() && outlying.includes(d.id)) || (narrow() && zoomT.k >= 1.6 && outlying.includes(d.id)) ? null : "none");
    // Hide labels that would collide with a busier place's label
    const shown = [];
    labels.filter(function () { return this.style.display !== "none"; }).nodes()
      .sort((a, b) => (storiesBySite.get(d3.select(b).datum().id) || []).length - (storiesBySite.get(d3.select(a).datum().id) || []).length)
      .forEach(n => {
        const r = n.getBoundingClientRect();
        if (shown.some(q => r.left < q.right + 2 && r.right > q.left - 2 && r.top < q.bottom && r.bottom > q.top)) n.style.display = "none";
        else shown.push(r);
      });
  }

  function zoomTo(bounds) {
    const [w, h] = size();
    const [[x0, y0], [x1, y1]] = bounds.map(p => proj(p));
    const k = Math.min(24, 0.85 / Math.max(Math.abs(x1 - x0) / w, Math.abs(y1 - y0) / h));
    const t = d3.zoomIdentity.translate(w / 2, h / 2).scale(k).translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
    svg.transition().duration(750).call(zoom.transform, t);
  }
  function setZoomState(which) {
    document.querySelectorAll("[data-zoom]").forEach(b => b.setAttribute("aria-pressed", b.dataset.zoom === which));
  }

  // Taps in crowded areas: offer a list of the nearby places instead of guessing.
  function clickSite(d, e) {
    const p = zoomT.apply(proj([d.lon, d.lat]));
    const near = sites.filter(s => storiesBySite.has(s.id)).filter(s => {
      const q = zoomT.apply(proj([s.lon, s.lat]));
      return Math.hypot(q[0] - p[0], q[1] - p[1]) < (touch ? 30 : 14);
    });
    if (near.length > 6) {
      // A dense cluster: zoom in around the tap so the places separate
      hidePop();
      svg.transition().duration(650).call(zoom.scaleBy, Math.min(4, 24 / zoomT.k), p);
    } else if (near.length > 1) showChooser(near, e);
    else select("site", d.id, e);
  }
  function showChooser(list, ev) {
    hideTip();
    pop.innerHTML = `<button class="x" aria-label="Close">×</button><h4>${list.length} places here</h4><p class="sum">Pick one, or zoom in to separate them.</p>
      ${list.map(s => `<button class="read" data-site="${s.id}"><i style="background:${pillarColor(sitePillar(s.id))}"></i><span>${esc(s.name)}</span><b>${(storiesBySite.get(s.id) || []).length}</b></button>`).join("")}`;
    placePop(ev);
    pop.querySelector(".x").onclick = hidePop;
    pop.querySelectorAll("[data-site]").forEach(b => b.onclick = e => { e.stopPropagation(); select("site", b.dataset.site, null); });
  }

  // Bearing-based rays out to the countries a site reaches
  function bearing([lon1, lat1], [lon2, lat2]) {
    const r = Math.PI / 180, f1 = lat1 * r, f2 = lat2 * r, dl = (lon2 - lon1) * r;
    return Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl));
  }
  function drawRays(site) {
    gOverlay.selectAll(".rays").remove();
    if (state.mode !== "utah" || !site) return;
    const ids = siteCountries(site.id).filter(id => countryCentroid[id]);
    if (!ids.length) return;
    const [w, h] = size();
    const p = zoomT.apply(proj([site.lon, site.lat]));
    const c = [w / 2, h / 2];
    const R = Math.min(w, h) / 2 - 16;
    const color = pillarColor(sitePillar(site.id));
    let items = ids.map(id => {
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
      .attr("d", it => `M${p}L${it.label}`).attr("stroke-dashoffset", 200).transition().duration(500).attr("stroke-dashoffset", 0);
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
    const flags = siteCountries(site.id).map(id => countries[id]?.flag).join(" ");
    tooltip.innerHTML = `<h4>${esc(site.name)}</h4><div class="place">${esc(site.place)}</div>
      <ul>${list.map(s => `<li><i style="background:${pillarColor(s.pillar)}"></i>${esc(s.title)}</li>`).join("") || "<li>No articles in the selected categories</li>"}</ul>
      ${flags ? `<div class="flags">${flags}</div>` : ""}<div class="cta">${e?.type === "focus" ? "Press Enter" : "Click"} for the articles</div>`;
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
    const cs = gZoom.append("g").selectAll("path").data(worldFeatures).join("path")
      .attr("class", d => "country" + (countries[d.id] ? " tied" : ""))
      .attr("d", path).style("fill", d => countries[d.id] ? color(tieCount(d.id)) : null)
      .attr("vector-effect", "non-scaling-stroke")
      .on("click", (e, d) => { e.stopPropagation(); if (countries[d.id]) select("country", d.id, e); });
    if (!touch) cs.on("mouseenter", (e, d) => countries[d.id] && hoverCountry(d.id, e)).on("mousemove", e => moveTip(e)).on("mouseleave", () => hoverCountry(null));

    const islands = worldFeatures.filter(f => countries[f.id] && path.area(f) < (narrow() ? 10 : 30));
    const is = gZoom.append("g").selectAll("circle").data(islands).join("circle")
      .attr("class", "island").attr("r", touch ? 6 : 5).attr("transform", d => `translate(${proj(d3.geoCentroid(d))})`)
      .on("click", (e, d) => { e.stopPropagation(); select("country", d.id, e); });
    if (!touch) is.on("mouseenter", (e, d) => hoverCountry(d.id, e)).on("mousemove", e => moveTip(e)).on("mouseleave", () => hoverCountry(null));

    gZoom.append("g").attr("class", "arcs");
    const pin = gZoom.append("g").attr("class", "utah-pin").attr("transform", `translate(${proj(UTAH)})`);
    pin.append("circle").attr("class", "ring").attr("r", 6);
    pin.append("circle").attr("class", "core").attr("r", 4.5);
    pin.append("title").text("Utah");

    zoom = d3.zoom().scaleExtent([1, 12]).translateExtent([[0, 0], [w, h]])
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
    svg.on("click", () => { hidePop(); if (state.selected) { state.selected = null; renderIntro(); drawArcs(threadIds()); setRoute("world"); } });
    $("#legend").innerHTML = `<div class="row"><span class="swatch"></span> brighter = more ties to Utah</div><div class="row">${touch ? "Pinch" : "Scroll or pinch"} to zoom; use the country list for small countries</div>`;
    drawArcs(threadIds());
  }

  function tieCount(id) { return (countries[id]?.ties.length || 0) + (storiesByCountry.get(id)?.length || 0); }
  const threadIds = () => state.thread ? THREADS[state.thread].ids : [];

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
    tooltip.innerHTML = `<h4>${c.flag} ${esc(c.name)}</h4><div class="place">${list.length} ${list.length === 1 ? "article" : "articles"} · ${c.ties.length} ${c.ties.length === 1 ? "tie" : "ties"}</div>
      <ul>${c.ties.slice(0, 4).map(t => `<li><i style="background:var(--honey)"></i>${esc(t)}</li>`).join("")}</ul><div class="cta">Click for the articles</div>`;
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

  // ---------- Filters ----------
  function applyFilters() {
    if (state.mode === "utah") gZoom?.selectAll(".site").classed("dim", d => !activeStories(storiesBySite.get(d.id) || []).length);
    else gZoom?.selectAll(".country.tied").classed("dim", d => !activeStories(storiesByCountry.get(d.id) || []).length);
    document.querySelectorAll(".card").forEach(c => c.classList.toggle("hidden", !state.pillars.has(c.dataset.p)));
    if (state.selected) renderSelection();
  }

  // ---------- Panel ----------
  function storyButton(s) {
    return `<button class="story-link" style="--c:${pillarColor(s.pillar)}" data-story="${s.id}"><small>${pillars[s.pillar].short}</small><strong>${esc(s.title)}</strong><span>${esc(s.dek)}</span></button>`;
  }
  function wire(root) {
    root.querySelectorAll("[data-story]").forEach(b => b.addEventListener("click", () => openStory(b.dataset.story)));
    root.querySelectorAll("[data-country]").forEach(b => b.addEventListener("click", () => goCountry(b.dataset.country)));
    root.querySelectorAll("[data-site]").forEach(b => b.addEventListener("click", () => goSite(b.dataset.site)));
    root.querySelectorAll("[data-thread]").forEach(b => b.addEventListener("click", () => { setMode("world"); setThread(b.dataset.thread); }));
  }

  function renderIntro() {
    const picks = ["state-by-state", "hill-afb", "icelanders", "halvorsen"].map(id => storyById[id]);
    panel.innerHTML = state.mode === "utah" ? `
      <div class="intro"><div class="eyebrow">Utah in the World</div>
      <h3>Every place here has a foreign policy.</h3>
      <ol class="how"><li>${point} a hexagon to see its articles. Dotted rays point toward the countries it reaches; ${pointLower} a flag to open that country.</li>
      <li>Crowded spot? Use <b>Zoom to the Wasatch Front</b>, pinch to zoom, or pick from <b>Jump to a place</b>.</li>
      <li>Switch to <b>The World</b> to start from a country instead.</li></ol>
      <h5>Start here</h5>${picks.map(storyButton).join("")}</div>` : `
      <div class="intro"><div class="eyebrow">The World</div>
      <h3>Utah's ties, country by country.</h3>
      <ol class="how"><li>Brighter countries have more ties to Utah.</li><li>${point} a country to draw the line home and see the full picture.</li><li>Pick a thread to see a whole network at once.</li></ol>
      <h5>Threads</h5>${Object.entries(THREADS).map(([k, t]) => `<button class="pill" data-thread="${k}" title="${esc(t.text)}">${t.name}</button>`).join("")}</div>`;
    wire(panel);
  }

  function renderSelection() {
    const sel = state.selected;
    if (sel.type === "site") {
      const s = siteById[sel.id];
      const list = activeStories(storiesBySite.get(s.id) || []);
      const reach = siteCountries(s.id);
      panel.innerHTML = `<div class="eyebrow">${esc(s.place)}</div><h3>${esc(s.name)}</h3>
        <h5>${list.length} ${list.length === 1 ? "article" : "articles"}</h5>${list.map(storyButton).join("") || "<p>No articles in the selected categories.</p>"}
        ${reach.length ? `<h5>Reaches</h5>${reach.map(id => `<button class="pill" data-country="${id}">${countries[id].flag} ${esc(countries[id].name)}</button>`).join("")}` : ""}`;
    } else {
      const c = countries[sel.id];
      const list = activeStories(storiesByCountry.get(sel.id) || []);
      const linkedSites = [...new Set(list.map(s => s.site))];
      panel.innerHTML = `<div class="flag-big">${c.flag}</div><h3>${esc(c.name)}</h3><p>${esc(c.summary)}</p>
        <h5>Ties to Utah</h5><ul class="ties">${c.ties.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
        ${list.length ? `<h5>Articles</h5>${list.map(storyButton).join("")}` : ""}
        ${linkedSites.length ? `<h5>Where it happens in Utah</h5>${linkedSites.map(id => `<button class="pill" data-site="${id}">⬢ ${esc(siteById[id].name)}</button>`).join("")}` : ""}
        ${c.sources && c.sources.length ? `<h5>Sources</h5><ol class="src">${c.sources.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ol>` : ""}
        <p><button class="linkish" data-feedback="error" data-ctx="Country: ${esc(c.name)}">Report an error about ${esc(c.name)}</button></p>`;
      panel.querySelector("[data-feedback]").addEventListener("click", e => openFeedback(e.target.dataset.feedback, e.target.dataset.ctx));
    }
    wire(panel);
  }

  function select(type, id, ev) {
    state.selected = { type, id };
    renderSelection();
    showPop(type, id, ev);
    if (type === "site") { markActive(); drawRays(siteById[id]); }
    else drawArcs([...new Set([...threadIds(), id])], id);
    setRoute(type === "site" ? `site/${id}` : `country/${countries[id].slug}`);
    $("#jump-site").value = type === "site" ? id : "";
    $("#jump-country").value = type === "country" ? id : "";
  }
  function markActive() { gZoom?.selectAll(".site").classed("active", d => state.selected?.type === "site" && state.selected.id === d.id); }

  function goSite(id) {
    setMode("utah");
    select("site", id, "defer");
    const s = siteById[id];
    const d = narrow() ? 0.12 : 0.4;
    zoomTo([[s.lon - d, s.lat + d * 0.75], [s.lon + d, s.lat - d * 0.75]]);
  }
  function goCountry(id) { setMode("world"); select("country", id); }

  // ---------- Modes & threads ----------
  function setMode(m, fromTab) {
    if (state.mode === m) return;
    state.mode = m; state.selected = null; state.hover = null; hideTip(); hidePop();
    document.body.classList.toggle("mode-utah", m === "utah");
    document.body.classList.toggle("mode-world", m === "world");
    document.querySelectorAll(".modes button").forEach(b => b.setAttribute("aria-selected", b.dataset.mode === m));
    render();
    setRoute(m === "world" ? "world" : "");
    // Bring the map into view so the change is visible
    const top = $(".controls").getBoundingClientRect().top;
    if (fromTab && (top < 0 || top > innerHeight * 0.6)) $(".controls").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function setThread(t) {
    state.thread = t; $("#thread").value = t;
    $("#thread-desc").textContent = t ? THREADS[t].text : "Pick a thread to draw a whole network of countries at once.";
    if (t) {
      const th = THREADS[t];
      panel.innerHTML = `<div class="eyebrow">Thread</div><h3>${th.name}</h3><p>${th.text}</p>
        <h5>Countries</h5>${th.ids.filter(id => countries[id]).map(id => `<button class="pill" data-country="${id}">${countries[id].flag} ${esc(countries[id].name)}</button>`).join("")}
        <h5>Where it starts in Utah</h5><button class="pill" data-site="${th.site}">⬢ ${esc(siteById[th.site].name)}</button>`;
      wire(panel);
      state.selected = null;
    } else renderIntro();
    drawArcs(threadIds());
  }
  function resetView() {
    hidePop(); state.selected = null; state.hover = null; hideTip();
    if (state.mode === "utah") { drawRays(null); markActive(); setZoomState("all"); }
    else { state.thread = ""; $("#thread").value = ""; setThread(""); }
    svg.transition().duration(600).call(zoom.transform, d3.zoomIdentity);
    renderIntro(); setRoute(state.mode === "world" ? "world" : "");
    $("#jump-site").value = ""; $("#jump-country").value = "";
  }

  // ---------- Popover: direct links on click ----------
  const pop = $("#pop");
  function hidePop() { pop.hidden = true; }
  function popPoint(type, id) {
    const ll = type === "site" ? [siteById[id].lon, siteById[id].lat] : countryCentroid[id];
    return ll ? zoomT.apply(proj(ll)) : [40, 40];
  }
  function placePop(ev, type, id) {
    pop.hidden = false;
    const wrap = $(".map-wrap").getBoundingClientRect();
    let x, y;
    if (ev && ev.clientX) { x = ev.clientX - wrap.left; y = ev.clientY - wrap.top; }
    else [x, y] = type ? popPoint(type, id) : [wrap.width / 2, wrap.height / 2];
    const pw = pop.offsetWidth, ph = pop.offsetHeight;
    let left = x + 18, top = y - 20;
    if (left + pw > wrap.width - 12) left = x - pw - 18;
    if (left < 12) left = Math.max(12, (wrap.width - pw) / 2);
    top = Math.min(Math.max(12, top), wrap.height - ph - 12);
    pop.style.left = left + "px"; pop.style.top = top + "px";
  }
  function showPop(type, id, ev) {
    if (ev === "defer") { setTimeout(() => showPop(type, id), 800); return; }
    const all = type === "site" ? (storiesBySite.get(id) || []) : (storiesByCountry.get(id) || []);
    const list = activeStories(all);
    const head = type === "site"
      ? `<h4>${esc(siteById[id].name)}</h4><div class="place">${esc(siteById[id].place)}</div>`
      : `<h4>${countries[id].flag} ${esc(countries[id].name)}</h4><p class="sum">${esc(countries[id].summary)}</p>`;
    pop.innerHTML = `<button class="x" aria-label="Close">×</button>${head}
      ${list.map(s => `<button class="read" data-story="${s.id}"><i style="background:${pillarColor(s.pillar)}"></i><span>${esc(s.title)}</span><b>Read →</b></button>`).join("") || `<p class="sum">No articles in the selected categories.</p>`}
      ${type === "country" ? `<button class="more" data-more>See every tie to Utah</button>` : ""}`;
    hideTip();
    placePop(ev, type, id);
    pop.querySelector(".x").onclick = hidePop;
    pop.querySelectorAll("[data-story]").forEach(b => b.onclick = () => openStory(b.dataset.story));
    const more = pop.querySelector("[data-more]");
    if (more) more.onclick = () => { hidePop(); panel.scrollIntoView({ behavior: "smooth", block: "start" }); };
  }

  // ---------- Theme ----------
  const themeBtn = $("#theme");
  function syncThemeBtn() {
    const t = document.documentElement.dataset.theme;
    themeBtn.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
    themeBtn.title = themeBtn.getAttribute("aria-label");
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
  let lastFocus = null, routeBeforeStory = "";
  function openStory(id) {
    const s = storyById[id]; if (!s) return;
    hidePop(); closeSearch();
    if (!drawer.classList.contains("open")) { lastFocus = document.activeElement; routeBeforeStory = currentRoute(); }
    const p = pillars[s.pillar];
    const siblings = stories.filter(x => x.pillar === s.pillar);
    const i = siblings.indexOf(s);
    const prev = siblings[i - 1], next = siblings[i + 1];
    const site = siteById[s.site];
    drawer.style.setProperty("--c", p.color);
    drawer.innerHTML = `<button class="close" aria-label="Close article">×</button>
      <div class="eyebrow">${p.name}</div><h2 id="drawer-title">${esc(s.title)}</h2>
      ${s.role ? `<p class="role">${esc(s.role)}${s.years ? ` · ${esc(s.years)}` : ""}</p>` : ""}
      <p class="dek">${esc(s.dek)}</p>
      <div class="readmeta">${Math.max(1, Math.round(s.body.join(" ").split(/\s+/).length / 200))} min read · ${s.sources.length} sources · reviewed ${BD.reviewed}</div>
      <div class="meta">
        <button class="pill" data-site="${s.site}">⬢ ${esc(site.name)}, ${esc(site.place)}</button>
        ${s.countries.filter(c => countries[c]).map(c => `<button class="pill" data-country="${c}">${countries[c].flag} ${esc(countries[c].name)}</button>`).join("")}</div>
      <div class="body">${s.body.map(t => `<p>${esc(t)}</p>`).join("")}</div>
      ${s.sources.length ? `<h5>Sources</h5><ol class="sources">${s.sources.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a> <span class="host">${new URL(u).hostname.replace(/^www\./, "")}</span></li>`).join("")}</ol>` : ""}
      <div class="article-actions">
        <button class="ghost small" data-share>Share</button>
        <button class="ghost small" data-feedback="error">Report an error</button>
        <button class="ghost small" data-feedback="suggestion">Suggest a related tie</button>
      </div>
      <div class="nav">${prev ? `<button data-story="${prev.id}">← Previous<strong>${esc(prev.title)}</strong></button>` : "<span></span>"}
        ${next ? `<button data-story="${next.id}">Next →<strong>${esc(next.title)}</strong></button>` : ""}</div>`;
    drawer.setAttribute("aria-labelledby", "drawer-title");
    drawer.querySelector(".close").addEventListener("click", closeStory);
    drawer.querySelectorAll("[data-story]").forEach(b => b.addEventListener("click", () => openStory(b.dataset.story)));
    drawer.querySelectorAll("[data-site]").forEach(b => b.addEventListener("click", () => { closeStory(true); goSite(b.dataset.site); }));
    drawer.querySelectorAll("[data-country]").forEach(b => b.addEventListener("click", () => { closeStory(true); goCountry(b.dataset.country); }));
    drawer.querySelectorAll("[data-feedback]").forEach(b => b.addEventListener("click", () => openFeedback(b.dataset.feedback, `Article: ${s.title}`)));
    drawer.querySelector("[data-share]").addEventListener("click", async e => {
      const url = location.origin + "/story/" + s.id;
      try { if (navigator.share) await navigator.share({ title: s.title, text: s.dek, url }); else { await navigator.clipboard.writeText(url); e.target.textContent = "Link copied"; } }
      catch (err) { /* share cancelled */ }
    });
    drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); scrim.hidden = false;
    document.body.classList.add("drawer-open");
    drawer.scrollTop = 0; drawer.focus();
    setRoute(`story/${id}`);
  }
  function closeStory(silent) {
    if (!drawer.classList.contains("open")) return;
    drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); scrim.hidden = true;
    document.body.classList.remove("drawer-open");
    if (!silent) { setRoute(routeBeforeStory); lastFocus?.focus?.(); }
  }
  scrim.addEventListener("click", () => closeStory());

  // ---------- Timeline, people & index ----------
  function renderTimeline() {
    const now = new Date().getFullYear();
    $("#timeline").innerHTML = timeline.map(t => `<button class="moment${t.year > now ? " future" : ""}" style="--c:${pillarColor(storyById[t.story].pillar)}" data-story="${t.story}"><b>${t.year}</b><span>${esc(t.label)}</span></button>`).join("");
    document.querySelectorAll(".moment").forEach(b => {
      b.addEventListener("click", () => openStory(b.dataset.story));
      if (!touch) {
        b.addEventListener("mouseenter", () => { if (state.mode === "utah") hoverSiteFromOutside(siteById[storyById[b.dataset.story].site]); });
        b.addEventListener("mouseleave", () => { if (state.mode === "utah") hoverSiteFromOutside(null); });
      }
    });
  }
  function hoverSiteFromOutside(s) {
    gZoom.selectAll(".site").classed("active", d => (s && d.id === s.id) || (state.selected?.type === "site" && state.selected.id === d.id));
    drawRays(s || (state.selected?.type === "site" ? siteById[state.selected.id] : null));
  }
  function renderPeople() {
    $("#people").innerHTML = stories.filter(isPerson).map(s => {
      const initials = s.title.replace(/\b(Jr|Sr)\.?/g, "").split(/\s+/).filter(Boolean).map(w => w[0]).filter(ch => /[A-Z]/.test(ch));
      const flags = s.countries.map(c => countries[c]?.flag).join(" ");
      return `<button class="person" data-story="${s.id}"><span class="mono" aria-hidden="true">${initials[0] || ""}${initials[initials.length - 1] || ""}</span>
        <span class="who"><strong>${esc(s.title)}</strong><small>${esc(s.role || "")}${s.years ? ` · ${esc(s.years)}` : ""}</small><span>${esc(s.dek)}</span>${flags ? `<em>${flags}</em>` : ""}</span></button>`;
    }).join("");
    wire($("#people"));
  }
  function renderIndex() {
    const groups = Object.entries(pillars).filter(([k]) => k !== "people");
    $("#index").innerHTML = groups.map(([k, p]) => `<div class="index-group"><h3 class="group-title" style="--c:${p.color}">${p.name}</h3><p class="group-desc">${p.desc}</p>
      <div class="index-grid">${stories.filter(s => s.pillar === k).map(s => `<button class="card" data-p="${s.pillar}" style="--c:${p.color}" data-story="${s.id}">
      <div class="eyebrow">${esc(siteById[s.site].place)}</div><h4>${esc(s.title)}</h4><p>${esc(s.dek)}</p></button>`).join("")}</div></div>`).join("");
    document.querySelectorAll(".card").forEach(b => b.addEventListener("click", () => openStory(b.dataset.story)));
  }
  function renderInvolved() {
    $("#involved").innerHTML = getInvolved.map(g => `<div class="involve"><h3>${esc(g.title)}</h3><p>${esc(g.text)}</p><a href="${g.url}" target="_blank" rel="noopener">${esc(g.org)} →</a></div>`).join("");
  }

  // ---------- Search ----------
  const searchEl = $("#search"), input = $("#search-input"), results = $("#search-results");
  let items = [], cursor = 0;
  const index = [
    ...stories.map(s => ({ kind: isPerson(s) ? "Person" : "Article", label: s.title, sub: isPerson(s) ? (s.role || "People") : pillars[s.pillar].short, title: s.title, mid: `${s.dek} ${s.role || ""}`, body: s.body.join(" "), go: () => openStory(s.id) })),
    ...sites.filter(s => storiesBySite.has(s.id)).map(s => ({ kind: "Place", label: s.name, sub: s.place, title: `${s.name} ${s.label || ""}`, mid: s.place, body: "", go: () => goSite(s.id) })),
    ...Object.values(countries).map(c => ({ kind: "Country", label: `${c.flag} ${c.name}`, sub: `${c.ties.length} ${c.ties.length === 1 ? "tie" : "ties"}`, title: c.name, mid: c.summary, body: c.ties.join(" "), go: () => goCountry(c.id) }))
  ];
  const kindRank = { Person: 0, Country: 1, Place: 2, Article: 3 };
  function score(it, q) {
    const t = it.title.toLowerCase();
    if (t === q) return 100;
    const words = t.split(/[^a-z0-9]+/);
    if (t.startsWith(q)) return 90;
    if (words.some(w => w.startsWith(q))) return 80;
    if (t.includes(q)) return 70;
    if (it.mid.toLowerCase().includes(q)) return 40;
    if (it.body.toLowerCase().includes(q)) return 10;
    return 0;
  }
  function openSearch() { searchEl.hidden = false; input.value = ""; runSearch(); input.focus(); }
  function closeSearch() { searchEl.hidden = true; }
  function runSearch() {
    const q = input.value.trim().toLowerCase();
    items = q ? index.map(it => ({ it, s: score(it, q) })).filter(x => x.s > 0)
      .sort((a, b) => b.s - a.s || kindRank[a.it.kind] - kindRank[b.it.kind] || a.it.label.localeCompare(b.it.label)).slice(0, 14).map(x => x.it)
      : index.filter(i => i.kind === "Person").slice(0, 4).concat(index.filter(i => i.kind === "Article").slice(0, 4));
    cursor = 0;
    results.innerHTML = items.map((it, i) => `<li role="option" id="opt-${i}" aria-selected="${i === cursor}" data-i="${i}">${esc(it.label)}<small>${it.kind} · ${esc(it.sub)}</small></li>`).join("")
      || `<li class="empty">No matches for “${esc(input.value)}”. Try a country, a town, or a person's last name — or <button class="linkish" id="suggest-from-search">suggest a tie we're missing</button>.</li>`;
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
    if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName) && feedbackEl.hidden) { e.preventDefault(); openSearch(); }
    if (e.key === "Escape") {
      if (!feedbackEl.hidden) closeFeedback();
      else if (!searchEl.hidden) closeSearch();
      else if (drawer.classList.contains("open")) closeStory();
      else hidePop();
    }
  });

  // ---------- Feedback ----------
  const feedbackEl = $("#feedback"), fbForm = $("#feedback-form"), fbStatus = $("#fb-status");
  function openFeedback(kind, ctx) {
    fbForm.reset(); fbStatus.textContent = ""; fbForm.querySelector("button[type=submit]").disabled = false;
    fbForm.kind.value = kind || "suggestion";
    fbForm.context.value = ctx || (drawer.classList.contains("open") ? `Article: ${$("#drawer-title")?.textContent}` : "");
    syncFbKind();
    feedbackEl.hidden = false; fbForm.message.focus();
  }
  function closeFeedback() { feedbackEl.hidden = true; }
  function syncFbKind() {
    const err = fbForm.kind.value === "error";
    $("#fb-title").textContent = err ? "Report an error" : "Suggest a tie";
    fbForm.message.placeholder = err ? "What's wrong, and what's the correct information? A link to a source helps." : "Which Utah place, person, or organization is connected to which country, and how? A link to a source helps.";
  }
  fbForm.querySelectorAll("input[name=kind]").forEach(r => r.addEventListener("change", syncFbKind));
  $("#fb-cancel").addEventListener("click", closeFeedback);
  feedbackEl.addEventListener("click", e => { if (e.target === feedbackEl) closeFeedback(); });
  fbForm.addEventListener("submit", async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(fbForm));
    data.page = location.pathname;
    const btn = fbForm.querySelector("button[type=submit]");
    btn.disabled = true; fbStatus.textContent = "Sending…";
    try {
      const r = await fetch("/api/feedback", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Something went wrong.");
      fbStatus.textContent = "Thank you. Your note was sent to the editor.";
      setTimeout(closeFeedback, 1800);
    } catch (err) { fbStatus.textContent = err.message + " Please try again."; btn.disabled = false; }
  });
  document.querySelectorAll("[data-open-feedback]").forEach(b => b.addEventListener("click", () => openFeedback(b.dataset.openFeedback)));

  // ---------- Routing (real paths so shared links get their own previews) ----------
  let silent = false;
  function currentRoute() { return location.pathname.replace(/^\/+|\/+$/g, ""); }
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
    history.replaceState(null, "", "/" + route);
    silent = false;
  }
  function route() {
    // Old links used hashes (#story/x, #country/504). Convert them.
    let r = currentRoute();
    if (location.hash.length > 1) { r = location.hash.slice(1); history.replaceState(null, "", "/" + r); }
    let [type, id] = r.split("/");
    if (type === "country" && countries[id]) id = countries[id].slug;
    if (type === "story" && storyById[id]) { openStory(id); document.title = titleFor(r); return; }
    closeStory(true);
    if (type === "site" && siteById[id]) goSite(id);
    else if (type === "country" && countryBySlug[id]) goCountry(countryBySlug[id]);
    else if (type === "world") setMode("world");
    document.title = titleFor(currentRoute());
  }
  window.addEventListener("popstate", () => { if (!silent) route(); });
  window.addEventListener("hashchange", () => { if (!silent) route(); });

  // ---------- Wiring ----------
  document.querySelectorAll(".modes button").forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode, true)));
  $("#thread").addEventListener("change", e => setThread(e.target.value));
  $("#jump-site").addEventListener("change", e => e.target.value && goSite(e.target.value));
  $("#jump-country").addEventListener("change", e => e.target.value && goCountry(e.target.value));
  $("#zoom-wasatch").addEventListener("click", () => { hidePop(); zoomTo(narrow() ? [[-112.0, 40.85], [-111.75, 40.65]] : [[-112.15, 41.25], [-111.55, 40.15]]); setZoomState("wasatch"); });
  $("#zoom-reset").addEventListener("click", () => { svg.transition().duration(600).call(zoom.transform, d3.zoomIdentity); setZoomState("all"); });
  document.querySelectorAll(".reset-view").forEach(b => b.addEventListener("click", resetView));
  $("#surprise").addEventListener("click", () => {
    const pool = activeStories(stories);
    const s = pool[Math.floor(Math.random() * pool.length)];
    if (state.mode === "utah") select("site", s.site);
    openStory(s.id);
  });
  let rT, lastW = innerWidth;
  window.addEventListener("resize", () => { if (touch && innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rT); rT = setTimeout(render, 150); });

  // ---------- Load ----------
  Promise.all([d3.json("/data/utah.json"), d3.json("/data/world-50m.json")]).then(([u, w]) => {
    utahGeo = u;
    worldFeatures = topojson.feature(w, w.objects.countries).features;
    worldFeatures.forEach(f => { if (countries[f.id]) countryCentroid[f.id] = d3.geoCentroid(f); });
    countryCentroid["250"] = [2.5, 46.6];   // France without overseas territories
    countryCentroid["643"] = [60, 58];      // Russia, European-weighted
    countryCentroid["578"] = [9, 61];       // Norway without Svalbard
    document.body.classList.add("mode-utah");
    renderStats(); renderChips(); renderJumpLists(); setThread(""); renderTimeline(); renderPeople(); renderIndex(); renderInvolved();
    render();
    setZoomState("all");
    route();
  }).catch(err => {
    panel.innerHTML = `<h3>Map data failed to load</h3><p>${esc(err.message)}</p>`;
    console.error(err);
  });
})();
