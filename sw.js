/* Service Worker fuer Offline-Betrieb. CACHE_VERSION bei jedem App-Versionsbump (Footer in index.html) mit erhoehen. */
const CACHE_VERSION = "v1.5";
const CACHE_NAME = `wartungsprotokoll-${CACHE_VERSION}`;
const PRECACHE_URLS = [
	"./",
	"./index.html",
	"./manifest.json",
	"./assets/icon-192.png",
	"./assets/icon-512.png",
	"./assets/cookie-consent.js"
];

self.addEventListener("install", (event) => {
	event.waitUntil(
		caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
	);
	self.skipWaiting();
});

self.addEventListener("activate", (event) => {
	event.waitUntil(
		caches.keys().then((names) =>
			Promise.all(names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n)))
		)
	);
	self.clients.claim();
});

self.addEventListener("fetch", (event) => {
	const req = event.request;
	if (req.method !== "GET" || !req.url.startsWith(self.location.origin)) return;

	// HTML-Dokument: erst Netzwerk (aktuellste Version), sonst Cache (Offline)
	if (req.mode === "navigate" || req.destination === "document") {
		event.respondWith(
			fetch(req)
				.then((res) => {
					const clone = res.clone();
					caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
					return res;
				})
				.catch(() => caches.match(req).then((cached) => cached || caches.match("./index.html")))
		);
		return;
	}

	// Statische Assets: sofort aus Cache, im Hintergrund aktualisieren
	event.respondWith(
		caches.match(req).then((cached) => {
			const network = fetch(req)
				.then((res) => {
					const clone = res.clone();
					caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
					return res;
				})
				.catch(() => cached);
			return cached || network;
		})
	);
});
