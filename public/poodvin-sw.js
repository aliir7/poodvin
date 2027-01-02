/* Poodvin: network-only storefront with an offline fallback for GET navigations. */
const CACHE_PREFIX = "poodvin-offline-";
const FASHION = new URL(self.location.href || self.location.origin).searchParams.get("theme") === "fashion";
const CACHE = CACHE_PREFIX + (FASHION ? "fashion-v1.1.0" : "v1.0.1");
const offlinePath = locale => "/offline/" + (FASHION ? "fashion-" : "") + locale + ".html";
const DOCUMENTS = [offlinePath("fa"), offlinePath("en")];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(DOCUMENTS.map((path) => new Request(path, {cache:"reload",credentials:"omit"})));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin ||
    !(url.pathname === "/" || /^\/(fa|en)(\/|$)/.test(url.pathname))) return;
  if (request.mode === "navigate") {
    // Never replace real HTTP error/404 responses or cache fetched storefront pages.
    event.respondWith((async () => {
      try { return await fetch(request); }
      catch {
        const locale = url.pathname === "/en" || url.pathname.startsWith("/en/") ? "en" : "fa";
        const cache = await caches.open(CACHE);
        const fallback = await cache.match(offlinePath(locale));
        if (!fallback) return Response.error();
        // No private request data is included. Keep the attempted URL for Retry.
        return new Response(await fallback.text(), {
          status: 503,
          headers: {
            "Content-Type":"text/html; charset=utf-8",
            "Cache-Control":"no-store",
            "X-Robots-Tag":"noindex, nofollow",
            "Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
          },
        });
      }
    })());
    return;
  }
  // Next App Router's actual navigation fetches need a client-side fallback,
  // not an HTML response masquerading as RSC. Ignore speculative prefetches.
  const isRsc = request.headers.get("RSC") === "1";
  const prefetch = request.headers.has("Next-Router-Prefetch") ||
    request.headers.has("Next-Router-Segment-Prefetch") ||
    request.headers.get("Purpose") === "prefetch" ||
    request.headers.get("Sec-Purpose")?.includes("prefetch");
  if (isRsc && !prefetch && event.clientId) {
    event.respondWith((async () => {
      try { return await fetch(request); }
      catch (error) {
        const client = await self.clients.get(event.clientId);
        url.searchParams.delete("_rsc");
        client?.postMessage({type:"POODVIN_NAVIGATION_UNAVAILABLE",url:url.pathname+url.search});
        throw error;
      }
    })());
  }
});
