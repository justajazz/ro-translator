// Service worker: keeps the app shell on the phone so the app opens without a connection.
// CACHE_VERSION is a hash of the app files: run `node tools/stamp-sw.mjs` after any change (a test checks it).
// The origin justajazz.github.io is shared with other sites, so only caches named rotranslator-* are touched.
const CACHE_VERSION = "rotranslator-1e25b8b12f";

const APP_FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/app.css",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "js/analytics.js",
  "js/app.js",
  "js/chatExport.js",
  "js/claude.js",
  "js/composer.js",
  "js/context.js",
  "js/help.js",
  "js/demoClient.js",
  "js/dialog.js",
  "js/guard.js",
  "js/i18n.js",
  "js/icons.js",
  "js/lock.js",
  "js/media.js",
  "js/prompt.js",
  "js/recorder.js",
  "js/render.js",
  "js/settings.js",
  "js/spend.js",
  "js/storage.js",
  "js/stt/index.js",
  "js/stt/openai.js",
  "js/tts.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_VERSION).then((cache) => cache.addAll(APP_FILES.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("rotranslator-") && k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  // APIs, the SDK from esm.sh and the usage counter always go to the network.
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((hit) => hit ?? fetch(event.request)),
  );
});
