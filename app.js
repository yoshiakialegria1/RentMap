(function () {
  "use strict";

  var cfg = window.RENTMAP || {};
  var CACHE_KEY = "rentmap-hotels-v3";

  // Places the visitor can choose. Bulacan is a whole province with its own
  // outline and towns; the others are cities, each a box around its centre.
  var AREAS = [{
    id: "bulacan",
    name: "Bulacan",
    region: "Central Luzon",
    bbox: cfg.BBOX || [14.66, 120.68, 15.27, 121.38],
    home: cfg.HOME || { center: [14.88, 120.93], zoom: 11 },
    boundary: cfg.BOUNDARY || [],
    towns: cfg.TOWNS || []
  }].concat((cfg.CITIES || []).map(function (c) {
    return {
      id: c.id, name: c.name, region: c.region || "Philippines", bbox: c.bbox,
      home: { center: c.center, zoom: c.zoom || 13 },
      boundary: [],
      towns: c.towns || [[c.name, c.center[0], c.center[1]]]
    };
  }));
  function areaById(id) { return AREAS.filter(function (a) { return a.id === id; })[0]; }

  // The place being shown. setArea() fills these in.
  var area = AREAS[0], home = area.home, towns = area.towns, boundary = area.boundary;
  // Public OpenStreetMap data servers, tried in order. They are often busy, so
  // the page never depends on any one of them answering.
  var OVERPASS = [
    "https://overpass-api.de/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass.private.coffee/api/interpreter"
  ];
  var TYPES = { hotel: "Hotel", resort: "Resort", guest_house: "Guest house", motel: "Motel", hostel: "Hostel" };

  var $ = function (id) { return document.getElementById(id); };
  var listEl = $("list"), detailEl = $("detail"), filtersEl = $("filters");
  var emptyEl = $("empty"), countEl = $("count"), townsEl = $("towns");

  var hotels = [];      // everything loaded
  var markers = {};     // id -> Leaflet marker
  var activeId = null;
  var town = "";


  /* ---------- helpers ---------- */

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }
  function coords(h) { return h.lat + "," + h.lng; }
  function byId(id) { return hotels.filter(function (h) { return h.id === id; })[0]; }

  function webUrl(value) {
    var v = String(value || "").trim();
    if (!v) return "";
    if (!/^https?:\/\//i.test(v)) v = "https://" + v;
    try { var u = new URL(v); return /^https?:$/.test(u.protocol) ? u.href : ""; } catch (e) { return ""; }
  }

  // Current day and minute in the province's time zone.
  function localNow() {
    var parts = {};
    new Intl.DateTimeFormat("en-US", {
      timeZone: cfg.TIME_ZONE || "Asia/Manila", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    return {
      day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday),
      minutes: +parts.hour * 60 + +parts.minute
    };
  }

  // Hotels the site owner has marked as fully booked (config.js).
  var booked = {};
  (cfg.FULLY_BOOKED || []).forEach(function (id) { booked[String(id).split("/").pop()] = true; });

  // Price per night in pesos, kept by the site owner (config.js). 0 = not listed.
  var prices = {};
  Object.keys(cfg.PRICES || {}).forEach(function (id) {
    var n = Number(cfg.PRICES[id]);
    if (n > 0) prices[String(id).split("/").pop()] = n;
  });
  function priceOf(h) { return prices[h.id] || 0; }
  // Typical [low, high] per night for this kind of place, used when the hotel
  // has no price of its own. Always shown as an estimate.
  var typical = cfg.TYPICAL_PRICES || {};
  function rangeOf(h) {
    var r = typical[h.type];
    return Array.isArray(r) && r[0] > 0 && r[1] >= r[0] ? r : null;
  }
  function rangeText(r, times) { return money(r[0] * times) + "–" + money(r[1] * times).slice(1); }
  function money(n) { return "₱" + Math.round(n).toLocaleString("en-PH"); }
  var nights = 1;   // remembered while browsing, for the total on a hotel's page

  // "booked" | "open" | "closed" | "unclear" (hours listed but not understood) | "unknown" (no hours listed)
  function status(h) {
    if (booked[h.id]) return "booked";
    if (!h.hours) return "unknown";
    var now = localNow();
    var open = window.RentMapHours.isOpen(h.hours, now.day, now.minutes);
    return open === null ? "unclear" : open ? "open" : "closed";
  }
  var STATUS_TEXT = { open: "Open now", closed: "Closed now", booked: "Fully booked", unclear: "See hours", unknown: "Hours not listed" };

  function statusNode(h) {
    var s = status(h);
    return el("span", "status " + s, STATUS_TEXT[s]);
  }

  /* ---------- links ---------- */

  var googleKey = (cfg.GOOGLE_MAPS_API_KEY || "").trim();

  function streetViewEmbed(h) {
    if (googleKey) {
      return "https://www.google.com/maps/embed/v1/streetview?key=" + encodeURIComponent(googleKey) +
        "&location=" + coords(h) + "&pitch=0&fov=80";
    }
    return "https://www.google.com/maps?layer=c&cbll=" + coords(h) + "&cbp=11,0,0,0,0&output=svembed";
  }
  function searchText(h) {
    return h.name + ", " + h.town + (area.id === "bulacan" ? ", Bulacan" : "") + ", Philippines";
  }
  function googleMapsLink(h) {
    return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(searchText(h));
  }
  function roomsLink(h) {
    return "https://www.google.com/travel/search?q=" + encodeURIComponent(searchText(h));
  }
  function directionsLink(h) {
    return "https://www.google.com/maps/dir/?api=1&destination=" + coords(h);
  }

  /* ---------- live data ---------- */

  function nearestTown(lat, lng) {
    var best = "", bestD = Infinity;
    towns.forEach(function (t) {
      var d = Math.pow(t[1] - lat, 2) + Math.pow((t[2] - lng) * Math.cos(lat * Math.PI / 180), 2);
      if (d < bestD) { bestD = d; best = t[0]; }
    });
    return best;
  }

  // Is the point inside the chosen place: its box and, for the province, its
  // outline (ray casting)?
  function inProvince(lat, lng) {
    var b = area.bbox;
    if (lat < b[0] || lat > b[2] || lng < b[1] || lng > b[3]) return false;
    if (boundary.length < 3) return true;
    var inside = false;
    for (var i = 0, j = boundary.length - 1; i < boundary.length; j = i++) {
      var a = boundary[i], b = boundary[j];
      if ((a[0] > lat) !== (b[0] > lat) && lng < (b[1] - a[1]) * (lat - a[0]) / (b[0] - a[0]) + a[1]) inside = !inside;
    }
    return inside;
  }

  function plain(s) { return String(s || "").toLowerCase().replace(/city of|city|municipality of/g, "").replace(/[^a-zñ]/g, ""); }

  function townOf(tags, lat, lng) {
    var named = plain(tags["addr:city"] || tags["addr:town"] || tags["addr:municipality"]);
    if (named) {
      for (var i = 0; i < towns.length; i++) if (plain(towns[i][0]) === named) return towns[i][0];
    }
    return nearestTown(lat, lng) || area.name;
  }

  function featuresOf(tags) {
    var out = [];
    function yes(key) { return tags[key] && tags[key] !== "no"; }
    if (yes("internet_access")) out.push("Wi-Fi");
    if (yes("swimming_pool") || tags.leisure === "swimming_pool") out.push("Swimming pool");
    if (yes("air_conditioning")) out.push("Air conditioning");
    if (yes("restaurant")) out.push("Restaurant");
    if (yes("bar")) out.push("Bar");
    if (yes("breakfast")) out.push("Breakfast");
    if (yes("parking")) out.push("Parking");
    if (tags.wheelchair === "yes") out.push("Wheelchair access");
    if (tags.smoking === "no") out.push("Non-smoking");
    return out;
  }

  function toHotel(e) {
    var tags = e.tags || {};
    var lat = e.lat != null ? e.lat : e.center && e.center.lat;
    var lng = e.lon != null ? e.lon : e.center && e.center.lon;
    var name = (tags.name || tags["name:en"] || "").trim();
    var type = TYPES[tags.tourism] || (tags.leisure === "resort" ? TYPES.resort : "");
    if (!name || !type || typeof lat !== "number" || typeof lng !== "number" || !inProvince(lat, lng)) return null;
    var stars = parseFloat(tags.stars);
    return {
      id: e.type.charAt(0) + e.id,
      name: name,
      type: type,
      lat: lat, lng: lng,
      town: townOf(tags, lat, lng),
      address: [[tags["addr:housenumber"], tags["addr:street"]].filter(Boolean).join(" "), tags["addr:barangay"] || tags["addr:suburb"] || tags["addr:village"]].filter(Boolean).join(", "),
      hours: (tags.opening_hours || "").trim(),
      phone: (tags.phone || tags["contact:phone"] || tags["contact:mobile"] || "").trim(),
      website: webUrl(tags.website || tags["contact:website"] || tags.url),
      email: (tags.email || tags["contact:email"] || "").trim(),
      stars: stars > 0 && stars <= 7 ? stars : 0,
      rooms: parseInt(tags.rooms, 10) || 0,
      checkIn: (tags.check_in || "").trim(),
      checkOut: (tags.check_out || "").trim(),
      features: featuresOf(tags),
      osmUrl: "https://www.openstreetmap.org/" + e.type + "/" + e.id
    };
  }

  function toHotels(elements) {
    var seen = {};
    return (elements || []).map(toHotel).filter(function (h) {
      if (!h || seen[h.id]) return false;
      seen[h.id] = true;
      return true;
    });
  }

  function query() {
    var box = "(" + area.bbox.join(",") + ")";
    return "[out:json][timeout:40];(" +
      'nwr["tourism"~"^(hotel|resort|guest_house|motel|hostel)$"]["name"]' + box + ";" +
      'nwr["leisure"="resort"]["name"]' + box + ";" +
      ");out center tags;";
  }

  // Ask one server. Busy servers answer with an error page, or with an empty
  // result and a "remark", so both count as failures.
  function askOne(url, body) {
    var ctl = new AbortController();
    var timer = setTimeout(function () { ctl.abort(); }, 45000);
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "data=" + encodeURIComponent(body),
      signal: ctl.signal
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    }).then(function (data) {
      clearTimeout(timer);
      if (!data || !Array.isArray(data.elements) || (!data.elements.length && data.remark)) throw new Error("no data");
      return data;
    }, function (err) {
      clearTimeout(timer);
      throw err;
    });
  }

  // Two rounds over the servers: a busy one often answers on the next try.
  function download(attempt) {
    attempt = attempt || 0;
    return askOne(OVERPASS[attempt % OVERPASS.length], query()).then(function (data) {
      var items = toHotels(data.elements);
      if (!items.length) throw new Error("empty");
      return items;
    }).catch(function (err) {
      if (attempt + 1 < OVERPASS.length * 2) return download(attempt + 1);
      throw err;
    });
  }

  function cacheKey() { return CACHE_KEY + ":" + area.id; }

  function readCache() {
    try {
      var c = JSON.parse(localStorage.getItem(cacheKey()));
      if (c && Array.isArray(c.items) && c.items.length && Date.now() - c.at < (cfg.CACHE_MINUTES || 30) * 60000) return c;
    } catch (e) { /* no usable cache */ }
    return null;
  }

  function clock(at) { return new Date(at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); }
  function day(at) { return new Date(at).toLocaleDateString([], { year: "numeric", month: "short", day: "numeric" }); }

  // Saved copies live in snapshots/<place>.js and are fetched when a place is
  // first chosen. Resolves either way; a missing file just means no saved copy.
  var snapshotRequests = {};
  function loadSnapshot(id) {
    if (!snapshotRequests[id]) {
      snapshotRequests[id] = new Promise(function (resolve) {
        if ((window.RENTMAP_SNAPSHOTS || {})[id]) { resolve(); return; }
        var s = document.createElement("script");
        s.src = "snapshots/" + id + ".js";
        s.onload = s.onerror = function () { resolve(); };
        document.head.appendChild(s);
      });
    }
    return snapshotRequests[id];
  }

  var saved = { at: "", items: [] };   // saved copy for the current place
  var ticket = 0;                      // goes up on every load, so late answers for an earlier place are dropped

  function load(force) {
    var mine = ++ticket;
    var cached = !force && readCache();
    if (cached) {
      show(cached.items);
      setNote("Live from OpenStreetMap · updated " + clock(cached.at), true);
      return;
    }

    if (!hotels.length) message("Loading hotels in " + area.name + "…");
    setNote(hotels.length ? "Checking OpenStreetMap for updates…" : "Loading live hotel data…", false);

    // Show the saved list as soon as it arrives; the live download replaces it.
    loadSnapshot(area.id).then(function () {
      if (mine !== ticket || hotels.length) return;
      var snap = (window.RENTMAP_SNAPSHOTS || {})[area.id];
      saved = snap && Array.isArray(snap.elements) ? { at: snap.at, items: toHotels(snap.elements) } : { at: "", items: [] };
      if (saved.items.length) {
        show(saved.items);
        setNote("Checking OpenStreetMap for updates…", false);
      }
    });

    download().then(function (items) {
      if (mine !== ticket) return;
      var at = Date.now();
      try { localStorage.setItem(cacheKey(), JSON.stringify({ at: at, items: items })); } catch (e) { /* storage full or off */ }
      show(items);
      setNote("Live from OpenStreetMap · updated " + clock(at), true);
    }, function () {
      if (mine !== ticket) return;
      // The saved copy may still be on its way; decide once it has settled.
      loadSnapshot(area.id).then(function () {
        if (mine !== ticket) return;
        if (hotels.length) {
          setNote(hotels === saved.items
            ? "Live update unavailable — showing the list saved on " + day(saved.at) + "."
            : "Could not refresh — showing the earlier list.", true);
        } else {
          setNote("Live hotel data could not be loaded.", true);
          message("The hotel list could not be loaded. The map data service may be busy.", "Try again", function () { load(true); });
        }
      });
    });
  }

  // Switch to another place: clear what is on screen, move the map, load.
  function setArea(id, hotelId) {
    area = areaById(id) || AREAS[0];
    home = area.home; towns = area.towns; boundary = area.boundary;

    activeId = null;
    detailEl.hidden = true;
    detailEl.textContent = "";
    filtersEl.hidden = false;
    Object.keys(markers).forEach(function (k) { map.removeLayer(markers[k]); });
    markers = {};
    hotels = [];
    saved = { at: "", items: [] };
    town = "";
    wanted = hotelId || "";
    $("q").value = "";

    $("area").value = area.id;
    $("region").textContent = area.name + ", Philippines";
    $("home").textContent = "Show all of " + area.name;
    document.title = "RentMap " + area.name + " — hotels on a map";
    setHash(hotelId);
    buildTownChips();
    countEl.textContent = "";
    if (is3d && gl) gl.jumpTo({ center: [home.center[1], home.center[0]], zoom: home.zoom - 1 });
    else map.setView(home.center, home.zoom, { animate: false });
    load(false);
  }

  // Address bar: "#baguio" for a place, "#baguio/n123" for a hotel in it.
  var wanted = "";
  function setHash(hotelId) {
    var hash = hotelId ? "#" + area.id + "/" + hotelId : area === AREAS[0] ? "" : "#" + area.id;
    if (location.hash !== hash) history.replaceState(null, "", hash || location.pathname + location.search);
  }
  function readHash() {
    var parts = decodeURIComponent(location.hash.slice(1)).split("/");
    if (areaById(parts[0])) return { area: parts[0], hotel: parts[1] || "" };
    return { area: AREAS[0].id, hotel: parts[0] || "" };   // older links were "#n123"
  }

  function setNote(text, canRefresh) {
    $("updated").textContent = text;
    $("refresh").hidden = !canRefresh;
  }

  // Put a list on screen. The first one sets the map view; later ones (a live
  // update arriving) leave the view, the filters and an open hotel alone.
  function show(items) {
    var first = !hotels.length;
    Object.keys(markers).forEach(function (id) { map.removeLayer(markers[id]); });
    markers = {};
    hotels = items;
    hotels.forEach(addMarker);

    buildTownChips();
    buildTypeOptions();
    if (activeId && markers[activeId]) { renderList(false); return; }
    if (activeId) leaveDetail();
    if (wanted && markers[wanted]) { var id = wanted; wanted = ""; renderList(false); openDetail(id); }
    else renderList(first);
  }

  /* ---------- map ---------- */

  // The map cannot be dragged or zoomed out beyond the Philippines: [south, west], [north, east].
  var LIMITS = [[4.0, 115.5], [21.5, 128.0]];

  var map = L.map("map", {
    zoomControl: false, minZoom: 5, maxBounds: LIMITS, maxBoundsViscosity: 1
  }).setView(home.center, home.zoom);
  L.control.zoom({ position: "bottomright" }).addTo(map);
  map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);

  function addMarker(h) {
    var icon = L.divIcon({ className: "pin-wrap", html: '<div class="pin"></div>', iconSize: [0, 0] });
    var known = { open: 1, closed: 1, booked: 1 }[status(h)];
    // Coloured pins sit above the grey ones so they are not buried in a crowd.
    var m = L.marker([h.lat, h.lng], { icon: icon, alt: h.name, keyboard: false, zIndexOffset: known ? 500 : 0 });
    m.bindTooltip(h.name, { direction: "top", offset: [0, -7], className: "pin-tip" });
    m.on("add", function () {
      var node = m.getElement();
      node.classList.toggle("active", h.id === activeId);
      node.dataset.status = status(h);
    });
    m.on("click", function () { openDetail(h.id); });
    markers[h.id] = m;
  }

  // Leaflet drops view changes requested while a zoom animation is running,
  // so wait for it to finish first.
  // Only the latest request is kept.
  var pendingMove = null;
  function move(fn) {
    if (!map._animatingZoom) { fn(); return; }
    if (!pendingMove) map.once("zoomend", function () {
      var next = pendingMove;
      pendingMove = null;
      move(next);
    });
    pendingMove = fn;
  }
  // View changes go to whichever map is on screen. The 3D map's zoom runs one
  // level behind Leaflet's for the same scale.
  function goHome() {
    if (is3d) { if (gl) gl.flyTo({ center: [home.center[1], home.center[0]], zoom: home.zoom - 1 }); return; }
    move(function () { map.setView(home.center, home.zoom); });
  }
  function fit(items) {
    if (!items.length) { goHome(); return; }
    var box = L.latLngBounds(items.map(function (h) { return [h.lat, h.lng]; }));
    if (is3d) {
      if (gl) gl.fitBounds([[box.getWest(), box.getSouth()], [box.getEast(), box.getNorth()]], { padding: 60, maxZoom: 14 });
      return;
    }
    move(function () { map.fitBounds(box, { padding: [40, 40], maxZoom: 15 }); });
  }
  function goTo(h) {
    if (is3d) {
      if (gl) gl.flyTo({ center: [h.lng, h.lat], zoom: Math.max(gl.getZoom(), 16.5), pitch: 60 });
      return;
    }
    move(function () { map.setView([h.lat, h.lng], Math.max(map.getZoom(), 16)); });
  }

  /* ---------- 3D buildings map ----------
     A second map (MapLibre + OpenFreeMap vector tiles) that is only downloaded
     when the visitor switches to it. It shows the same hotels as coloured
     circles over extruded buildings. */

  var gl = null, glReady = false, is3d = false, glTip = null;
  var shownItems = [];   // what the list currently shows, for the 3D map
  var COLOURS = { open: "#12a150", closed: "#e02d2d", booked: "#f5c400" };

  function hint(text) {
    $("maphint").textContent = text || "";
    $("maphint").hidden = !text;
  }

  function loadMapLibre() {
    if (window.maplibregl) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = "vendor/maplibre/maplibre-gl.css";
      document.head.appendChild(css);
      var js = document.createElement("script");
      js.src = "vendor/maplibre/maplibre-gl.js";
      js.onload = resolve;
      js.onerror = reject;
      document.head.appendChild(js);
    });
  }

  function sync3d() {
    if (!glReady) return;
    var list = shownItems.slice();
    var active = activeId && byId(activeId);
    if (active && list.indexOf(active) === -1) list.push(active);
    gl.getSource("hotels").setData({
      type: "FeatureCollection",
      features: list.map(function (h) {
        var st = status(h);
        return {
          type: "Feature",
          geometry: { type: "Point", coordinates: [h.lng, h.lat] },
          properties: { id: h.id, name: h.name, status: st, active: h.id === activeId, rank: h.id === activeId ? 2 : COLOURS[st] ? 1 : 0 }
        };
      })
    });
  }

  function hint3d() {
    if (is3d && gl) hint(gl.getZoom() < 14 ? "Zoom in to see the 3D buildings" : "");
  }

  function start3d() {
    var c = map.getCenter();
    gl = new maplibregl.Map({
      container: "map3d",
      style: cfg.STYLE_3D || "https://tiles.openfreemap.org/styles/liberty",
      center: [c.lng, c.lat],
      zoom: map.getZoom() - 1,
      pitch: 60,
      bearing: -15,
      minZoom: 4,
      maxPitch: 75,
      maxBounds: [[LIMITS[0][1], LIMITS[0][0]], [LIMITS[1][1], LIMITS[1][0]]]
    });
    gl.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "bottom-right");
    gl.on("load", function () {
      gl.addSource("hotels", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      gl.addLayer({
        id: "hotels",
        type: "circle",
        source: "hotels",
        layout: { "circle-sort-key": ["get", "rank"] },
        paint: {
          "circle-radius": ["case", ["get", "active"], 8, 5],
          "circle-color": ["match", ["get", "status"], "open", COLOURS.open, "closed", COLOURS.closed, "booked", COLOURS.booked, "#8a98a0"],
          "circle-stroke-width": ["case", ["get", "active"], 2.5, 1.5],
          "circle-stroke-color": ["case", ["get", "active"], "#13242c", "#ffffff"]
        }
      });
      glReady = true;
      sync3d();
      var active = activeId && byId(activeId);
      if (active) goTo(active);
    });
    gl.on("click", "hotels", function (e) { openDetail(e.features[0].properties.id); });
    gl.on("mouseenter", "hotels", function (e) {
      gl.getCanvas().style.cursor = "pointer";
      if (glTip) glTip.remove();
      glTip = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 12 })
        .setLngLat(e.features[0].geometry.coordinates).setText(e.features[0].properties.name).addTo(gl);
    });
    gl.on("mouseleave", "hotels", function () {
      gl.getCanvas().style.cursor = "";
      if (glTip) { glTip.remove(); glTip = null; }
    });
    gl.on("zoom", hint3d);
  }

  function setView3d(on) {
    if (on === is3d) return;
    if (!on) {
      is3d = false;
      $("map3d").hidden = true;
      $("map").hidden = false;
      hint("");
      map.invalidateSize();
      if (gl) {
        var c = gl.getCenter();
        map.setView([c.lat, c.lng], Math.min(19, Math.round(gl.getZoom() + 1)), { animate: false });
      }
      $("view-2d").setAttribute("aria-pressed", "true");
      $("view-3d").setAttribute("aria-pressed", "false");
      return;
    }
    hint("Loading the 3D map…");
    loadMapLibre().then(function () {
      var c = map.getCenter(), z = map.getZoom() - 1;
      is3d = true;
      $("map").hidden = true;
      $("map3d").hidden = false;
      $("view-2d").setAttribute("aria-pressed", "false");
      $("view-3d").setAttribute("aria-pressed", "true");
      if (!gl) start3d();
      else {
        gl.resize();
        gl.jumpTo({ center: [c.lng, c.lat], zoom: z });
        sync3d();
        var active = activeId && byId(activeId);
        if (active) goTo(active);
      }
      hint3d();
    }).catch(function () {
      is3d = false;
      $("map3d").hidden = true;
      $("map").hidden = false;
      hint("The 3D map could not be loaded on this device.");
      setTimeout(function () { if (!is3d) hint(""); }, 5000);
    });
  }

  /* ---------- filters ---------- */

  var prevBtn = $("towns-prev"), nextBtn = $("towns-next");

  function updateArrows() {
    var max = townsEl.scrollWidth - townsEl.clientWidth;
    prevBtn.hidden = townsEl.scrollLeft <= 2;
    nextBtn.hidden = townsEl.scrollLeft >= max - 2;
  }
  function scrollTowns(dir) {
    townsEl.scrollBy({ left: dir * Math.max(160, townsEl.clientWidth * 0.7), behavior: "smooth" });
  }
  prevBtn.addEventListener("click", function () { scrollTowns(-1); });
  nextBtn.addEventListener("click", function () { scrollTowns(1); });
  townsEl.addEventListener("scroll", updateArrows);
  window.addEventListener("resize", updateArrows);

  function buildTownChips() {
    var counts = {};
    hotels.forEach(function (h) { counts[h.town] = (counts[h.town] || 0) + 1; });
    var names = Object.keys(counts).sort();
    if (names.indexOf(town) === -1) town = "";
    document.querySelector(".townrow").hidden = names.length < 2;

    townsEl.textContent = "";
    [""].concat(names).forEach(function (name) {
      var chip = el("button", "chip", name || "All towns");
      chip.type = "button";
      if (name) chip.appendChild(el("small", null, " " + counts[name]));
      chip.setAttribute("aria-pressed", String(name === town));
      chip.addEventListener("click", function () {
        town = name;
        Array.prototype.forEach.call(townsEl.children, function (c) {
          c.setAttribute("aria-pressed", String(c === chip));
        });
        renderList(true);
      });
      townsEl.appendChild(chip);
    });
    updateArrows();
  }

  function buildTypeOptions() {
    var sel = $("type"), keep = sel.value, present = {};
    hotels.forEach(function (h) { present[h.type] = true; });
    sel.textContent = "";
    var any = el("option", null, "Any");
    any.value = "";
    sel.appendChild(any);
    Object.keys(TYPES).forEach(function (k) {
      if (present[TYPES[k]]) sel.appendChild(el("option", null, TYPES[k]));
    });
    sel.value = present[keep] ? keep : "";
  }

  // Exact prices first, cheapest at the top; then estimates by their low end.
  function sortPrice(h) {
    if (priceOf(h)) return priceOf(h);
    var r = rangeOf(h);
    return r ? 1e7 + r[0] : Infinity;
  }

  var RANK = { open: 0, unclear: 1, unknown: 1, booked: 2, closed: 3 };

  function visible() {
    var q = $("q").value.trim().toLowerCase();
    var type = $("type").value;
    var openOnly = $("open-only").checked;
    var out = hotels.filter(function (h) {
      if (town && h.town !== town) return false;
      if (type && h.type !== type) return false;
      if (openOnly && status(h) !== "open") return false;
      if (!q) return true;
      return [h.name, h.town, h.address, h.type].concat(h.features).join(" ").toLowerCase().indexOf(q) !== -1;
    });
    var sort = $("sort").value;
    out.sort(function (a, b) {
      var byName = a.name.localeCompare(b.name);
      if (sort === "stars") return b.stars - a.stars || byName;
      if (sort === "price") return sortPrice(a) - sortPrice(b) || byName;
      if (sort === "open") return RANK[status(a)] - RANK[status(b)] || byName;
      return byName;
    });
    return out;
  }

  function clearFilters() {
    $("q").value = "";
    $("type").value = "";
    $("open-only").checked = false;
    town = "";
    buildTownChips();
    renderList(true);
  }

  /* ---------- list ---------- */

  function message(text, action, onAction) {
    listEl.textContent = "";
    listEl.hidden = true;
    emptyEl.hidden = false;
    $("empty-text").textContent = text;
    var btn = $("empty-action");
    btn.hidden = !action;
    btn.textContent = action || "";
    btn.onclick = onAction || null;
  }

  function place(h) { return [h.address, h.town].filter(Boolean).join(", "); }
  function stars(n) { return n ? "★".repeat(Math.round(n)) : ""; }

  function renderList(refit) {
    var items = visible();
    listEl.textContent = "";
    items.forEach(function (h) {
      var li = el("li");
      var card = el("button", "card");
      card.type = "button";
      card.dataset.id = h.id;
      card.dataset.status = status(h);

      var top = el("span", "cardtop");
      top.appendChild(el("span", "kind", h.type));
      top.appendChild(statusNode(h));
      card.appendChild(top);

      card.appendChild(el("h3", null, h.name));
      card.appendChild(el("p", "area", place(h)));

      var range = rangeOf(h);
      if (priceOf(h)) {
        var price = el("p", "cardprice", money(priceOf(h)));
        price.appendChild(el("small", null, " / night"));
        card.appendChild(price);
      } else if (range) {
        var est = el("p", "cardprice est", "About " + rangeText(range, 1));
        est.appendChild(el("small", null, " / night · estimate"));
        card.appendChild(est);
      }

      var bits = [];
      if (h.stars) bits.push(stars(h.stars));
      if (h.rooms) bits.push(plural(h.rooms, "room"));
      bits = bits.concat(h.features.slice(0, 3));
      if (bits.length) card.appendChild(el("p", "meta", bits.join(" · ")));

      card.addEventListener("click", function () { openDetail(h.id); });
      card.addEventListener("mouseenter", function () { hover(h.id, true); });
      card.addEventListener("mouseleave", function () { hover(h.id, false); });
      li.appendChild(card);
      listEl.appendChild(li);
    });

    var shown = {};
    items.forEach(function (h) { shown[h.id] = true; });
    hotels.forEach(function (h) {
      var m = markers[h.id];
      if (shown[h.id] || h.id === activeId) { if (!map.hasLayer(m)) m.addTo(map); }
      else if (map.hasLayer(m)) map.removeLayer(m);
    });

    if (!activeId) {
      listEl.hidden = items.length === 0;
      emptyEl.hidden = items.length > 0;
      if (!items.length) {
        if (hotels.length) message("No hotels match these filters.", "Clear filters", clearFilters);
        else message("No hotels were found in the map data for this area.", "Try again", function () { load(true); });
      }
    }
    countEl.textContent = items.length === hotels.length
      ? plural(hotels.length, "hotel")
      : items.length + " of " + plural(hotels.length, "hotel");
    shownItems = items;
    sync3d();
    updateFilterBadge();
    if (refit) fit(items);
  }

  // The Filters button shows how many filters are switched on.
  function updateFilterBadge() {
    var n = ($("type").value ? 1 : 0) + ($("open-only").checked ? 1 : 0);
    $("more-count").textContent = n;
    $("more-count").hidden = n === 0;
  }

  function hover(id, on) {
    var m = markers[id], node = m && m.getElement();
    if (node && id !== activeId) node.classList.toggle("active", on);
  }

  function setActive(id) {
    var old = activeId && markers[activeId] && markers[activeId].getElement();
    if (old) old.classList.remove("active");
    activeId = id;
    var now = id && markers[id] && markers[id].getElement();
    if (now) now.classList.add("active");
    sync3d();
  }

  /* ---------- detail ---------- */

  function fact(dl, label, value) {
    var d = el("div");
    d.appendChild(el("dt", null, label));
    d.appendChild(el("dd", null, value));
    dl.appendChild(d);
  }

  function link(cls, text, href) {
    var a = el("a", cls, text);
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    return a;
  }

  // Price per night with a nights stepper and the total for the stay. Uses the
  // hotel's own price when the owner has set one, otherwise the typical range
  // for its type, marked as an estimate.
  function priceBox(h) {
    var box = el("div", "pricebox");
    var per = priceOf(h), range = per ? null : rangeOf(h);
    if (!per && !range) {
      box.appendChild(el("p", "pricenone", "Price per night not listed"));
      return box;
    }

    if (range) box.appendChild(el("span", "esttag", "Estimate"));
    var price = el("p", "price", per ? money(per) : rangeText(range, 1));
    price.appendChild(el("small", null, " / night"));
    box.appendChild(price);

    var row = el("div", "nights");
    var minus = el("button", "step", "−"), plus = el("button", "step", "+");
    var count = el("span", "nightcount"), total = el("p", "total");
    minus.type = plus.type = "button";
    minus.setAttribute("aria-label", "One night fewer");
    plus.setAttribute("aria-label", "One night more");
    count.setAttribute("aria-live", "polite");
    function draw() {
      count.textContent = plural(nights, "night");
      total.textContent = (per ? "Total " + money(per * nights) : "Total about " + rangeText(range, nights));
      minus.disabled = nights <= 1;
      plus.disabled = nights >= 60;
    }
    minus.addEventListener("click", function () { if (nights > 1) { nights--; draw(); } });
    plus.addEventListener("click", function () { if (nights < 60) { nights++; draw(); } });
    row.appendChild(minus); row.appendChild(count); row.appendChild(plus);
    box.appendChild(row);
    box.appendChild(total);
    box.appendChild(el("p", "pricehint", per
      ? "Confirm the rate with the hotel before booking."
      : "Typical range for a " + h.type.toLowerCase() + " in this region, not this place’s own rate. Ask the hotel for the exact price."));
    draw();
    return box;
  }

  function openDetail(id) {
    var h = byId(id);
    if (!h) return;
    setActive(id);

    detailEl.textContent = "";
    var back = el("button", "back");
    back.type = "button";
    back.title = "Back to all hotels";
    back.setAttribute("aria-label", "Back to all hotels");
    back.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
    back.addEventListener("click", closeDetail);

    var photo = el("div", "photo");
    var frame = el("iframe");
    frame.src = streetViewEmbed(h);
    frame.title = "Google Street View near " + h.name;
    frame.loading = "lazy";
    frame.referrerPolicy = "no-referrer-when-downgrade";
    frame.allowFullscreen = true;
    photo.appendChild(frame);
    photo.appendChild(back);
    detailEl.appendChild(photo);
    detailEl.appendChild(el("p", "caption",
      "Google Street View from the nearest street — drag to look around. For photos of the hotel itself, open it in Google Maps."));

    var body = el("div", "body");
    var top = el("div", "cardtop");
    top.appendChild(el("span", "kind", h.type));
    top.appendChild(statusNode(h));
    body.appendChild(top);
    body.appendChild(el("h2", null, h.name));
    body.appendChild(el("p", "area", place(h)));
    if (h.stars) body.appendChild(el("p", "stars", stars(h.stars) + " " + h.stars + "-star"));

    body.appendChild(priceBox(h));

    var dl = el("dl", "facts");
    fact(dl, "Opening hours", h.hours || "Not listed");
    if (h.phone) fact(dl, "Phone", h.phone);
    if (h.rooms) fact(dl, "Rooms", String(h.rooms));
    if (h.checkIn) fact(dl, "Check-in", h.checkIn);
    if (h.checkOut) fact(dl, "Check-out", h.checkOut);
    if (h.email) fact(dl, "Email", h.email);
    body.appendChild(dl);

    if (h.features.length) {
      body.appendChild(el("h3", null, "Features"));
      var tags = el("ul", "tags");
      h.features.forEach(function (f) { tags.appendChild(el("li", null, f)); });
      body.appendChild(tags);
    }

    var actions = el("div", "actions");
    actions.appendChild(link("btn", "Check rooms and prices", roomsLink(h)));
    actions.appendChild(link("btn ghost", "Directions", directionsLink(h)));
    actions.appendChild(link("btn ghost", "Google Maps", googleMapsLink(h)));
    if (h.phone) {
      var call = el("a", "btn ghost", "Call");
      call.href = "tel:" + h.phone.split(/[;,]/)[0].replace(/[^\d+]/g, "");
      actions.appendChild(call);
    }
    if (h.website) actions.appendChild(link("btn ghost", "Website", h.website));
    var share = el("button", "btn ghost", "Copy link");
    share.type = "button";
    share.addEventListener("click", function () {
      var done = function () { share.textContent = "Link copied"; };
      if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, function () {});
    });
    actions.appendChild(share);
    body.appendChild(actions);

    var src = el("p", "source", "Details come from ");
    src.appendChild(link(null, "OpenStreetMap", h.osmUrl));
    src.appendChild(document.createTextNode(". Room availability and prices are shown by Google when you check rooms."));
    body.appendChild(src);
    detailEl.appendChild(body);

    filtersEl.hidden = true;
    listEl.hidden = true;
    emptyEl.hidden = true;
    detailEl.hidden = false;
    detailEl.scrollTop = 0;
    $("side").scrollTop = 0;   // on phones the whole panel scrolls
    back.focus({ preventScroll: true });

    if (!map.hasLayer(markers[id])) markers[id].addTo(map);
    goTo(h);
    setHash(id);
  }

  function leaveDetail() {
    setActive(null);
    detailEl.hidden = true;
    detailEl.textContent = "";
    filtersEl.hidden = false;
    setHash("");
  }

  function closeDetail() {
    var id = activeId;
    leaveDetail();
    renderList(true);
    updateArrows();
    var card = id && listEl.querySelector('[data-id="' + id + '"]');
    if (card) { card.focus(); card.scrollIntoView({ block: "nearest" }); }
  }

  /* ---------- start ---------- */

  ["q", "type", "sort", "open-only"].forEach(function (id) {
    $(id).addEventListener("input", function () { renderList(true); });
  });
  $("refresh").addEventListener("click", function () { load(true); });
  $("home").addEventListener("click", function () {
    if (activeId) closeDetail();
    goHome();
  });
  $("more-btn").addEventListener("click", function () {
    var open = $("more").hidden;
    $("more").hidden = !open;
    this.setAttribute("aria-expanded", String(open));
  });
  $("view-2d").addEventListener("click", function () { setView3d(false); });
  $("view-3d").addEventListener("click", function () { setView3d(true); });

  // Place menu, grouped by region in the order config.js gives.
  var areaSel = $("area");
  var regionOrder = cfg.REGIONS || [];
  var byRegion = {};
  AREAS.forEach(function (a) { (byRegion[a.region] = byRegion[a.region] || []).push(a); });
  Object.keys(byRegion).sort(function (a, b) {
    var ia = regionOrder.indexOf(a), ib = regionOrder.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
  }).forEach(function (region) {
    var group = document.createElement("optgroup");
    group.label = region;
    byRegion[region].forEach(function (a) {
      var o = el("option", null, a.name);
      o.value = a.id;
      group.appendChild(o);
    });
    areaSel.appendChild(group);
  });
  areaSel.addEventListener("change", function () { setArea(areaSel.value); });

  window.addEventListener("hashchange", function () {
    var want = readHash();
    if (want.area !== area.id) { setArea(want.area, want.hotel); return; }
    if (want.hotel && markers[want.hotel]) openDetail(want.hotel); else if (activeId) closeDetail();
  });

  var start = readHash();
  setArea(start.area, start.hotel);
})();
