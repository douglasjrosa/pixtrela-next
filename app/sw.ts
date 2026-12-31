/// <reference lib="webworker" />
import { defaultCache } from "@serwist/turbopack/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { CacheFirst, ExpirationPlugin, NetworkOnly, Serwist } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const FACE_API_MODEL_CACHE = "face-api-models";
const FACE_API_MODEL_MAX_ENTRIES = 12;
const FACE_API_MODEL_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

interface UrlPatternConstructor {
  new (init?: object): object;
}

interface StaticRoutingInstallEvent extends ExtendableEvent {
  addRoutes?: (rule: {
    condition: { urlPattern: object };
    source: "fetch-event";
  }) => Promise<void>;
}

function readUrlPatternConstructor(): UrlPatternConstructor | undefined {
  const scope = self as ServiceWorkerGlobalScope & {
    URLPattern?: UrlPatternConstructor;
  };
  return scope.URLPattern;
}

// Chrome can leave an installed PWA blank after the screen wakes.
// Routing every request through the fetch handler opts out of that preload.
function optOutOfServiceWorkerAutoPreload(event: ExtendableEvent): void {
  const installEvent = event as StaticRoutingInstallEvent;
  const UrlPattern = readUrlPatternConstructor();
  if (typeof installEvent.addRoutes !== "function") return;
  if (typeof UrlPattern !== "function") return;
  installEvent.waitUntil(
    installEvent.addRoutes({
      condition: { urlPattern: new UrlPattern({}) },
      source: "fetch-event",
    }),
  );
}

self.addEventListener("install", (event) => {
  optOutOfServiceWorkerAutoPreload(event);
});

self.addEventListener("activate", (event) => {
  const preload = self.registration.navigationPreload;
  if (!preload) return;
  event.waitUntil(preload.disable());
});

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: false,
  runtimeCaching: [
    {
      // Server Actions must always hit the network with an untouched body.
      matcher: ({ request }) => Boolean(request.headers.get("next-action")),
      method: "POST" as const,
      handler: new NetworkOnly(),
    },
    {
      matcher: ({ url }) => url.pathname.startsWith("/models/face-api/"),
      handler: new CacheFirst({
        cacheName: FACE_API_MODEL_CACHE,
        plugins: [
          new ExpirationPlugin({
            maxEntries: FACE_API_MODEL_MAX_ENTRIES,
            maxAgeSeconds: FACE_API_MODEL_MAX_AGE_SECONDS,
          }),
        ],
      }),
    },
    ...defaultCache,
  ],
});

serwist.addEventListeners();
