// Focus: offline copy + coach reminders. Bump VERSION whenever any app file changes: the phone downloads the whole new version,
// and Settings > Update (or the "New version" toast) switches to it. Only "focus-" caches are ours (this site also hosts Notes and Budget).
const VERSION = 'focus-v1';
const SHELL = ['./', './index.html', './style.css', './app.js', './more.js', './today2.js', './lessons.js', './samples.js', './glass.js', './pwa.js',
  './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/badge-96.png', './icons/apple-touch-icon.png'];
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(self.location.hostname);
const PUSH_URL = 'https://notes-reminders.kofklens682.workers.dev';
const fresh = (u) => new Request(u + (u.includes('?') ? '&' : '?') + 'v=' + VERSION, { cache: 'reload' });

self.addEventListener('install', (e) => {
  e.waitUntil(LOCAL ? Promise.resolve() : caches.open(VERSION).then((c) => c.addAll(SHELL.map(fresh))));
});
self.addEventListener('message', (e) => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('focus-v') && x !== VERSION).map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});
// The app opens from the phone's own copy (instant, works offline). New versions come through a new service worker.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (LOCAL || req.method !== 'GET') return;
  const url = new URL(req.url), scope = new URL(self.registration.scope).pathname;
  if (url.origin !== self.location.origin || !url.pathname.startsWith(scope)) return;
  e.respondWith(caches.open(VERSION).then(async (c) => {
    const key = req.mode === 'navigate' ? './index.html' : req;
    const hit = await c.match(key, { ignoreSearch: true });
    if (hit) return hit;
    try { const r = await fetch(req); if (r && r.ok && req.mode !== 'navigate') c.put(req, r.clone()); return r; }
    catch (err) { return (await c.match('./index.html', { ignoreSearch: true })) || Response.error(); }
  }));
});

// ---------- coach reminders ----------
// The app writes the next two weeks of coach messages into the cache "focus-remind". The reminder server only knows the TIMES
// (never the text); at each time it sends an empty push, and this file shows what is due.
async function readJson(name) { const c = await caches.open('focus-remind'); const r = await c.match(name); return r ? r.json() : null; }
async function writeJson(name, v) { const c = await caches.open('focus-remind'); await c.put(name, new Response(JSON.stringify(v), { headers: { 'content-type': 'application/json' } })); }
async function showDue() {
  const list = (await readJson('./remind.json')) || { items: [] }, shown = (await readJson('./shown.json')) || {}, now = Date.now();
  let n = 0;
  for (const r of list.items || []) {
    if (r.at > now + 5000 || r.at < now - 3 * 3600e3 || shown[r.key]) continue;
    await self.registration.showNotification(r.title, { body: r.body, tag: r.key, icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', data: { url: './?coach=' + r.kind } });
    shown[r.key] = now; n++;
  }
  for (const k of Object.keys(shown)) if (now - shown[k] > 3 * 864e5) delete shown[k];
  await writeJson('./shown.json', shown);
  return { n, device: list.device };
}
self.addEventListener('push', (e) => {
  e.waitUntil((async () => {
    const r = await showDue();
    if (r.device) { try { await fetch(PUSH_URL + '/ack', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ device: r.device, shown: r.n }) }); } catch (err) { /* offline */ } }
    if (!r.n) { // Android requires something to be shown for every push
      const open = await self.registration.getNotifications();
      if (!open.length) await self.registration.showNotification('Focus', { body: 'Open Focus for your plan.', tag: 'focus-summary', silent: true, icon: 'icons/icon-192.png', badge: 'icons/badge-96.png' });
    }
  })());
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const w = wins.find((c) => c.url.startsWith(self.registration.scope));
    if (w) { await w.focus(); w.postMessage({ type: 'coach' }); } else await self.clients.openWindow((e.notification.data && e.notification.data.url) || './');
  })());
});
