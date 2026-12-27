// Service worker: keeps the app screens on the phone so they open instantly and
// still open without internet. Requests to the Apps Script API are never cached.
// When you change any file, raise the version number below so phones pick it up.
var VERSION = 'halldesk-v33';
// Another copy of this site in another folder of the same address (a trial) keeps its own saved files.
var FOLDER = new URL('./', self.location.href).pathname;
var MARK = FOLDER === '/halldesk/' ? '' : '@' + FOLDER;
var CACHE = VERSION + MARK;
function ours(k) { return MARK ? k.slice(-MARK.length) === MARK : k.indexOf('@') < 0; }
var FILES = [
  './', './index.html', './HallDesk.html', './officedesk.html', './officedesk-halls.html',
  './config.js', './hall-list.js', './hall.js', './api.js', './install.js',
  './manifest.webmanifest', './manifest-supervisor.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
  './icons/supervisor-192.png', './icons/supervisor-512.png', './icons/apple-touch-icon-supervisor.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return ours(k) && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// Network first (so updates show up), falling back to the saved copy when offline.
// "no-cache" makes the browser ask GitHub whether the file changed, instead of reusing
// its own copy for up to 10 minutes, so a newly uploaded page shows at once.
function fresh(req) {
  try { return fetch(new Request(req, { cache: 'no-cache' })); } catch (err) { return fetch(req); }
}
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fresh(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () {
      return caches.open(CACHE).then(function (c) {
        return c.match(req, { ignoreSearch: true }).then(function (hit) { return hit || c.match('./HallDesk.html'); });
      });
    })
  );
});
