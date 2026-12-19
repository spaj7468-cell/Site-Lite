/* Site-Lite service worker — офлайн-доступ, версионируемый кэш */
var CACHE = 'site-lite-v2';
var CORE = ['./', './index.html', './css/qkc-core.css', './css/site.css', './js/qkc-core.js', './js/site.js',
            './manifest.webmanifest', './assets/favicon.png', './assets/icon-192.png', './assets/icon-512.png',
            './new-year.js', './new-year.css'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { if (res.status === 200) c.put(req, copy); }).catch(function () {});
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        return hit || (url.pathname.slice(-1) === '/' ? caches.match('./index.html') : null);
      });
    })
  );
});
