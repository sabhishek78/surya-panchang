import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

function collectDistFiles(dir: string, root: string, out: string[] = []): string[] {
  const skipDirs = new Set(['panchang', 'ekadashi', 'festivals', 'eclipses', 'diwali', 'directory']);
  for (const entry of readdirSync(dir)) {
    if (entry === 'sw.js' || entry === 'sitemap.xml' || entry === 'robots.txt') continue;
    if (dir === root && skipDirs.has(entry)) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      collectDistFiles(full, root, out);
    } else {
      const rel = relative(root, full).replace(/\\/g, '/');
      out.push(`./${rel}`);
    }
  }
  return out;
}

/**
 * Generates a lightweight, zero-dependency offline Service Worker (`sw.js`)
 * that precaches all Vite build assets and enables full Airplane-Mode reloads.
 */
function suryaOfflineSwPlugin(): Plugin {
  return {
    name: 'surya-offline-sw',
    apply: 'build',
    closeBundle() {
      const distDir = resolve(__dirname, 'dist');
      const files = ['./', ...collectDistFiles(distDir, distDir)];
      const version = `surya-panchang-${Date.now()}`;
      const swCode = `const CACHE_NAME = ${JSON.stringify(version)};
const PRECACHE_URLS = ${JSON.stringify(files, null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Navigation requests: serve cached shell when offline (preserving ?city= / ?view= params)
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  // Same-origin assets: cache-first for instant offline speed
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  // Google Fonts: stale-while-revalidate
  if (url.hostname.includes('fonts.googleapis.com') || url.hostname.includes('fonts.gstatic.com')) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const fetched = fetch(req)
          .then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req, copy));
            }
            return res;
          })
          .catch(() => cached);
        return cached || fetched;
      })
    );
  }
});
`;
      writeFileSync(join(distDir, 'sw.js'), swCode, 'utf-8');
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || './',
  plugins: [react(), tailwindcss(), suryaOfflineSwPlugin()],
  resolve: {
    preserveSymlinks: false,
  },
  server: {
    port: 5173,
    open: false,
  },
});
