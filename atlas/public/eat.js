/* Beehive Diplomacy — The World Table (a directory, not a map) */
(async () => {
  // ---------- Analytics beacon (no cookies; once per pageview) ----------
  (() => {
    const payload = JSON.stringify({ path: location.pathname, referrer: document.referrer });
    const send = () => {
      try {
        if (navigator.sendBeacon && navigator.sendBeacon("/api/track", new Blob([payload], { type: "application/json" }))) return;
        throw new Error("beacon unavailable");
      } catch {
        fetch("/api/track", { method: "POST", headers: { "content-type": "application/json" }, body: payload, keepalive: true }).catch(() => {});
      }
    };
    if (document.readyState === "complete") send();
    else window.addEventListener("load", send, { once: true });
  })();

  // ---------- Admin overrides (GET /api/content; failure = render as built) ----------
  // The overlay carries the real photos/captions, so wait for it: a cold
  // /api/content can take well over a second, and giving up early renders
  // the built-in fallback photos with "not this kitchen's plate" captions.
  // Static page content is already visible while this resolves. One retry
  // on a fast failure; if the network is truly down, fall back to the last
  // overlay this browser saw (sessionStorage) rather than the built-ins.
  const creditsData = fetch("/eats-photos/credits.json").then(r => r.json()).catch(() => ({}));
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

  const { eatSources } = BD;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Eat id rule: the eat's own id field if present, else slug of its name.
  const eatId = e => e.id || String(e.name || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const str = v => typeof v === "string" && v ? v : undefined;
  let eats = [];
  {
    const ov = (overrides && overrides.eats) || {};
    const seen = new Set();
    for (const e of BD.eats) {
      const id = eatId(e), o = ov[id] || {};
      if (o.hidden) continue;
      seen.add(id);
      eats.push({ ...e, id, name: str(o.name) || e.name,
        country: str(o.country) || e.country,
        countryGroup: str(o.countryGroup) || str(o.country) || e.countryGroup,
        continent: str(o.continent) || e.continent, kind: str(o.kind) || e.kind,
        county: str(o.county) || e.county, city: str(o.city) || e.city,
        address: str(o.address) || e.address,
        _noteHtml: str(o.noteHtml), _photoUrl: str(o.photoUrl), _photoCaptionHtml: str(o.photoCaptionHtml) });
    }
    for (const a of (overrides && Array.isArray(overrides.addedEats) ? overrides.addedEats : [])) {
      if (!a || !str(a.name) || !str(a.county)) continue;
      const id = eatId(a);
      if (!id || seen.has(id)) continue;
      seen.add(id);
      eats.push({ id, name: a.name, country: str(a.country) || str(a.countryGroup) || "",
        countryGroup: str(a.countryGroup) || str(a.country) || "", continent: str(a.continent) || "",
        kind: str(a.kind) || "", address: str(a.address) || "", city: str(a.city) || "",
        county: a.county, note: "", photo: "", src: "",
        _noteHtml: str(a.noteHtml), _photoUrl: str(a.photoUrl), _photoCaptionHtml: str(a.photoCaptionHtml) });
    }
  }
  const CONT = {
    "Africa": "#D9603F", "Asia": "#D9708C", "Europe": "#4F96D8",
    "North America": "#D49A1E", "South America": "#4FA83A", "Oceania": "#2E9C94"
  };
  const COUNTY_ORDER = ["Salt Lake County", "Utah County", "Weber County", "Washington County"];

  // Dish-photo captions come from the credits file so the two never drift apart.
  let credits = {};
  const dishOf = e => credits[e.photo]?.dish;

  const params = new URLSearchParams(location.search);
  const state = {
    sort: params.get("sort") === "country" ? "country" : "county",
    cont: CONT[params.get("cont")] ? params.get("cont") : "",
    q: params.get("q") || ""
  };

  // ---------- Stats ----------
  const countries = new Set(eats.map(e => e.countryGroup));
  const counties = new Set(eats.map(e => e.county));
  $("#eat-stats").innerHTML = [
    [eats.length, "places"],
    [countries.size, "countries"],
    [Object.keys(CONT).length, "continents"],
    [counties.size, "counties"]
  ].map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("");

  // ---------- Cards ----------
  const directions = e => "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(`${e.name}, ${e.address.replace(/\(.*\)/, "")}, Utah`);
  function card(e, heading) {
    const dish = dishOf(e);
    const [srcTitle, srcUrl] = eatSources[e.src] || [];
    const photo = e._photoUrl
      ? `<figure><img loading="lazy" src="${esc(e._photoUrl)}" alt="${esc(e.name)}">${e._photoCaptionHtml ? `<figcaption>${e._photoCaptionHtml}</figcaption>` : ""}</figure>`
      : e.photo ? `<figure><img loading="lazy" src="/eats-photos/${e.photo}.webp" alt="${esc(dish ? dish + ", a classic of the cuisine" : "A classic dish of this cuisine")}">
        <figcaption>${e._photoCaptionHtml || `Shown: ${esc(dish || "a classic dish")} &mdash; a classic of the cuisine, not this kitchen&rsquo;s plate.`}</figcaption></figure>`
      : e._photoCaptionHtml ? `<figure><figcaption>${e._photoCaptionHtml}</figcaption></figure>` : "";
    return `<article class="wt-card" style="--c:${CONT[e.continent] || "#945112"}">
      ${photo}
      <div class="wt-card-body">
        <div class="eyebrow">${esc([e.country, e.kind].filter(Boolean).join(" · "))}</div>
        <${heading}><a href="${directions(e)}" target="_blank" rel="noopener">${esc(e.name)}</a></${heading}>
        ${e._noteHtml ? `<div class="wt-note">${e._noteHtml}</div>` : e.note ? `<p>${esc(e.note)}</p>` : ""}
        <p class="addr">${esc([e.address, e.county].filter(Boolean).join(" · "))}</p>
        <div class="wt-links"><a href="${directions(e)}" target="_blank" rel="noopener">Directions</a>
        ${srcUrl ? `<a href="${srcUrl}" target="_blank" rel="noopener" title="${esc(srcTitle)}">Source</a>` : ""}</div>
      </div></article>`;
  }

  // ---------- A few places to try: at most one per continent ----------
  const PICKS = ["Horn of Africa", "Afghan Kitchen", "Old Bridge Cafe", "Red Iguana", "Arempas", "Pacific Seas Restaurant & Market"];
  function renderPicks() {
    const seen = new Set(), picks = [];
    for (const name of PICKS) {
      const e = eats.find(x => x.id === eatId({ name }));
      if (e && !seen.has(e.continent)) { seen.add(e.continent); picks.push(e); }
    }
    $("#wt-picks").innerHTML = picks.map(e =>
      `<div><p class="overline small"><span></span>${esc(e.continent)}</p>${card(e, "h3")}</div>`).join("");
  }

  // ---------- Search, with craving synonyms ----------
  const clean = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const SYNONYMS = {
    noodle: ["japan", "thailand", "vietnam", "ramen", "pho", "pad thai"], noodles: ["japan", "thailand", "vietnam", "ramen", "pho"],
    ramen: ["japan"], sushi: ["japan"], taco: ["mexico"], tacos: ["mexico"], dumpling: ["nepal", "momo", "japan"], dumplings: ["nepal", "momo", "japan"],
    momo: ["nepal"], curry: ["india", "thailand", "nepal"], injera: ["ethiopia"], ethiopian: ["ethiopia"], sambusa: ["somalia", "horn of africa"],
    ceviche: ["peru"], peruvian: ["peru"], kebab: ["lebanon", "middle east", "iraq"], falafel: ["lebanon", "middle east"],
    bakery: ["bakery", "panaderia", "kolache", "pastry"], pastry: ["bakery", "kolache"], market: ["market"], grocery: ["market"],
    coffee: ["coffee", "ethiopia"], tea: ["coffee", "market"], spicy: ["thailand", "india", "somalia", "mexico"],
    island: ["tonga", "samoa", "oceania"], pacific: ["tonga", "samoa", "oceania"], greek: ["greece"], italian: ["italy"],
    indian: ["india"], thai: ["thailand"], japanese: ["japan"], mexican: ["mexico"], somali: ["somalia"], afghan: ["afghanistan"],
    vietnamese: ["vietnam"], korean: ["korea"], chinese: ["china"], turkish: ["turkey", "middle east"], lebanese: ["lebanon"],
    venezuelan: ["venezuela"], dominican: ["dominican republic"], honduran: ["honduras"], bosnian: ["bosnia"], german: ["germany"],
    czech: ["czech"], uzbek: ["uzbekistan"], burmese: ["myanmar"], indonesian: ["indonesia"], malaysian: ["malaysia"], taiwanese: ["taiwan"]
  };
  function matches(e, q) {
    if (!q) return true;
    const hay = clean([e.name, e.country, e.countryGroup, e.continent, e.city, e.county, e.kind, e.note, e._noteHtml ? e._noteHtml.replace(/<[^>]*>/g, " ") : "", dishOf(e) || ""].join(" "));
    return q.split(/\s+/).filter(Boolean).every(term =>
      hay.includes(term) || (SYNONYMS[term] || []).some(x => hay.includes(clean(x))));
  }

  // ---------- Directory ----------
  function groups(list) {
    if (state.sort === "county") {
      const present = [...new Set(list.map(e => e.county))];
      const order = COUNTY_ORDER.filter(c => present.includes(c))
        .concat(present.filter(c => !COUNTY_ORDER.includes(c)).sort((a, b) => a.localeCompare(b)));
      return order.map(c => {
        const rows = list.filter(e => e.county === c).sort((a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name));
        return { title: c, sub: [...new Set(rows.map(e => e.city))].join(" · "), rows };
      });
    }
    return [...new Set(list.map(e => e.countryGroup))].sort((a, b) => a.localeCompare(b)).map(c => {
      const rows = list.filter(e => e.countryGroup === c).sort((a, b) => a.name.localeCompare(b.name));
      return { title: c, sub: [...new Set(rows.map(e => e.continent))].join(" · ") + " · " +
        [...new Set(rows.map(e => e.city))].join(", "), rows };
    });
  }
  // Directory groups are collapsed accordions (county and country alike).
  // While a search/continent filter is active, groups with matches auto-expand;
  // a group the reader closes mid-filter stays closed until the filter clears.
  const openGroups = new Set(), closedWhileFiltering = new Set();
  let wasFiltering = false;
  const groupKey = g => state.sort + ":" + g.title;
  function render() {
    const q = clean(state.q.trim());
    const list = eats.filter(e => (!state.cont || e.continent === state.cont) && matches(e, q));
    const filtering = state.cont || q;
    $("#wt-result").innerHTML = filtering
      ? `Showing <b>${list.length}</b> of ${eats.length} places${state.cont ? ` from ${esc(state.cont)}` : ""}${q ? ` matching &ldquo;${esc(state.q.trim())}&rdquo;` : ""}.<button type="button" id="wt-clear">Clear filters</button>`
      : `${eats.length} places, sorted by ${state.sort === "county" ? "county" : "the country each kitchen represents"}.`;
    $("#wt-clear")?.addEventListener("click", () => { setCont(""); setQuery(""); });
    if (wasFiltering && !filtering) closedWhileFiltering.clear();
    wasFiltering = !!filtering;
    $("#eat-list").innerHTML = list.length ? groups(list).map(g => {
      const key = groupKey(g);
      const open = filtering ? !closedWhileFiltering.has(key) : openGroups.has(key);
      const panelId = "wt-panel-" + key.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      return `
      <section class="wt-group" aria-label="${esc(g.title)}">
        <h3 class="wt-group-head"><button type="button" class="wt-group-toggle" data-group="${esc(key)}"
          aria-expanded="${open}" aria-controls="${panelId}">
          <span class="wt-group-title">${esc(g.title)}</span><span class="wt-group-sub">${esc(g.sub)}</span>
          <span class="wt-group-count">${g.rows.length}</span><span class="wt-group-chev" aria-hidden="true"></span>
        </button></h3>
        <div class="wt-grid" id="${panelId}" role="region" aria-label="${esc(g.title)} places"${open ? "" : " hidden"}>${g.rows.map(e => card(e, "h4")).join("")}</div>
      </section>`;
    }).join("")
      : `<p class="wt-empty">No places match yet. Try a craving above, a country, or a city like Provo or Ogden.</p>`;
    document.querySelectorAll(".wt-group-toggle").forEach(b => {
      b.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); b.click(); } });
      b.addEventListener("click", () => {
        const key = b.dataset.group, open = b.getAttribute("aria-expanded") === "true";
        if (filtering) { if (open) closedWhileFiltering.add(key); else closedWhileFiltering.delete(key); }
        else if (open) openGroups.delete(key); else openGroups.add(key);
        b.setAttribute("aria-expanded", String(!open));
        document.getElementById(b.getAttribute("aria-controls")).hidden = open;
      });
    });
    document.querySelectorAll("#sort-seg button").forEach(b =>
      b.setAttribute("aria-pressed", b.dataset.sort === state.sort));
    document.querySelectorAll("#cont-chips .chip").forEach(b =>
      b.setAttribute("aria-pressed", b.dataset.c === state.cont));
    const p = new URLSearchParams();
    if (state.sort !== "county") p.set("sort", state.sort);
    if (state.cont) p.set("cont", state.cont);
    if (state.q.trim()) p.set("q", state.q.trim());
    history.replaceState(null, "", location.pathname + (p.toString() ? "?" + p : "") + location.hash);
  }

  // ---------- Controls ----------
  $("#sort-seg").querySelectorAll("button").forEach(b =>
    b.addEventListener("click", () => { state.sort = b.dataset.sort; render(); }));
  $("#cont-chips").innerHTML = `<button class="chip" data-c="" aria-pressed="true">Everywhere</button>` +
    Object.entries(CONT).map(([k, c]) =>
      `<button class="chip" data-c="${k}" aria-pressed="false"><i style="background:${c}"></i>${k} <span class="muted">${eats.filter(e => e.continent === k).length}</span></button>`).join("");
  function setCont(c) { state.cont = c; render(); }
  $("#cont-chips").querySelectorAll(".chip").forEach(b =>
    b.addEventListener("click", () => setCont(state.cont === b.dataset.c ? "" : b.dataset.c)));

  const query = $("#food-query");
  query.value = state.q;
  function setQuery(v) {
    state.q = v; query.value = v;
    document.querySelectorAll("#cravings .craving").forEach(x =>
      x.setAttribute("aria-pressed", clean(x.dataset.q) === clean(v.trim())));
    render();
  }
  query.addEventListener("input", () => setQuery(query.value));
  query.addEventListener("keydown", e => { if (e.key === "Escape") setQuery(""); });

  const CRAVINGS = [["Sambusas", "sambusa"], ["Noodles", "noodles"], ["Tacos", "tacos"], ["Injera", "injera"],
    ["Dumplings & momo", "dumplings"], ["Ceviche", "ceviche"], ["Curry", "curry"], ["Bakery", "bakery"],
    ["Markets", "market"], ["Coffee", "coffee"]];
  $("#cravings").innerHTML = '<span class="cravings-label">Craving something?</span>' +
    CRAVINGS.map(([label, q]) => `<button class="chip craving" data-q="${q}" aria-pressed="false">${label}</button>`).join("");
  $("#cravings").querySelectorAll(".craving").forEach(b => b.addEventListener("click", () => {
    const on = b.getAttribute("aria-pressed") === "true";
    setQuery(on ? "" : b.dataset.q);
    document.querySelector("#directory").scrollIntoView({ block: "start" });
  }));

  $("#open-search").addEventListener("click", () => {
    document.querySelector("#directory").scrollIntoView({ block: "start" });
    query.focus({ preventScroll: true });
  });

  // ---------- Menu ----------
  const toggleMenu = open => { $("#menu").hidden = !open; $("#menu-btn").setAttribute("aria-expanded", open); };
  $("#menu-btn").addEventListener("click", () => toggleMenu($("#menu").hidden));
  document.addEventListener("click", e => { if (!e.target.closest("#menu-btn,#menu")) toggleMenu(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") toggleMenu(false); });

  // ---------- Image credits ----------
  const dialog = $("#credit-dialog");
  $("#credit-close").addEventListener("click", () => dialog.close());
  $("#show-credits").addEventListener("click", () => {
    $("#credit-list").innerHTML =
      `<p>The three-dishes illustration and the bee-and-globe logo were created for this atlas. ` +
      `Dish photographs show food from the listed kitchens &mdash; in one case, the restaurant ` +
      `sharing the market&rsquo;s address. Each caption credits its source, with a link.</p>`;
    dialog.showModal();
  });

  renderPicks(); setQuery(state.q);
  creditsData.then(c => { credits = c || {}; renderPicks(); render(); });
})();
