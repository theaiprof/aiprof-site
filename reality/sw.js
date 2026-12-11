/* Reality service worker. Network first, so readers always get the newest cards when online;
   the cache is only a fallback for a dropped connection. Scope: /reality/ only. Stores no personal data.
   VERSION is rewritten by tools/build_pulse.py on every build. */
var VERSION = 'pulse-197f0b0540';
var CORE = ['./', 'manifest.webmanifest', '../assets/site.css', '../assets/pulse.css', '../assets/js/pulse.js', '../assets/js/pulse-theme.js',
            '../assets/data/pulse-index.js', '../assets/img/logo-mark.svg'];
self.addEventListener('install', function (ev) {
  ev.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (ev) {
  ev.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('pulse-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (ev) {
  var req = ev.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  var nav = req.mode === 'navigate';
  ev.respondWith(fetch(req).then(function (res) {
    if (res && res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: nav }).then(function (hit) { return hit || (nav ? caches.match('./').then(function (r) { return r || Response.error(); }) : Response.error()); });
  }));
});
