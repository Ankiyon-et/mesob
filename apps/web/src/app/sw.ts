/// <reference lib="webworker" />

import { NetworkOnly, type PrecacheEntry, Serwist, StaleWhileRevalidate } from 'serwist';

declare const self: ServiceWorkerGlobalScope & {
  __SW_MANIFEST?: (PrecacheEntry | string)[];
};

const sensitiveApiPrefixes = ['/api/assist', '/api/transcribe', '/api/referrals', '/api/partner'];
const sensitivePagePrefixes = ['/partner'];

function matchesPathOrPrefix(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  cacheId: 'birr-notes',
  runtimeCaching: [
    {
      matcher: ({ sameOrigin, url }) =>
        sameOrigin &&
        (sensitiveApiPrefixes.some((prefix) => matchesPathOrPrefix(url.pathname, prefix)) ||
          sensitivePagePrefixes.some((prefix) => matchesPathOrPrefix(url.pathname, prefix))),
      handler: new NetworkOnly(),
    },
    {
      matcher: ({ sameOrigin, url }) => sameOrigin && url.pathname === '/api/resources',
      handler: new StaleWhileRevalidate({ cacheName: 'public-resources' }),
    },
  ],
  fallbacks: {
    entries: [
      {
        url: '/',
        matcher: ({ request }) => request.mode === 'navigate',
      },
    ],
  },
});

serwist.addEventListeners();
