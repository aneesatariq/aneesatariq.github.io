'use strict';

// Network-first PWA worker with versioned shell precache for GitHub Pages / Apache.
const VERSION = '1.1.0';
const CACHE = `aneesa-tariq-portfolio:shell:${VERSION}`;

const SHELL = [
  './',
  './index.html',
  './offline.html',
  './404.html',
  './manifest.json',
  './assets/json/content.json',
  './assets/json/settings.json',
  './assets/json/version.json',
  './assets/css/tokens.css',
  './assets/css/base.css',
  './assets/css/layout.css',
  './assets/css/components.css',
  './assets/css/animations.css',
  './assets/css/welcome.css',
  './assets/js/app.js',
  './assets/js/modules/utils.js',
  './assets/js/modules/effects.js',
  './assets/js/modules/render.js',
  './assets/js/modules/nav.js',
  './assets/js/modules/filters.js',
  './assets/js/modules/dialogs.js',
  './assets/js/modules/contact.js',
  './assets/js/modules/motion.js',
  './assets/js/modules/welcome.js',
  './assets/js/modules/pwa.js',
  './assets/fonts/outfit-latin-variable.woff2',
  './assets/fonts/inter-latin-variable.woff2',
  './assets/image/covers/hero-480.webp',
  './assets/image/covers/hero-800.webp',
  './assets/image/covers/hero-800.jpg',
  './assets/image/covers/about-480.webp',
  './assets/image/covers/about-800.webp',
  './assets/image/covers/about-800.jpg',
  './assets/image/icons/favicon.svg',
  './assets/image/icons/icon-192.png',
  './assets/image/icons/icon-512.png',
  './assets/resume/Aneesa-Tariq-Cv.pdf'
];

function toScopedURL(path) {
  return new URL(path, self.registration.scope).href;
}

async function precacheShell() {
  const cache = await caches.open(CACHE);
  await Promise.all(
    SHELL.map(async (path) => {
      try {
        const url = toScopedURL(path);
        const response = await fetch(url, { cache: 'reload' });
        if (response.ok) await cache.put(url, response.clone());
      } catch {
        // Best-effort precache; live browsing must not depend on it.
      }
    })
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    await precacheShell();
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key.startsWith('aneesa-tariq-portfolio:') && key !== CACHE)
        .map((key) => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'ACTIVATE_UPDATE') {
    event.waitUntil(self.skipWaiting());
  }
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    try {
      const response = await fetch(event.request);
      if (response.ok && event.request.mode === 'navigate') {
        const cache = await caches.open(CACHE);
        cache.put(event.request, response.clone()).catch(() => {});
      }
      return response;
    } catch {
      const cached = await caches.match(event.request);
      if (cached) return cached;

      if (event.request.mode === 'navigate') {
        const offlineURL = toScopedURL('./offline.html');
        const offline = await caches.match(offlineURL);
        if (offline) return offline;
      }

      return Response.error();
    }
  })());
});
