/* Service worker de MatEstudi.
   - El shell (index.html) va siempre a la red primero: así las versiones nuevas entran al momento y
     la comprobación de versión de avisos.js nunca se queda con una copia vieja. Sin red se sirve la
     última copia guardada para que la app abra sin conexión.
   - Los recursos propios (CSS, JS, iconos, fondos…) se sirven desde caché y se revalidan en segundo
     plano. CSS y JS llevan ?v= en index.html, así que cada versión es una URL distinta; al guardar
     una nueva se borran las versiones anteriores del mismo archivo para no engordar la caché.
   - El install lee index.html y precachea los recursos que referencia, además de los fondos que
     enlaza style.css. Así la app funciona offline desde la primera visita.
   - Al activarse una versión nueva de sw.js se borran las cachés antiguas, salvo que la nueva haya
     quedado vacía (precache falló), en cuyo caso se conservan como respaldo offline. */
const CACHE_NAME = 'matestudi-v2.4';
const SHELL_URL = new URL('./index.html', self.location).href;
const SHELL_PATH = new URL(SHELL_URL).pathname;
const SCOPE_PATH = new URL('./', self.location).pathname;
const SKIP_PATHS = new Set([
  new URL('./sw.js', self.location).pathname,
  new URL('./admin.html', self.location).pathname
]);
const CORE_URLS = ['./manifest.json', './icon-192.png', './icon-512.png', './favicon.ico']
  .map((path) => new URL(path, self.location).href);
const ASSET_ATTR = /<(?:script|link)\b[^>]*?\b(?:src|href)\s*=\s*["']([^"']+)["']/gi;
const CSS_URL = /url\(\s*(['"]?)([^'")]+)\1\s*\)/gi;

function isOwnUrl(url) {
  return url.origin === self.location.origin && !SKIP_PATHS.has(url.pathname);
}

async function fetchAndCache(cache, url, localOnly) {
  try {
    const target = new URL(url);
    if (localOnly && !isOwnUrl(target)) return null;
    const response = await fetch(url, { cache: 'reload' });
    if (!response.ok || response.type === 'opaque') return null;
    await cache.put(url, response.clone());
    return response;
  } catch (error) {
    return null;
  }
}

/* Guarda un recurso versionado (?v=) y elimina las versiones anteriores del mismo archivo. */
async function cacheAsset(cache, request, response) {
  const url = new URL(request.url);
  await cache.put(request, response);
  if (!url.searchParams.has('v')) return;
  const keys = await cache.keys();
  const stale = keys.filter((key) => {
    const old = new URL(key.url);
    if (old.origin !== url.origin || old.pathname !== url.pathname || old.search === url.search) return false;
    return new URLSearchParams(old.search).has('v');
  });
  await Promise.all(stale.map((key) => cache.delete(key)));
}

async function precache(cache) {
  const shell = await fetch(SHELL_URL, { cache: 'reload' });
  if (!shell.ok) throw new Error('No se pudo descargar index.html (' + shell.status + ')');
  const html = await shell.clone().text();
  await cache.put(SHELL_URL, shell);

  const urls = new Set(CORE_URLS);
  for (const match of html.matchAll(ASSET_ATTR)) {
    try {
      const url = new URL(match[1], SHELL_URL);
      if (isOwnUrl(url)) urls.add(url.href);
    } catch (error) {}
  }

  await Promise.allSettled([...urls].map(async (url) => {
    const response = await fetchAndCache(cache, url, true);
    if (!response || !new URL(url).pathname.endsWith('/style.css')) return;
    const css = await response.text();
    await Promise.allSettled([...css.matchAll(CSS_URL)].map(async (match) => {
      const ref = match[2].trim();
      if (!ref || ref.startsWith('data:') || ref.startsWith('#')) return;
      try {
        const assetUrl = new URL(ref, url);
        if (!isOwnUrl(assetUrl) || await cache.match(assetUrl.href)) return;
        await fetchAndCache(cache, assetUrl.href, true);
      } catch (error) {}
    }));
  }));
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE_NAME);
      await precache(cache);
    } catch (error) {
      console.warn('SW: no se pudo precachear la app:', error);
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE_NAME);
      const hasShell = await cache.match(SHELL_URL);
      if (!hasShell) {
        // La caché nueva quedó vacía (precache falló): NO borrar las antiguas, siguen sirviendo offline.
        console.warn('SW: caché nueva sin index.html; se conservan las cachés antiguas.');
        return;
      }
      const names = await caches.keys();
      await Promise.all(names.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name)));
    } catch (error) {
      console.warn('SW: error al activar:', error);
    }
    await self.clients.claim();
  })());
});

async function shellFallback() {
  try {
    const cache = await caches.open(CACHE_NAME);
    let cached = await cache.match(SHELL_URL);
    if (cached) return cached;
    // Respaldo: cualquier caché antigua que aún tenga el shell (la nueva quedó vacía).
    const names = await caches.keys();
    for (const name of names) {
      if (name === CACHE_NAME) continue;
      try {
        const other = await caches.open(name);
        cached = await other.match(SHELL_URL);
        if (cached) return cached;
      } catch (error) {}
    }
  } catch (error) {}
  return new Response(
    '<!doctype html><meta charset="utf-8"><title>Sin conexión</title><p>MatEstudi necesita conexión la primera vez que se abre.</p>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}

/* Red primero para index.html y navegaciones. Nunca devuelve caché si la red responde, para que
   «Actualizar» y la comprobación de versión de avisos.js vean siempre lo último publicado. */
async function handleShell(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(SHELL_URL, response.clone());
    }
    return response;
  } catch (error) {
    return shellFallback();
  }
}

/* Caché primero con revalidación en segundo plano para recursos estáticos propios. */
async function handleAsset(event) {
  let cache = null;
  let cached = null;
  try {
    cache = await caches.open(CACHE_NAME);
    cached = await cache.match(event.request);
  } catch (error) {}
  const network = fetch(event.request).then(async (response) => {
    if (cache && response.ok && response.status === 200 && response.type === 'basic') {
      try {
        await cacheAsset(cache, event.request, response.clone());
      } catch (error) {}
    }
    return response;
  });

  if (cached) {
    event.waitUntil(network.catch(() => {}));
    return cached;
  }

  try {
    return await network;
  } catch (error) {
    return new Response('Sin conexión', {
      status: 503,
      statusText: 'Offline',
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || SKIP_PATHS.has(url.pathname)) return;

  if (request.mode === 'navigate' || url.pathname === SCOPE_PATH || url.pathname === SHELL_PATH) {
    event.respondWith(handleShell(request));
    return;
  }
  event.respondWith(handleAsset(event));
});

self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') self.skipWaiting();
});
