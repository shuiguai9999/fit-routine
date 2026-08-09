const CACHE_NAME = "fit-routine-v8";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=8",
  "./manifest.webmanifest?v=8",
  "./assets/icon.svg",
  "./assets/exercises/squat.png",
  "./assets/exercises/glute_bridge.png",
  "./assets/exercises/pushup.png",
  "./assets/exercises/row.png",
  "./assets/exercises/plank_sideplank.png",
  "./assets/exercises/stepper.png",
  "./src/app.js?v=8",
  "./src/data.js?v=8",
  "./src/store.js?v=8"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy));
          return response;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
