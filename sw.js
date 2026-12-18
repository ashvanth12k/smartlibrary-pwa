/* ==========================================================================
   SmartLibrary Service Worker
   Handles offline caching, cache version management, and graceful fallbacks.
   ========================================================================== */

const CACHE_VERSION = "smartlibrary-cache-v1";

// All essential application shell files, book data, icons, and local covers
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./books.json",
  "./manifest.json",
  "./icon192.png",
  "./icon512.png",
  "./assets/covers/book-01.png",
  "./assets/covers/book-02.png",
  "./assets/covers/book-03.png",
  "./assets/covers/book-04.png",
  "./assets/covers/book-05.png",
  "./assets/covers/book-06.png",
  "./assets/covers/book-07.png",
  "./assets/covers/book-08.png",
  "./assets/covers/book-09.png",
  "./assets/covers/book-10.png",
  "./assets/covers/book-11.png",
  "./assets/covers/book-12.png",
  "./assets/covers/book-13.png",
  "./assets/covers/book-14.png",
  "./assets/covers/book-15.png",
  "./assets/covers/book-16.png",
  "./assets/covers/book-17.png",
  "./assets/covers/book-18.png",
  "./assets/covers/book-19.png",
  "./assets/covers/book-20.png",
  "./assets/covers/book-21.png",
  "./assets/covers/book-22.png",
  "./assets/covers/book-23.png",
  "./assets/covers/book-24.png",
  "./assets/covers/book-25.png",
  "./assets/covers/book-26.png"
];

/**
 * Install Event:
 * Pre-caches all essential assets so the app works immediately offline.
 */
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  // Activate updated service worker without waiting for old tabs to close
  self.skipWaiting();
});

/**
 * Activate Event:
 * Removes outdated cache versions and takes control of open clients.
 */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_VERSION)
          .map((oldName) => caches.delete(oldName))
      );
    }).then(() => self.clients.claim())
  );
});

/**
 * Fetch Event:
 * Uses Cache-First strategy for fast offline loading, falling back to network
 * and storing valid responses. Handles navigation and missing resources gracefully.
 */
self.addEventListener("fetch", (event) => {
  const request = event.request;

  // Only handle GET requests within the same origin
  if (request.method !== "GET") return;
  const requestUrl = new URL(request.url);
  if (requestUrl.origin !== self.location.origin) return;

  // For HTML page navigations, try cache first then network, with index.html fallback
  if (request.mode === "navigate") {
    event.respondWith(
      caches.match(request).then((cachedPage) => {
        if (cachedPage) return cachedPage;
        return fetch(request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.ok) {
              const copy = networkResponse.clone();
              caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
            }
            return networkResponse;
          })
          .catch(() => caches.match("./index.html"));
      })
    );
    return;
  }

  // Cache-first for static assets, JSON data, icons, and book covers
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_VERSION).then((cache) => {
              cache.put(request, responseClone);
            });
          }
          return networkResponse;
        })
        .catch(() => {
          // Graceful offline response when an uncached resource cannot be fetched
          return new Response(
            JSON.stringify({ error: "Resource unavailable offline." }),
            {
              status: 503,
              statusText: "Service Unavailable (Offline)",
              headers: { "Content-Type": "application/json" }
            }
          );
        });
    })
  );
});
