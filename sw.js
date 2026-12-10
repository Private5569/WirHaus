// WirHaus Offline-Speicher. Bei jeder neuen Version die Nummer erhöhen
// (gleiche Nummer wie APP_VERSION in index.html und "version" in version.json).
const CACHE = "wirhaus-1.5.3";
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
  "./js/22-modern.js",
  "./js/23-startseite.js",
  "./js/24-suche.js",
  "./js/25-zeitmaschine.js",
  "./js/26-jahresrueckblick.js",
  "./js/27-speicherschutz.js",
  "./js/28-wochenplan-drucken.js",
  "./js/29-aufgaben-plus.js",
  "./js/30-kalender-ansichten.js",
  "./js/31-einkaufslisten.js",
  "./js/32-fluessig.js",
  "./js/33-sicherung-erinnern.js",
  "./js/34-mehrere-fenster.js",
  "./js/35-einwilligung-teilen.js",
  "./js/36-erste-schritte.js",
  "./js/37-ruhige-glocke.js",
  "./js/38-weiterempfehlen.js",
  "./js/39-klarer-alltag.js",
  "./js/40-hilfe-und-stoerung.js",
  "./js/41-zurueck.js",
  "./js/99-start.js",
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
  "./datenschutz.html",
  "./impressum.html"
];

// Neue Version: alle Dateien vollständig laden, erst dann übernehmen.
// Klappt das nicht (Netz weg, Datei fehlt), bleibt die alte Version aktiv; ein dabei NEU angelegter,
// halb gefüllter Speicher wird wieder entfernt. Ein schon vorher vorhandener Speicher wird nie gelöscht.
self.addEventListener("install", (e) => {
  e.waitUntil(caches.has(CACHE).then((existed) =>
    caches.open(CACHE)
      .then((c) => c.addAll(FILES))
      .then(() => self.skipWaiting())
      .catch((err) => (existed ? Promise.reject(err) : caches.delete(CACHE).then(() => Promise.reject(err))))
  ));
});

// Alte Versionen aufräumen – NUR WirHaus-eigene Speicher („wirhaus-…“). Unter private5569.github.io
// können weitere Projekte liegen; deren Offline-Speicher bleiben unberührt.
const OWN_CACHE = (k) => /^wirhaus-/.test(k);
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => OWN_CACHE(k) && k !== CACHE).map((k) => caches.delete(k))))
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

const fromCache = (req) => caches.match(req, { ignoreSearch: true })
  .then((hit) => hit || (req.mode === "navigate" ? caches.match("./index.html") : undefined));
const keep = (req, res) => {
  if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
  return res;
};
const NET_WAIT = 3500; // so lange höchstens aufs Internet warten (schwaches Netz), dann aus dem Speicher

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("/version.json")) return; // immer direkt aus dem Internet
  // Dateien mit Versionsnummer (…?v=0.9.3) ändern sich nie: sofort aus dem Speicher, sonst laden und merken
  if (url.searchParams.has("v")) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => keep(req, res)).catch(() => fromCache(req))));
    return;
  }
  // Schriften, Symbole usw.: sofort aus dem Speicher, im Hintergrund auffrischen
  if (req.mode !== "navigate") {
    e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => {
      const net = fetch(req).then((res) => keep(req, res));
      if (hit) { net.catch(() => {}); return hit; }
      return net.catch(() => fromCache(req));
    }));
    return;
  }
  // Die Seite selbst zuerst aus dem Internet (aktuell) – bei schwachem Netz nach 3,5 Sekunden aus dem Speicher
  e.respondWith(new Promise((resolve) => {
    let done = false;
    const finish = (r) => { if (!done && r) { done = true; resolve(r); } };
    const t = setTimeout(() => fromCache(req).then(finish), NET_WAIT);
    fetch(req)
      // Geteilte Texte (…?share-text=…) nicht im Speicher ablegen
      .then((res) => { clearTimeout(t); finish(/[?&]share-/.test(url.search) ? res : keep(req, res)); })
      .catch(() => { clearTimeout(t); fromCache(req).then((hit) => { if (!done) { done = true; resolve(hit || Response.error()); } }); });
  }));
});
