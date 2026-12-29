/* Service Worker: speichert die ganze App, damit sie ohne Internet läuft.
   VERSION und DATEIEN schreibt werkzeug/version.py. Nicht von Hand ändern. */
const VERSION = '974781a8';
const DATEIEN = [
  "css/app.css",
  "fonts/jost-latin-400-normal.woff2",
  "fonts/jost-latin-500-normal.woff2",
  "fonts/jost-latin-700-normal.woff2",
  "fonts/jost-latin-800-normal.woff2",
  "fonts/jost.css",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "index.html",
  "js/ansichten.js",
  "js/buch.js",
  "js/fehlersuche.js",
  "js/garage.js",
  "js/kern.js",
  "js/pruefen.js",
  "js/pwa.js",
  "js/schaltplan.js",
  "js/sicherung.js",
  "js/start.js",
  "js/verlauf.js",
  "js/version.js",
  "js/wartung.js",
  "js/wissen.js",
  "manifest.webmanifest",
  "modelle/gemeinsam/motor-2takt-vario.js",
  "modelle/liste.js",
  "modelle/vespa-lx50/bild.js",
  "modelle/vespa-lx50/diagnose.js",
  "modelle/vespa-lx50/inhalte.js",
  "modelle/vespa-lx50/mehr.js",
  "modelle/vespa-lx50/schaltplan.js",
  "modelle/vespa-primavera50-4t/bild.js",
  "modelle/vespa-primavera50-4t/diagnose.js",
  "modelle/vespa-primavera50-4t/inhalte.js",
  "modelle/vespa-primavera50-4t/mehr.js",
  "modelle/vespa-primavera50-4t/schaltplan.js"
];

/* Der Name beginnt mit "rollapp-", weil sich alle Seiten unter titushrtm.github.io denselben Speicher teilen. */
const SPEICHER = 'rollapp-' + VERSION;

/* Erst wenn wirklich jede Datei da ist, gilt die Version als installiert.
   "?v=" sorgt dafür, dass kein Zwischenspeicher eine alte Datei liefert. */
self.addEventListener('install', e => e.waitUntil((async () => {
  const speicher = await caches.open(SPEICHER);
  try {
    await Promise.all(DATEIEN.map(async datei => {
      const antwort = await fetch(`${datei}?v=${VERSION}`, { cache: 'reload' });
      if (!antwort.ok) throw new Error(`${datei}: ${antwort.status}`);
      /* Direkt nach dem Veröffentlichen kann der Server noch die alte Seite liefern. Dann beim nächsten Mal. */
      if (datei == 'index.html' && !(await antwort.clone().text()).includes(`data-version="${VERSION}"`)) throw new Error('alte Seite');
      await speicher.put(datei, antwort);
    }));
  } catch (fehler) {
    await caches.delete(SPEICHER);
    throw fehler;
  }
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith('rollapp-') && name != SPEICHER) await caches.delete(name);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method != 'GET' || !url.href.startsWith(self.registration.scope)) return;
  const pfad = url.href.slice(self.registration.scope.length).split(/[?#]/)[0] || 'index.html';
  if (!DATEIEN.includes(pfad)) return;
  e.respondWith(caches.open(SPEICHER).then(s => s.match(pfad)).then(treffer => treffer || fetch(e.request)));
});

/* Eine neue Version wartet, bis js/pwa.js einen passenden Moment meldet. */
self.addEventListener('message', e => {
  if (e.data == 'uebernehmen') self.skipWaiting();
  if (e.data == 'version') e.ports[0].postMessage(VERSION);
});
