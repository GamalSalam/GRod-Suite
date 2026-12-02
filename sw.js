/* GRod Suite service worker: network-first for pages, cache-first for assets.
 * Bump CACHE_VERSION on every deploy. */
const CACHE_VERSION = 'grod-suite-v2.0.1';
const PRECACHE = [
    // main app (root)
    './', 'index.html', 'grod.html', 'gbtorque.html', 'rodbook.html', 'manifest.json',
    'shared/common.css', 'shared/license.js',
    'icon.png', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'favicon.png',
    // company logos
    'company-logos/KPC-logo.png', 'company-logos/CMS-logo.png', 'company-logos/PV-logo.png',
    // GRod
    'grod/assets/icon.png', 'grod/assets/title.jpg', 'grod/data/data.json',
    // GBTorque
    'gbtorque/assets/icon.png', 'gbtorque/assets/favicon.png', 'gbtorque/assets/header-logo.png',
    'gbtorque/assets/four-bar-linkage.png', 'gbtorque/data/units_pro.json',
    // RodBook
    'rodbook/assets/icon.png', 'rodbook/data/rods.json', 'rodbook/data/tubing.json',
    'rodbook/data/surface-unit.json', 'rodbook/data/tac.json',
    'rodbook/data/seating-nipple.json', 'rodbook/data/fishing-tools.json', 'rodbook/data/pumpSetting-depth.json'
];

self.addEventListener('install', function (e) {
    e.waitUntil(caches.open(CACHE_VERSION).then(function (c) {
        // Missing optional files must not break the install.
        return Promise.all(PRECACHE.map(function (u) { return c.add(u).catch(function () {}); }));
    }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
    e.waitUntil(caches.keys().then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE_VERSION; })
            .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
    const req = e.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin !== location.origin) return;          // Worker/API calls are never cached

    const isPage = req.mode === 'navigate' || /\.(html|js|css|json)$/.test(url.pathname) || url.pathname.endsWith('/');
    if (isPage) {
        e.respondWith(fetch(req).then(function (r) {
            if (r.ok) { const copy = r.clone(); caches.open(CACHE_VERSION).then(function (c) { c.put(req, copy); }); }
            return r;
        }).catch(function () {
            return caches.match(req, { ignoreSearch: true }).then(function (m) { return m || caches.match('index.html'); });
        }));
        return;
    }
    // Images and other static files: show the cached copy at once, refresh it in the background.
    e.respondWith(caches.match(req).then(function (m) {
        var net = fetch(req).then(function (r) {
            if (r.ok) { const copy = r.clone(); caches.open(CACHE_VERSION).then(function (c) { c.put(req, copy); }); }
            return r;
        });
        if (m) { net.catch(function () {}); return m; }
        return net;
    }));
});
