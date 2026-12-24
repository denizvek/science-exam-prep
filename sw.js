// Installable web app: the page itself is fetched from the network first (a new version always wins),
// and the last copy is kept so the app still opens without internet. Everything else goes straight to the network,
// except the encrypted files of the locked course (g2b/*.bin?v=<version>): a file of one version never changes, so the kept copy is used first.
const C = "app-v1", G = "g2b-v1";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(["./", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"])).catch(() => {})); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== G).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const bin = async (r, path) => {
  const c = await caches.open(G), m = await c.match(r); if (m) return m;
  const res = await fetch(r);
  if (res.ok) { const cp = res.clone(); (async () => { for (const k of await c.keys()) if (new URL(k.url).pathname === path) await c.delete(k); await c.put(r, cp); })().catch(() => {}); }   // the older version of the same file goes
  return res;
};
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin === self.location.origin && /\/g2b\/[\w-]+\.bin$/.test(u.pathname)) { e.respondWith(bin(r, u.pathname)); return; }
  if (r.mode !== "navigate") return;
  e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(C).then(c => c.put("./", cp)); return res; })
    .catch(() => caches.match("./").then(m => m || caches.match(r))));
});
