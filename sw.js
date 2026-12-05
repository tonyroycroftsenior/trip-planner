/* Days Offshore offline support.
   The app page, icons, tide tables and fonts are kept on the phone so the app opens with no signal.
   The page and tide tables are fetched fresh when online (network first) and fall back to the saved copy.
   Forecasts and harbour readings are saved by the app itself, so they show the last ones loaded. */
var CACHE = "days-offshore-v1";
var CORE = ["./", "index.html", "logo.svg", "apple-touch-icon.png",
  "tides/Tauranga-2026.csv", "tides/Tauranga-2027.csv", "tides/Gisborne-2026.csv", "tides/Gisborne-2027.csv",
  "tides/Napier-2026.csv", "tides/Napier-2027.csv", "tides/Onehunga-2026.csv", "tides/Onehunga-2027.csv",
  "tides/Port-Taranaki-2026.csv", "tides/Port-Taranaki-2027.csv"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(CORE.map(function (u) { return c.add(new Request(u, { cache: "reload" })).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function networkFirst(req, key) {
  return fetch(req).then(function (res) {
    if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(key || req, copy); }); }
    return res;
  }).catch(function () {
    return caches.match(key || req, { ignoreSearch: true }).then(function (hit) {
      return hit || caches.match("index.html", { ignoreSearch: true });
    });
  });
}
function cacheFirst(req) {
  return caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (res) {
      if (res && (res.ok || res.type === "opaque")) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      return res;
    });
  });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  /* The app's own update check must always ask the server */
  if (url.origin === location.origin && url.searchParams.has("check")) return;
  if (req.mode === "navigate") { e.respondWith(networkFirst(req, new Request("index.html"))); return; }
  if (url.origin === location.origin) {
    if (/\.(json)$/.test(url.pathname)) return;           /* alerts.json etc: always live */
    e.respondWith(networkFirst(new Request(url.origin + url.pathname)));
    return;
  }
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") { e.respondWith(cacheFirst(req)); return; }
});
