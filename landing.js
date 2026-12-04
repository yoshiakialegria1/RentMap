/* Landing page: fills the place picker, the numbers and the place cards from config.js. */
(function () {
  "use strict";

  var cfg = window.RENTMAP || {};
  var counts = cfg.HOTEL_COUNTS || {};
  var places = [{ id: "bulacan", name: "Bulacan", region: "Central Luzon" }].concat(cfg.CITIES || []);
  var order = cfg.REGIONS || [];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function link(p) { return "map.html" + (p.id === "bulacan" ? "" : "#" + p.id); }

  var groups = {};
  places.forEach(function (p) { (groups[p.region || "Luzon"] = groups[p.region || "Luzon"] || []).push(p); });
  var names = Object.keys(groups).sort(function (a, b) {
    var ia = order.indexOf(a), ib = order.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
  });

  var select = document.getElementById("finder-place");
  var regions = document.getElementById("regions");
  names.forEach(function (name) {
    var og = document.createElement("optgroup");
    og.label = name;
    var block = el("div");
    block.appendChild(el("h3", null, name));
    var grid = el("div", "places");
    groups[name].forEach(function (p) {
      var o = el("option", null, p.name);
      o.value = p.id;
      og.appendChild(o);

      var a = el("a", "placecard");
      a.href = link(p);
      a.appendChild(el("b", null, p.name));
      a.appendChild(el("span", null, counts[p.id] ? counts[p.id].toLocaleString("en-PH") + " places to stay" : "Open on the map"));
      grid.appendChild(a);
    });
    select.appendChild(og);
    block.appendChild(grid);
    regions.appendChild(block);
  });

  document.getElementById("finder").addEventListener("submit", function (e) {
    e.preventDefault();
    var p = places.filter(function (x) { return x.id === select.value; })[0] || places[0];
    location.href = link(p);
  });

  var total = places.reduce(function (sum, p) { return sum + (counts[p.id] || 0); }, 0);
  document.getElementById("stat-places").textContent = places.length;
  document.getElementById("stat-hotels").textContent = total ? total.toLocaleString("en-PH") + "+" : "Thousands";
})();
