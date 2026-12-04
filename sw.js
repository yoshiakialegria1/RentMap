/*
 * Service worker: makes RentMap installable and lets it open without a
 * connection.
 *
 * Only the app's own files are handled. They are fetched from the network
 * first, so a new version shows up as soon as it is published, and the saved
 * copy is used when the network is unavailable. Map tiles, hotel data and
 * Google content are left to the browser.
 */
var CACHE = "rentmap-shell-v6";
var SHELL = [
  "./",
  "index.html",
  "map.html",
  "landing.js",
  "style.css",
  "app.js",
  "hours.js",
  "config.js",
  "snapshots/bulacan.js",
  "manifest.webmanifest",
  "vendor/leaflet/leaflet.js",
  "vendor/leaflet/leaflet.css",
  "icons/icon-192.png",
  "icons/icon.svg"
];

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) { return cache.addAll(SHELL); }));
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req).then(function (res) {
      if (res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        return hit || (req.mode === "navigate" ? caches.match("map.html") : Response.error());
      });
    })
  );
});
