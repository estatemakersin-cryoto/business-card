// Keeps the QR screen working offline (venue Wi-Fi / no signal).
// Online: always fetch the latest version (bypassing the browser cache).
// Offline: fall back to the last saved copy.
var CACHE = "qr-card-v10";
var FILES = ["./", "./ramraje-bhosale.vcf", "./photo-192.png", "./photo-512.png", "./card.webmanifest", "./qr-card.html", "./qrcode.min.js", "./qr.svg", "./logo.svg", "./logo.png", "./icon-192.png", "./photo.jpg", "./manifest.webmanifest"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(FILES.map(function (f) {
      return fetch(new Request(f, { cache: "reload" })).then(function (res) { if (res.ok) return c.put(f, res); });
    }));
  }));
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request, { cache: "no-cache" }).then(function (res) {
      if (res.ok && new URL(e.request.url).origin === location.origin) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true });
    })
  );
});
