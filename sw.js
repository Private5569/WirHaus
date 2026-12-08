// WirHaus Offline-Speicher. Bei jeder neuen Version die Nummer erhöhen
// (gleiche Nummer wie APP_VERSION in index.html und "version" in version.json).
const CACHE = "wirhaus-0.9.2";
const FILES = [
  "./",
  "./index.html",
  "./css/wirhaus.css",
  "./js/01-grundlagen.js",
  "./js/02-stammdaten.js",
  "./js/03-speichern.js",
  "./js/04-logik.js",
  "./js/05-bausteine.js",
  "./js/06-seiten.js",
  "./js/07-einstellungen.js",
  "./js/08-anzeige-dialoge.js",
  "./js/09-aktionen.js",
  "./js/10-testhaushalte.js",
  "./js/11-einrichtung.js",
  "./js/12-familie.js",
  "./js/13-schnell-eingabe.js",
  "./js/14-extras.js",
  "./js/15-sprachen.js",
  "./js/16-gemeinsamer-haushalt.js",
  "./js/17-erinnerungen.js",
  "./js/18-familienrat.js",
  "./js/19-essen.js",
  "./js/20-installieren.js",
  "./js/21-selbsttest.js",
  "./js/22-start.js",
  "./installieren.html",
  "./qr.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./fonts/inter.css",
  "./fonts/inter-latin.woff2",
  "./fonts/inter-latin-ext.woff2",
  "./datenschutz.html"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Push-Erinnerungen (vom WirHaus-Server um 7 und 19 Uhr)
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "WirHaus", {
    body: d.body || "", tag: d.tag || "wirhaus", renotify: true,
    icon: "icons/icon-192.png", badge: "icons/icon-192.png", data: { url: "./" }
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
    for (const c of cs) { if ("focus" in c) return c.focus(); }
    return self.clients.openWindow("./");
  }));
});

// Immer zuerst aus dem Internet (aktuell), ohne Netz aus dem Speicher.
self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("/version.json")) return; // immer direkt aus dem Internet
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true })
        .then((hit) => hit || (req.mode === "navigate" ? caches.match("./index.html") : undefined)))
  );
});
