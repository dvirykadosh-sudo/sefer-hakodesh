/* ספר הקודש — Service Worker
 * - קבצי האתר הסטטיים והגופנים: מהמטמון קודם (cache-first)
 * - דפים: מהרשת קודם; בלי רשת — עותק שמור (דפים ששמרתם במפורש, ואחריהם דפים שביקרתם בהם), ואם אין — /offline
 * - נתוני API לקריאה (פירושים, מקבילות, מילון...): מהרשת, ובלי רשת מהעותק האחרון
 * - "שמירה לקריאה בלי רשת": הודעת save-page מהדף שומרת את הדף במטמון קבוע
 */
const SHELL = "sefer-shell-v1";
const RUNTIME = "sefer-runtime-v1";
const PAGES = "sefer-pages";
const MAX_RUNTIME = 60;
const OFFLINE_URL = "/offline";

/** דף ה-offline וכל הקבצים שהוא צריך (סקריפטים ו-CSS), כדי שייפתח גם בלי רשת */
async function precacheOfflinePage() {
  const c = await caches.open(SHELL);
  const res = await fetch(OFFLINE_URL, { cache: "reload" });
  if (!res.ok) throw new Error("offline page " + res.status);
  const html = await res.clone().text();
  await c.put(OFFLINE_URL, res);
  const assets = new Set(["/icon.svg", "/manifest.webmanifest"]);
  for (const m of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)) assets.add(m[1]);
  await c.addAll([...assets]);
}

self.addEventListener("install", (event) => {
  event.waitUntil(precacheOfflinePage().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("sefer-") && ![SHELL, RUNTIME, PAGES].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function trim(cacheName, max) {
  const c = await caches.open(cacheName);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}

async function cacheFirst(req) {
  const hit = await caches.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === "opaque") (await caches.open(SHELL)).put(req, res.clone());
  return res;
}

/** מפתח קבוע לדף: בלי פרמטרים חולפים (room, view) כדי שהעותק השמור יימצא */
function pageKey(url) {
  const u = new URL(url);
  return u.origin + u.pathname;
}

async function navigate(req) {
  try {
    const res = await fetch(req);
    if (res.ok && res.headers.get("content-type")?.includes("text/html")) {
      const copy = res.clone();
      caches.open(RUNTIME).then((c) => c.put(pageKey(req.url), copy).then(() => trim(RUNTIME, MAX_RUNTIME)));
    }
    return res;
  } catch (err) {
    const key = pageKey(req.url);
    const saved = (await (await caches.open(PAGES)).match(key)) || (await (await caches.open(RUNTIME)).match(key));
    if (saved) return saved;
    // דף לימוד של קטע ("Genesis.1.5") — אולי שמור הפרק כולו
    const m = key.match(/^(.*\/study\/[^/]+?)(?:\.|%2E)\d+$/i);
    if (m) {
      const chapter = (await caches.match(m[1], { cacheName: PAGES })) || (await caches.match(m[1], { cacheName: RUNTIME }));
      if (chapter) return chapter;
    }
    return (await caches.match(OFFLINE_URL)) || Response.error();
  }
}

async function networkThenCache(req) {
  try {
    const res = await fetch(req);
    if (res.ok) {
      const copy = res.clone();
      caches.open(RUNTIME).then((c) => c.put(req, copy).then(() => trim(RUNTIME, MAX_RUNTIME * 3)));
    }
    return res;
  } catch (err) {
    const hit = await caches.match(req);
    if (hit) return hit;
    return new Response(JSON.stringify({ error: "אין חיבור לרשת — הנתונים האלה לא נשמרו לקריאה בלי רשת" }), {
      status: 503,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  }
}

const READ_API = /^\/api\/(commentary|connections|preview|author|word|quote|daily|text)\b/;

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") return event.respondWith(cacheFirst(req));
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_next/static/") || url.pathname === "/icon.svg") return event.respondWith(cacheFirst(req));
  if (url.pathname.startsWith("/admin") || url.pathname.startsWith("/api/admin") || url.pathname.startsWith("/api/chavruta")) return;
  if (req.mode === "navigate") return event.respondWith(navigate(req));
  if (READ_API.test(url.pathname)) return event.respondWith(networkThenCache(req));
});

self.addEventListener("message", (event) => {
  const data = event.data || {};
  const port = event.ports && event.ports[0];
  const reply = (msg) => port && port.postMessage(msg);
  if (data.type === "save-page" && typeof data.url === "string") {
    const key = pageKey(new URL(data.url, self.location.origin).href);
    event.waitUntil(
      fetch(key, { credentials: "same-origin" })
        .then(async (res) => {
          if (!res.ok) throw new Error(String(res.status));
          await (await caches.open(PAGES)).put(key, res);
          reply({ ok: true });
        })
        .catch((e) => reply({ ok: false, error: String(e && e.message ? e.message : e) })),
    );
  }
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) if ("focus" in c) return c.navigate(url).then((w) => (w || c).focus());
      return self.clients.openWindow(url);
    }),
  );
});
