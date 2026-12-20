/* Folio: cache only a generic, public offline page. Never cache workspace/API/auth data. */
const OFFLINE_CACHE = 'folio-offline-v1'
const OFFLINE_URL = '/offline.html'
self.addEventListener('install', event => {
 event.waitUntil(caches.open(OFFLINE_CACHE).then(cache => cache.add(new Request(OFFLINE_URL, {cache:'reload'}))))
 // Do not skipWaiting: an open form must never be replaced by a new worker.
})
self.addEventListener('activate', event => {
 event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('folio-offline-') && key !== OFFLINE_CACHE).map(key => caches.delete(key)))))
 // Do not claim existing clients or force reloads.
})
self.addEventListener('fetch', event => {
 const url = new URL(event.request.url)
 if(event.request.method !== 'GET' || event.request.mode !== 'navigate' || url.origin !== self.location.origin) return
 event.respondWith(fetch(event.request, {cache:'no-store'}).catch(async () => {
  const offline = await caches.match(OFFLINE_URL, {cacheName:OFFLINE_CACHE})
  return offline || new Response('You are offline. Reconnect and reload Folio.', {status:503,headers:{'Content-Type':'text/plain','Cache-Control':'no-store'}})
 }))
})
