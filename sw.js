// Offline support: cache the whole app on first visit. Network first (so updates show up right away),
// falling back to the cache when the tablet is offline.
const VERSION = "math-coach-v26";
const FILES = [
  "./", "index.html", "manifest.webmanifest", "css/styles.css",
  "js/app.js", "js/checker.js", "js/coach.js", "js/hints8.js", "js/gen8.js", "js/adapt.js", "js/install.js", "js/quiz.js", "js/content.js", "js/figures.js", "js/format.js", "js/foundations.js",
  "js/ink.js", "js/lock.js", "js/notebook.js", "js/practice.js", "js/report.js", "js/store.js",
  "js/expr.js", "js/answers.js", "js/paths.js", "js/g9.js", "js/gen9.js",
  "js/gen-util.js", "js/g10.js", "js/gen10.js", "js/g11.js", "js/gen11.js", "js/mhf4u.js", "js/genmhf4u.js", "js/mdm4u.js", "js/genmdm4u.js", "js/mcv4u.js", "js/genmcv4u.js", "js/nbcore.js", "js/photos.js", "js/nbreview.js", "js/nbsession.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png", "icons/notebook-192.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    // "no-cache" = always ask the server whether a file changed, so old and new app files never get mixed.
    fetch(e.request, { cache: "no-cache" })
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || caches.match("index.html"))),
  );
});
