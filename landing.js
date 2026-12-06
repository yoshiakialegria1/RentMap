/* Landing page: fills the numbers and the region folders from config.js. */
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
  places.forEach(function (p) { (groups[p.region || "Philippines"] = groups[p.region || "Philippines"] || []).push(p); });
  var names = Object.keys(groups).sort(function (a, b) {
    var ia = order.indexOf(a), ib = order.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
  });

  var regions = document.getElementById("regions");
  names.forEach(function (name) {
    var list = groups[name];
    var hotels = list.reduce(function (sum, p) { return sum + (counts[p.id] || 0); }, 0);

    var folder = el("details", "folder");
    var head = el("summary");
    var title = el("span", "foldername");
    title.appendChild(el("b", null, name));
    title.appendChild(el("small", null, list.length + (list.length === 1 ? " place" : " places") +
      (hotels ? " · " + hotels.toLocaleString("en-PH") + " places to stay" : "")));
    head.appendChild(title);
    var chev = el("span", "chev");
    chev.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    head.appendChild(chev);
    folder.appendChild(head);

    var grid = el("div", "places");
    list.forEach(function (p) {
      var a = el("a", "placecard");
      a.href = link(p);
      a.appendChild(el("b", null, p.name));
      a.appendChild(el("span", null, counts[p.id] ? counts[p.id].toLocaleString("en-PH") + " places to stay" : "Open on the map"));
      grid.appendChild(a);
    });
    folder.appendChild(grid);
    regions.appendChild(folder);
  });

  var total = places.reduce(function (sum, p) { return sum + (counts[p.id] || 0); }, 0);
  document.getElementById("stat-places").textContent = places.length;
  document.getElementById("stat-hotels").textContent = total ? total.toLocaleString("en-PH") + "+" : "Thousands";
})();
