/* Beehive Diplomacy — Passport Not Required (food map) */
(() => {
  const { eats, eatSources } = BD;
  const $ = s => document.querySelector(s);
  const svg = d3.select("#map");
  const tooltip = $("#tooltip"), panel = $("#panel");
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

  const CONT = {
    "Africa": { color: "#D9603F", emoji: "🌍" },
    "Asia": { color: "#D9708C", emoji: "🌏" },
    "Europe": { color: "#4F96D8", emoji: "🌍" },
    "North America": { color: "#D49A1E", emoji: "🌎" },
    "South America": { color: "#4FA83A", emoji: "🌎" },
    "Oceania": { color: "#2E9C94", emoji: "🌏" },
    "Around the world": { color: "#8C6FE0", emoji: "🌐" }
  };
  eats.forEach((e, i) => e.id = i);
  const state = { cont: "", selected: null };
  let proj, zoom, gZoom, zoomT = d3.zoomIdentity, utahGeo;

  // ---------- Stats, chips, list ----------
  const countries = new Set(eats.map(e => e.country));
  const towns = new Set(eats.map(e => e.address.split(",").slice(-1)[0].replace(/\(.*\)/, "").trim()));
  $("#eat-stats").innerHTML = [[eats.length, "places"], [Object.keys(CONT).length - 1, "continents"], [towns.size, "towns"]]
    .map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("");

  $("#cont-chips").innerHTML = `<button class="chip" data-c="" aria-pressed="true">Everywhere</button>` +
    Object.entries(CONT).map(([k, c]) => `<button class="chip" data-c="${k}" aria-pressed="false"><i style="background:${c.color}"></i>${k} <span class="muted">${eats.filter(e => e.continent === k).length}</span></button>`).join("");
  $("#cont-chips").querySelectorAll(".chip").forEach(b => b.addEventListener("click", () => setCont(state.cont === b.dataset.c ? "" : b.dataset.c)));

  const placeCard = e => `<button class="card eat-card" data-eat="${e.id}" style="--c:${CONT[e.continent].color}">
      <div class="eyebrow">${esc(e.country)} · ${esc(e.kind)}</div><h4>${esc(e.name)}</h4><p>${esc(e.note)}</p><p class="addr">${esc(e.address)}</p></button>`;
  $("#eat-list").innerHTML = Object.entries(CONT).map(([k, c]) => {
    const list = eats.filter(e => e.continent === k).sort((a, b) => a.name.localeCompare(b.name));
    return `<details class="topic" style="--c:${c.color}"><summary><span class="t-swatch"></span><span class="t-name">${k}<small>${[...new Set(list.map(e => e.country))].join(" · ")}</small></span><span class="t-count">${list.length}</span></summary>
      <div class="index-grid">${list.map(placeCard).join("")}</div></details>`;
  }).join("");
  $("#eat-list").querySelectorAll("[data-eat]").forEach(b => b.addEventListener("click", () => select(+b.dataset.eat, true)));

  function setCont(c) {
    state.cont = c;
    document.querySelectorAll("#cont-chips .chip").forEach(b => b.setAttribute("aria-pressed", b.dataset.c === c));
    gZoom?.selectAll(".site").classed("off", d => c && d.continent !== c);
    if (state.selected != null && c && eats[state.selected].continent !== c) clear(); else if (state.selected == null) intro();
    // Frame the places on this continent
    if (c && zoom) {
      const list = eats.filter(e => e.continent === c);
      let [x0, x1] = d3.extent(list, e => e.lon), [y0, y1] = d3.extent(list, e => e.lat);
      const padX = Math.max(0.03, (x1 - x0) * 0.15), padY = Math.max(0.025, (y1 - y0) * 0.15);
      zoomTo([[x0 - padX, y1 + padY], [x1 + padX, y0 - padY]]); setZoomState(null);
    } else if (zoom) { svg.transition().duration(speed(600)).call(zoom.transform, d3.zoomIdentity); setZoomState("all"); }
    const b = $("#banner");
    b.hidden = !c;
    b.innerHTML = c ? `<div><span><i style="background:${CONT[c].color}"></i>Showing <b>${c}</b> only</span><button data-clear>× Show all</button></div>` : "";
    b.querySelector("[data-clear]")?.addEventListener("click", e => { e.stopPropagation(); setCont(""); });
  }


  // ---------- Hex-plate hero: one hexagon per place, colored by continent ----------
  function renderPlate(){
    const el=$("#hex-plate"); if(!el)return;
    const order=Object.keys(CONT);
    const sorted=eats.slice().sort((a,b)=>order.indexOf(a.continent)-order.indexOf(b.continent)||a.name.localeCompare(b.name));
    const R=27,dx=R*1.74,dy=R*1.5,pos=[];
    for(let row=-7;row<=7;row++)for(let col=-7;col<=7;col++){
      const x=320+col*dx+(row%2?dx/2:0),y=292+row*dy;
      if(Math.hypot(x-320,y-292)<232&&Math.hypot(x-320,y-292)>34)pos.push([x,y]);
    }
    pos.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
    const chosen=sorted.map((e,i)=>pos[Math.floor(i*pos.length/sorted.length)]);
    chosen.sort((a,b)=>Math.atan2(a[1]-292,a[0]-320)-Math.atan2(b[1]-292,b[0]-320));
    const hex=(x,y,r)=>"M"+[0,1,2,3,4,5].map(i=>{const a=Math.PI/3*i-Math.PI/2;return (x+r*Math.cos(a)).toFixed(1)+","+(y+r*Math.sin(a)).toFixed(1)}).join("L")+"Z";
    const cells=sorted.map((e,i)=>{const [x,y]=chosen[i];return `<path class="plate-hex" data-eat="${e.id}" d="${hex(x,y,R-2.5)}" fill="${CONT[e.continent].color}"><title>${esc(e.name)} · ${esc(e.country)}</title></path>`}).join("");
    el.innerHTML=`<svg viewBox="0 0 640 600" aria-hidden="true">
      <g class="steam" fill="none" stroke-linecap="round">
        <path d="M245 58q-14-24 0-44" stroke="#D9603F"/><path d="M320 50q-14-26 0-48" stroke="#D49A1E"/><path d="M395 58q-14-24 0-44" stroke="#2E9C94"/>
      </g>
      <circle class="plate-rim" cx="320" cy="292" r="252"/><circle class="plate-face" cx="320" cy="292" r="238"/>
      ${cells}
      <g class="plate-center"><path d="${hex(320,292,34)}"/><text x="320" y="288" text-anchor="middle">UTAH</text><text x="320" y="306" text-anchor="middle">${eats.length} places</text></g>
</svg>
      <figcaption>Six continents, one table: every hexagon is a place on the food map. Tap one to find it below.</figcaption>
      <div class="plate-legend">${order.filter(k=>eats.some(e=>e.continent===k)).map(k=>`<button class="chip" data-cont="${k}"><i style="background:${CONT[k].color}"></i>${k} · ${eats.filter(e=>e.continent===k).length}</button>`).join("")}</div>`;
    el.querySelectorAll(".plate-hex").forEach(h=>h.addEventListener("click",()=>select(+h.dataset.eat,true)));
    el.querySelectorAll("[data-cont]").forEach(b=>b.addEventListener("click",()=>{setCont(b.dataset.cont);document.querySelector("#map-section").scrollIntoView({behavior:speed(1)?"smooth":"instant"})}));
  }
  renderPlate();

  // ---------- Panel ----------
  function setPanel(html, sheet) {
    panel.innerHTML = html;
    panel.classList.toggle("sheet", !!sheet);
    panel.scrollTop = 0;
    panel.querySelector("[data-close]")?.addEventListener("click", e => { e.stopPropagation(); clear(); });
    panel.querySelectorAll("[data-eat]").forEach(b => b.addEventListener("click", () => select(+b.dataset.eat)));
  }
  function intro() {
    const list = state.cont ? eats.filter(e => e.continent === state.cont) : eats;
    const picks = d3.shuffle(list.slice()).slice(0, 4);
    setPanel(`<div class="eyebrow">${state.cont || "Where to start"}</div><h3>${state.cont ? `${list.length} places to try` : "A few places to try"}</h3>
      ${picks.map(e => `<button class="story-link" style="--c:${CONT[e.continent].color}" data-eat="${e.id}"><small>${esc(e.country)}</small><strong>${esc(e.name)}</strong><span>${esc(e.note)}</span></button>`).join("")}`);
  }
  function select(id, fromList) {
    const e = eats[id];
    if (state.cont && e.continent !== state.cont) setCont("");
    state.selected = id;
    gZoom?.selectAll(".site").classed("active", d => d.id === id);
    const [title, url] = eatSources[e.src] || [];
    const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.name}, ${e.address.replace(/\(.*\)/, "")}, Utah`)}`;
    setPanel(`<button class="panel-close" data-close aria-label="Close">×</button>
      <div class="eyebrow" style="color:${CONT[e.continent].color}">${esc(e.continent)} · ${esc(e.country)}</div>
      <h3>${esc(e.name)}</h3><p>${esc(e.note)}</p>
      <p class="muted">${esc(e.kind)} · ${esc(e.address)}</p>
      <div class="pill-list"><a class="pill" href="${maps}" target="_blank" rel="noopener">Directions</a>${url ? `<a class="pill" href="${url}" target="_blank" rel="noopener">Source</a>` : ""}</div>
      ${title ? `<p class="muted small" style="margin-top:12px">Source: ${esc(title)}</p>` : ""}`, true);
    if (fromList && zoom) {
      const d = narrow() ? 0.03 : 0.06;
      zoomTo([[e.lon - d, e.lat + d * 0.75], [e.lon + d, e.lat - d * 0.75]]);
      $(".map-section").scrollIntoView({ behavior: speed(1)?"smooth":"instant", block: "start" });
    }
  }
  function clear() { state.selected = null; gZoom?.selectAll(".site").classed("active", false); intro(); }

  // ---------- Map ----------
  const hexPts = r => d3.range(6).map(i => { const a = Math.PI / 3 * i - Math.PI / 2; return [r * Math.cos(a), r * Math.sin(a)]; });
  function render() {
    if(!utahGeo)return;
    svg.interrupt().property("__zoom", d3.zoomIdentity).selectAll("*").remove();
    const r = svg.node().getBoundingClientRect(), w = r.width, h = r.height;
    svg.attr("viewBox", `0 0 ${w} ${h}`);
    svg.append("rect").attr("class", "bg").attr("width", w).attr("height", h);
    gZoom = svg.append("g");
    const pad = narrow() ? 22 : 50;
    proj = d3.geoConicConformal().parallels([38, 41.5]).rotate([111.6, 0]).fitExtent([[pad, pad * 0.75], [w - pad, h - pad * 0.75]], utahGeo.state);
    const path = d3.geoPath(proj);
    gZoom.append("path").datum(utahGeo.state).attr("class", "utah-state").attr("d", path).attr("vector-effect", "non-scaling-stroke");
    gZoom.append("g").selectAll("path").data(utahGeo.counties).join("path").attr("class", "county").attr("d", path).attr("vector-effect", "non-scaling-stroke");
    const R = narrow() ? 6 : 7.5;
    const g = gZoom.append("g").selectAll("g").data(eats).join("g").attr("class", "site").attr("tabindex", 0).attr("role", "button")
      .attr("aria-label", d => `${d.name}, ${d.country}`)
      .attr("transform", d => `translate(${proj([d.lon, d.lat])})`)
      .classed("off", d => state.cont && d.continent !== state.cont)
      .classed("active", d => d.id === state.selected);
    const m = g.append("g").attr("class", "marker");
    m.append("circle").attr("class", "hit").attr("r", R + (touch ? 9 : 5));
    m.append("circle").attr("class", "halo").attr("r", R + 4).attr("stroke", d => CONT[d.continent].color);
    m.append("path").attr("class", "hex").attr("d", "M" + hexPts(R).join("L") + "Z").attr("fill", d => CONT[d.continent].color);
    g.on("click", (e, d) => { e.stopPropagation(); clickPlace(d, e); })
      .on("keydown", (e, d) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(d.id); } });
    if (!touch) g.on("mouseenter", (e, d) => showTip(d, e)).on("mousemove", e => moveTip(e)).on("mouseleave", hideTip);

    zoom = d3.zoom().scaleExtent([1, 60]).translateExtent([[-w, -h], [2 * w, 2 * h]]).on("zoom", e => {
      zoomT = e.transform;
      if (e.sourceEvent) setZoomState(null);
      gZoom.attr("transform", zoomT);
      gZoom.selectAll(".marker").attr("transform", `scale(${1 / zoomT.k})`);
    });
    svg.call(zoom).on("dblclick.zoom", null).on("wheel.zoom", null);
    svg.on("click", () => { if (state.selected != null) clear(); });
  }
  // Crowded spots (several places in one building): zoom in, or list them
  function clickPlace(d, e) {
    const p = zoomT.apply(proj([d.lon, d.lat]));
    const near = eats.filter(x => !(state.cont && x.continent !== state.cont)).filter(x => {
      const q = zoomT.apply(proj([x.lon, x.lat]));
      return Math.hypot(q[0] - p[0], q[1] - p[1]) < (touch ? 22 : 12);
    });
    if (near.length > 1 && zoomT.k < 40 && new Set(near.map(x => `${x.lon},${x.lat}`)).size > 1) {
      svg.transition().duration(speed(600)).call(zoom.scaleBy, Math.min(4, 60 / zoomT.k), p);
    } else if (near.length > 1) {
      setPanel(`<button class="panel-close" data-close aria-label="Close">×</button><div class="eyebrow">Same address</div><h3>${near.length} places here</h3>
        ${near.map(x => `<button class="story-link" style="--c:${CONT[x.continent].color}" data-eat="${x.id}"><small>${esc(x.country)}</small><strong>${esc(x.name)}</strong><span>${esc(x.address)}</span></button>`).join("")}`, true);
    } else select(d.id);
  }
  function zoomTo(bounds) {
    const r = svg.node().getBoundingClientRect();
    const [[x0, y0], [x1, y1]] = bounds.map(p => proj(p));
    const k = Math.min(60, 0.85 / Math.max(Math.abs(x1 - x0) / r.width, Math.abs(y1 - y0) / r.height));
    svg.transition().duration(speed(750)).call(zoom.transform, d3.zoomIdentity.translate(r.width / 2, r.height / 2).scale(k).translate(-(x0 + x1) / 2, -(y0 + y1) / 2));
  }
  function setZoomState(which) { document.querySelectorAll("[data-zoom]").forEach(b => b.setAttribute("aria-pressed", b.dataset.zoom === which)); }
  const presets = { slv: [[-112.08, 40.82], [-111.78, 40.52]], uc: [[-111.9, 40.42], [-111.55, 40.15]] };
  document.querySelectorAll("[data-zoom]").forEach(b => b.addEventListener("click", () => {
    if(!zoom)return;
    if (b.dataset.zoom === "all") svg.transition().duration(speed(600)).call(zoom.transform, d3.zoomIdentity);
    else zoomTo(presets[b.dataset.zoom]);
    setZoomState(b.dataset.zoom);
  }));

  // Discovery: cravings + search with synonyms, match reasons, and counts.
  const query=$("#food-query"), res=$("#food-results");
  const clean=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const cityOf=e=>e.address.split(",").slice(-1)[0].replace(/\(.*\)/,"").replace(/^Downtown /,"").trim();
  const SYNONYMS={
    noodle:["japan","thailand","vietnam","ramen","pho","pad thai"],noodles:["japan","thailand","vietnam","ramen","pho"],
    ramen:["japan"],sushi:["japan"],taco:["mexico"],tacos:["mexico"],dumpling:["nepal","momo","japan"],dumplings:["nepal","momo","japan"],
    momo:["nepal"],curry:["india","thailand","nepal"],injera:["ethiopia"],ethiopian:["ethiopia"],sambusa:["somalia","horn of africa"],
    ceviche:["peru"],peruvian:["peru"],kebab:["lebanon","middle east","iraq"],falafel:["lebanon","middle east"],
    bakery:["bakery","panaderia","kolache","pastry"],pastry:["bakery","kolache"],market:["market"],grocery:["market"],
    coffee:["coffee","ethiopia"],tea:["coffee","market"],spicy:["thailand","india","somalia","mexico"],
    island:["tonga","samoa","oceania"],pacific:["tonga","samoa","oceania"],greek:["greece"],italian:["italy"],
    indian:["india"],thai:["thailand"],japanese:["japan"],mexican:["mexico"],somali:["somalia"],afghan:["afghanistan"],
    vietnamese:["vietnam"],korean:["korea"],chinese:["china"],turkish:["turkey","middle east"],lebanese:["lebanon"],
    venezuelan:["venezuela"],dominican:["dominican republic"],honduran:["honduras"],bosnian:["bosnia"],german:["germany"],
    czech:["czech"],uzbek:["uzbekistan"],burmese:["myanmar"],indonesian:["indonesia"],malaysian:["malaysia"],taiwanese:["taiwan"]
  };
  const CRAVINGS=[["Sambusas","sambusa"],["Noodles","noodles"],["Tacos","tacos"],["Injera","injera"],["Dumplings & momo","dumplings"],["Ceviche","ceviche"],["Curry","curry"],["Bakery","bakery"],["Markets","market"],["Coffee","coffee"]];
  const cravingsEl=$("#cravings");
  if(cravingsEl){
    cravingsEl.innerHTML='<span class="cravings-label">Craving something?</span>'+CRAVINGS.map(([label,q])=>`<button class="chip craving" data-q="${q}" aria-pressed="false">${label}</button>`).join("");
    cravingsEl.querySelectorAll(".craving").forEach(b=>b.addEventListener("click",()=>{
      const on=b.getAttribute("aria-pressed")==="true";
      cravingsEl.querySelectorAll(".craving").forEach(x=>x.setAttribute("aria-pressed","false"));
      query.value=on?"":b.dataset.q; if(!on)b.setAttribute("aria-pressed","true"); show(); query.focus();
    }));
  }
  function matchEat(e,q){
    const fields={name:e.name,country:e.country,continent:e.continent,city:cityOf(e),kind:e.kind,note:e.note};
    const hay=clean(Object.values(fields).join(" "));
    const reasons=[];
    for(const term of q.split(/\s+/).filter(Boolean)){
      if(hay.includes(term)){const f=Object.entries(fields).find(([,v])=>clean(v).includes(term));reasons.push(f?f[0]:term);continue}
      const syn=(SYNONYMS[term]||[]).find(x=>hay.includes(clean(x)));
      if(syn){reasons.push(term+" → "+syn);continue}
      return null;
    }
    return [...new Set(reasons)];
  }
  const show=()=>{
    const q=clean(query.value.trim());res.hidden=!q;if(!q)return;
    const matches=eats.map(e=>({e,why:matchEat(e,q)})).filter(x=>x.why)
      .sort((a,b)=>a.e.name.localeCompare(b.e.name));
    res.innerHTML=`<div class="food-results-head" role="status">${matches.length} ${matches.length===1?"place":"places"} for “${esc(query.value.trim())}”<button type="button" id="food-clear">Clear</button></div>`+
      (matches.map(({e,why})=>'<button data-id="'+e.id+'"><b>'+esc(e.name)+'</b><span>'+esc(e.country)+' · '+esc(cityOf(e))+' · matches: '+esc(why.join(", "))+'</span></button>').join("")
      ||"<p>No matches yet. Try a craving above, a country, or a city like Provo or Ogden.</p>");
    $("#food-clear")?.addEventListener("click",()=>{query.value="";cravingsEl?.querySelectorAll(".craving").forEach(x=>x.setAttribute("aria-pressed","false"));show();query.focus()});
  };
  res.onclick=e=>{const b=e.target.closest("button[data-id]");if(b){res.hidden=true;select(+b.dataset.id,true)}};
  query.addEventListener("input",show);query.addEventListener("focus",show);
  query.addEventListener("keydown",e=>{if(e.key==="Escape"){res.hidden=true;query.blur()}if(e.key==="Enter")res.querySelector("button[data-id]")?.click();
    if(e.key==="ArrowDown"){e.preventDefault();res.querySelector("button[data-id]")?.focus()}});
  res.addEventListener("keydown",e=>{const btns=[...res.querySelectorAll("button[data-id]")];const i=btns.indexOf(document.activeElement);
    if(e.key==="ArrowDown"&&btns[i+1]){e.preventDefault();btns[i+1].focus()}
    if(e.key==="ArrowUp"){e.preventDefault();(btns[i-1]||query).focus()}});
  document.addEventListener("click",e=>{if(!e.target.closest("#food-results,#open-search,.find-food,.cravings"))res.hidden=true});
  $("#open-search").onclick=()=>{query.scrollIntoView({block:"center"});query.focus();show()};
  const toggle=open=>{$("#menu").hidden=!open;$("#menu-btn").setAttribute("aria-expanded",open)};
  $("#menu-btn").onclick=()=>toggle($("#menu").hidden);
  document.addEventListener("click",e=>{if(!e.target.closest("#menu-btn"))toggle(false)});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")toggle(false)});
  // ---------- Tooltip ----------
  function showTip(d, e) {
    tooltip.innerHTML = `<h4>${esc(d.name)}</h4><div class="place">${esc(d.country)} · ${esc(d.kind)}</div><ul><li>${esc(d.address)}</li></ul>`;
    tooltip.classList.add("show"); moveTip(e);
  }
  function hideTip() { tooltip.classList.remove("show"); }
  function moveTip(e) {
    const wrap = $(".map-wrap").getBoundingClientRect();
    let x = e.clientX - wrap.left + 16, y = e.clientY - wrap.top + 16;
    if (x + tooltip.offsetWidth > wrap.width - 8) x = e.clientX - wrap.left - tooltip.offsetWidth - 16;
    tooltip.style.left = Math.max(8, x) + "px"; tooltip.style.top = Math.max(8, Math.min(y, wrap.height - tooltip.offsetHeight - 8)) + "px";
  }

  // ---------- Theme ----------
  const themeBtn = $("#theme");
  const syncTheme = () => themeBtn.setAttribute("aria-label", document.documentElement.dataset.theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  themeBtn.addEventListener("click", () => {
    const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("bd-theme", t); } catch (e) {}
    syncTheme();
  });
  syncTheme();
  document.addEventListener("keydown", e => { if (e.key === "Escape" && state.selected != null) clear(); });

  let rT, lastW = innerWidth;
  window.addEventListener("resize", () => { if (touch && innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rT); rT = setTimeout(() => { render(); setZoomState("all"); }, 150); });

  document.addEventListener("click",e=>{if(e.target.closest('a[href^="#"]')&&state.selected!=null)clear()});
  d3.json("/data/utah.json").then(u => {
    utahGeo=u;render();if(state.selected!=null)select(state.selected,true);else if(state.cont)setCont(state.cont);else intro()
  }).catch(()=>{panel.innerHTML="<h3>Map unavailable</h3><p>Use the directory below to find a place and open directions.</p>"});
  
})();
