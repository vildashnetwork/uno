/// <reference lib="webworker" />

import { clientsClaim } from "workbox-core";
import { cleanupOutdatedCaches, precacheAndRoute } from "workbox-precaching";
import { registerRoute } from "workbox-routing";
import { CacheFirst, NetworkFirst } from "workbox-strategies";

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<string | { revision: string | null; url: string }>;
};

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();
self.skipWaiting();
clientsClaim();

function keepRecentEntries(cacheName: string, maximumEntries: number) {
  return {
    async cacheDidUpdate() {
      const cache = await caches.open(cacheName);
      const requests = await cache.keys();
      const excess = requests.length - maximumEntries;
      if (excess > 0) {
        await Promise.all(requests.slice(0, excess).map((request) => cache.delete(request)));
      }
    },
  };
}

registerRoute(
  ({ request }) => request.mode === "navigate",
  new NetworkFirst({
    cacheName: "circuit-class-pages",
    networkTimeoutSeconds: 3,
    plugins: [
      {
        handlerDidError: async () => (await caches.match("/offline.html")) ?? Response.error(),
      },
      keepRecentEntries("circuit-class-pages", 30),
    ],
  }),
);

registerRoute(
  ({ request }) => request.destination === "image",
  new CacheFirst({
    cacheName: "circuit-class-images",
    plugins: [
      {
        cacheWillUpdate: async ({ response }) =>
          response.status === 0 || response.status === 200 ? response : null,
      },
      keepRecentEntries("circuit-class-images", 60),
    ],
  }),
);
