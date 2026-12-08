// Focus 2: the offline copy. Bump VERSION whenever any app file changes (node next/release-focus2.js does it): the phone downloads
// the whole new version, and the "New version" toast or Settings > Update the app switches to it.
// Only "focus-" caches are ours (this site also hosts Notes and Budget). PDFs, Word files and pictures are saved the first
// time they are opened, so they open offline after that. The Gemini voice lines have their own cache (focus-voice-v1, kept).
const VERSION = 'focus-v2.1.1';
const SHELL = ['./', './index.html', './css/app.css', './css/clock.css', './css/screens.css', './css/apple.css', './css/v21.css',
  './js/grammar.js', './js/content.js', './js/basics.js', './js/core.js', './js/engine.js', './js/ui21.js', './js/sound.js', './js/tools.js', './js/clock.js', './js/wiki.js',
  './js/orb.js', './js/islands.js', './js/synonyms.js', './js/grammar-extra.js', './js/today.js', './js/plan.js', './js/plan-page.js',
  './js/learn.js', './js/progress.js', './js/coach.js', './js/settings.js', './js/main.js', './js/glass.js', './js/pwa.js', './icons/steps/list.json', ...['read','colS','phr','gram','lis','write','speak','practice','essay','askme'].map(n => './icons/steps/' + n + '.png'),
  './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/badge-96.png', './icons/apple-touch-icon.png'];
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(self.location.hostname);
const fresh = (u) => new Request(u + (u.includes('?') ? '&' : '?') + 'v=' + VERSION, { cache: 'reload' });
const FILES = 'focus-files'; // PDFs, Word files, pictures (kept between versions)

self.addEventListener('install', (e) => {
  e.waitUntil(LOCAL ? Promise.resolve() : caches.open(VERSION).then((c) => c.addAll(SHELL.map(fresh))));
});
self.addEventListener('message', (e) => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  // old app versions go; Focus 1's reminder list goes too (Focus 2 has no phone reminders yet)
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => (x.startsWith('focus-v') && x !== VERSION) || x === 'focus-remind').map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (LOCAL || req.method !== 'GET') return;
  const url = new URL(req.url), scope = new URL(self.registration.scope).pathname;
  if (url.origin !== self.location.origin || !url.pathname.startsWith(scope)) return;
  const file = url.pathname.startsWith(scope + 'files/');
  e.respondWith(caches.open(file ? FILES : VERSION).then(async (c) => {
    const key = req.mode === 'navigate' ? './index.html' : req;
    const hit = await c.match(key, { ignoreSearch: true });
    if (hit) return hit;
    try { const r = await fetch(req); if (r && r.ok && req.mode !== 'navigate') c.put(req, r.clone()); return r; }
    catch (err) { return (await c.match('./index.html', { ignoreSearch: true })) || Response.error(); }
  }));
});
// Focus 1 could send coach reminders. Focus 2 turns that off when it starts (pwa.js); a push that still arrives shows nothing
// new: Android needs one notification per push, so it shows a quiet one only if none is open.
self.addEventListener('push', (e) => {
  e.waitUntil((async () => {
    const open = await self.registration.getNotifications();
    if (!open.length) await self.registration.showNotification('Focus', { body: 'Open Focus for your plan.', tag: 'focus-summary', silent: true, icon: 'icons/icon-192.png', badge: 'icons/badge-96.png' });
  })());
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const w = wins.find((c) => c.url.startsWith(self.registration.scope));
    if (w) await w.focus(); else await self.clients.openWindow('./');
  })());
});
