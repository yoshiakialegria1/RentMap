(function () {
  "use strict";

  var cfg = window.RENTMAP || {};
  var listings = (cfg.LISTINGS || []).filter(function (l) {
    return typeof l.lat === "number" && typeof l.lng === "number";
  });
  var currency = cfg.CURRENCY || "₱";
  var home = cfg.HOME || { center: [14.85, 120.93], zoom: 11 };

  var $ = function (id) { return document.getElementById(id); };
  var listEl = $("list"), detailEl = $("detail"), filtersEl = $("filters");
  var emptyEl = $("empty"), countEl = $("count"), townsEl = $("towns");

  if (cfg.SAMPLE_DATA) $("sample-note").hidden = false;
  $("region").textContent = cfg.REGION || "";

  /* ---------- helpers ---------- */

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function num(n) { return Number(n).toLocaleString("en-PH"); }
  function money(n) { return currency + num(n); }

  function priceNode(cls, l, suffix) {
    var p = el("span", cls, money(l.rent));
    p.appendChild(el("small", null, suffix));
    return p;
  }

  function fmtDate(iso) {
    if (!iso) return "Ask";
    var d = new Date(iso + "T00:00:00");
    if (isNaN(d)) return iso;
    if (d <= new Date()) return "Now";
    return d.toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" });
  }

  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }

  function coords(l) { return l.lat + "," + l.lng; }

  // Google Street View picture of the house. With GOOGLE_MAPS_API_KEY set this
  // uses the official Maps Embed API; without a key it falls back to the
  // keyless embed, which Google does not guarantee.
  var googleKey = (cfg.GOOGLE_MAPS_API_KEY || "").trim();

  function streetViewEmbed(l) {
    if (googleKey) {
      return "https://www.google.com/maps/embed/v1/streetview?key=" + encodeURIComponent(googleKey) +
        "&location=" + coords(l) + "&heading=" + (l.heading || 0) + "&pitch=0&fov=80";
    }
    return "https://www.google.com/maps?layer=c&cbll=" + coords(l) +
      "&cbp=11," + (l.heading || 0) + ",0,0,0&output=svembed";
  }
  function streetViewLink(l) {
    return "https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=" + coords(l) +
      "&heading=" + (l.heading || 0);
  }
  function directionsLink(l) {
    return "https://www.google.com/maps/dir/?api=1&destination=" + coords(l);
  }

  function picture(l, interactive) {
    var node;
    if (l.photo) {
      node = el("img");
      node.src = l.photo;
      node.alt = "Photo of " + l.title;
      node.loading = "lazy";
    } else {
      node = el("iframe");
      node.src = streetViewEmbed(l);
      node.title = "Google Street View of " + l.title;
      node.loading = "lazy";
      node.referrerPolicy = "no-referrer-when-downgrade";
      node.allowFullscreen = true;
      if (!interactive) { node.tabIndex = -1; node.setAttribute("aria-hidden", "true"); }
    }
    return node;
  }

  /* ---------- map ---------- */

  var map = L.map("map", { zoomControl: false }).setView(home.center, home.zoom);
  L.control.zoom({ position: "bottomright" }).addTo(map);
  map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);

  var markers = {};
  listings.forEach(function (l) {
    var icon = L.divIcon({ className: "pin-wrap", html: '<div class="pin"></div>', iconSize: [0, 0] });
    var m = L.marker([l.lat, l.lng], {
      icon: icon, title: l.title, alt: l.title + ", " + money(l.rent) + " per month"
    });
    m.on("add", function () {
      m.getElement().querySelector(".pin").textContent = money(l.rent);
      m.getElement().classList.toggle("active", l.id === activeId);
    });
    m.on("click", function () { openDetail(l.id); });
    markers[l.id] = m;
  });

  // Leaflet drops view changes requested while a zoom animation is running,
  // so wait for it to finish first.
  function move(fn) {
    if (map._animatingZoom) map.once("zoomend", function () { move(fn); }); else fn();
  }

  function goHome() { move(function () { map.setView(home.center, home.zoom); }); }

  function fit(items) {
    if (!items.length) { goHome(); return; }
    move(function () {
      map.fitBounds(L.latLngBounds(items.map(function (l) { return [l.lat, l.lng]; })), {
        padding: [40, 40], maxZoom: 15
      });
    });
  }

  /* ---------- filters ---------- */

  var town = "";

  (function buildTownChips() {
    var names = [];
    listings.forEach(function (l) { if (l.area && names.indexOf(l.area) === -1) names.push(l.area); });
    names.sort();
    [""].concat(names).forEach(function (name) {
      var chip = el("button", "chip", name || "All towns");
      chip.type = "button";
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
  })();

  (function fillRentOptions() {
    var max = Math.max.apply(null, listings.map(function (l) { return l.rent; }).concat([0]));
    var step = max > 60000 ? 20000 : max > 20000 ? 5000 : max > 4000 ? 2000 : 500;
    for (var v = step; v < max; v += step) {
      var o = el("option", null, "Up to " + money(v));
      o.value = v;
      $("max-rent").appendChild(o);
    }
  })();

  function visible() {
    var q = $("q").value.trim().toLowerCase();
    var maxRent = Number($("max-rent").value) || Infinity;
    var minBeds = Number($("min-beds").value) || 0;
    var out = listings.filter(function (l) {
      if (town && l.area !== town) return false;
      if (l.rent > maxRent || (l.beds || 0) < minBeds) return false;
      if (!q) return true;
      var hay = [l.title, l.area, l.address, l.type, l.description].concat(l.features || []).join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    var sort = $("sort").value;
    out.sort(function (a, b) {
      if (sort === "rent-desc") return b.rent - a.rent;
      if (sort === "beds-desc") return (b.beds || 0) - (a.beds || 0) || a.rent - b.rent;
      if (sort === "available") return String(a.available || "9").localeCompare(String(b.available || "9"));
      return a.rent - b.rent;
    });
    return out;
  }

  function clearFilters() {
    $("q").value = "";
    $("max-rent").value = "";
    $("min-beds").value = "";
    townsEl.firstChild.click();
  }

  /* ---------- list ---------- */

  var activeId = null;

  function place(l) { return [l.address, l.area].filter(Boolean).join(", "); }

  function metaItem(parent, value, label) {
    var s = el("span");
    s.appendChild(el("b", null, value));
    s.appendChild(document.createTextNode(" " + label));
    parent.appendChild(s);
  }

  function renderList(refit) {
    var items = visible();
    listEl.textContent = "";
    items.forEach(function (l) {
      var li = el("li");
      var card = el("button", "card");
      card.type = "button";
      card.dataset.id = l.id;

      var thumb = el("span", "thumb");
      thumb.appendChild(picture(l, false));
      thumb.appendChild(el("span", "kind", l.type || "House"));
      thumb.appendChild(priceNode("badge", l, " / mo"));
      card.appendChild(thumb);

      var info = el("span", "info");
      info.appendChild(el("h3", null, l.title));
      info.appendChild(el("p", "area", place(l)));
      var meta = el("span", "meta");
      metaItem(meta, l.beds, l.beds === 1 ? "bed" : "beds");
      metaItem(meta, l.baths, l.baths === 1 ? "bath" : "baths");
      if (l.sqm) metaItem(meta, num(l.sqm), "sq m");
      info.appendChild(meta);
      card.appendChild(info);

      card.addEventListener("click", function () { openDetail(l.id); });
      card.addEventListener("mouseenter", function () { hover(l.id, true); });
      card.addEventListener("mouseleave", function () { hover(l.id, false); });
      li.appendChild(card);
      listEl.appendChild(li);
    });

    var shown = {};
    items.forEach(function (l) { shown[l.id] = true; });
    listings.forEach(function (l) {
      var m = markers[l.id];
      if (shown[l.id]) { if (!map.hasLayer(m)) m.addTo(map); }
      else if (map.hasLayer(m)) map.removeLayer(m);
    });

    listEl.hidden = items.length === 0;
    emptyEl.hidden = items.length > 0;
    countEl.textContent = items.length === listings.length
      ? plural(listings.length, "house") + " for rent"
      : items.length + " of " + plural(listings.length, "house");
    if (refit) fit(items);
  }

  function hover(id, on) {
    var m = markers[id], node = m && m.getElement();
    if (node && id !== activeId) node.classList.toggle("active", on);
  }

  function setActive(id) {
    if (activeId && markers[activeId].getElement()) markers[activeId].getElement().classList.remove("active");
    activeId = id;
    if (id && markers[id].getElement()) markers[id].getElement().classList.add("active");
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

  function openDetail(id) {
    var l = listings.filter(function (x) { return x.id === id; })[0];
    if (!l) return;
    setActive(id);

    detailEl.textContent = "";
    var back = el("button", "back");
    back.type = "button";
    back.title = "Back to all houses";
    back.setAttribute("aria-label", "Back to all houses");
    back.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
    back.addEventListener("click", closeDetail);

    var photo = el("div", "photo");
    photo.appendChild(picture(l, true));
    photo.appendChild(back);
    detailEl.appendChild(photo);
    detailEl.appendChild(el("p", "caption", l.photo
      ? "Photo provided by the owner."
      : "Google Street View — drag to look around. The image may be older than the listing."));

    var body = el("div", "body");
    body.appendChild(el("span", "kind", l.type || "House"));
    body.appendChild(el("h2", null, l.title));
    body.appendChild(el("p", "area", place(l)));
    var price = el("p", "price", money(l.rent));
    price.appendChild(el("small", null, " / month"));
    body.appendChild(price);

    var dl = el("dl", "facts");
    fact(dl, "Bedrooms", String(l.beds));
    fact(dl, "Bathrooms", String(l.baths));
    if (l.sqm) fact(dl, "Floor area", num(l.sqm) + " sq m");
    fact(dl, "Available", fmtDate(l.available));
    if (l.contact) fact(dl, "Contact", l.contact);
    body.appendChild(dl);

    if (l.description) {
      body.appendChild(el("h3", null, "About this house"));
      body.appendChild(el("p", null, l.description));
    }

    if (l.features && l.features.length) {
      body.appendChild(el("h3", null, "Features"));
      var tags = el("ul", "tags");
      l.features.forEach(function (f) { tags.appendChild(el("li", null, f)); });
      body.appendChild(tags);
    }

    var actions = el("div", "actions");
    actions.appendChild(link("btn", "Get directions", directionsLink(l)));
    actions.appendChild(link("btn ghost", "Google Maps", streetViewLink(l)));
    var share = el("button", "btn ghost", "Copy link");
    share.type = "button";
    share.addEventListener("click", function () {
      var done = function () { share.textContent = "Link copied"; };
      if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, function () {});
    });
    actions.appendChild(share);
    body.appendChild(actions);
    detailEl.appendChild(body);

    filtersEl.hidden = true;
    listEl.hidden = true;
    emptyEl.hidden = true;
    detailEl.hidden = false;
    detailEl.scrollTop = 0;
    back.focus();

    if (!map.hasLayer(markers[id])) markers[id].addTo(map);
    move(function () { map.setView([l.lat, l.lng], Math.max(map.getZoom(), 15)); });
    if (location.hash !== "#" + id) history.replaceState(null, "", "#" + id);
  }

  function closeDetail() {
    var id = activeId;
    setActive(null);
    detailEl.hidden = true;
    detailEl.textContent = "";
    filtersEl.hidden = false;
    history.replaceState(null, "", location.pathname + location.search);
    renderList(true);
    var card = id && listEl.querySelector('[data-id="' + id + '"]');
    if (card) { card.focus(); card.scrollIntoView({ block: "nearest" }); }
  }

  /* ---------- start ---------- */

  ["q", "max-rent", "min-beds", "sort"].forEach(function (id) {
    $(id).addEventListener("input", function () { renderList(true); });
  });
  $("clear").addEventListener("click", clearFilters);
  $("home").addEventListener("click", function () {
    if (activeId) closeDetail();
    goHome();
  });
  window.addEventListener("hashchange", function () {
    var id = location.hash.slice(1);
    if (id && markers[id]) openDetail(id); else if (activeId) closeDetail();
  });

  renderList(true);
  var start = location.hash.slice(1);
  if (start && markers[start]) openDetail(start);
})();
