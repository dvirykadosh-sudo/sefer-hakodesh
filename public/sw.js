/* ספר הקודש — Service Worker
 * - קבצי האתר הסטטיים והגופנים: מהמטמון קודם (cache-first)
 * - דפים: מהרשת קודם; בלי רשת — עותק שמור (דפים ששמרתם במפורש, ואחריהם דפים שביקרתם בהם), ואם אין — /offline
 * - נתוני API לקריאה (פירושים, מקבילות, מילון...): מהרשת, ובלי רשת מהעותק האחרון
 * - "שמירה לקריאה בלי רשת": הודעת save-page מהדף שומרת את הדף במטמון קבוע
 */
const SHELL = "sefer-shell-v1";
const RUNTIME = "sefer-runtime-v1";
const PAGES = "sefer-pages";
const COVERS = "sefer-covers-v3";
const PICS = "sefer-pics-v1";
const MAX_COVERS = 160;
const MAX_PICS = 140;
const DAY = 86400000;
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
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("sefer-") && ![SHELL, RUNTIME, PAGES, COVERS, PICS].includes(k)).map((k) => caches.delete(k))))
      // הבקשה לדף יוצאת מיד, במקביל להתעוררות של הקובץ הזה
      .then(() => self.registration.navigationPreload && self.registration.navigationPreload.enable().catch(() => undefined))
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

/** תמונות: מוצגות מיד מהמטמון (גם בלי רשת). בדיקה מול השרת רק פעם בשבוע, כי החלפת כריכה מעלה את מספר COVERS */
async function picture(req, name, max) {
  const c = await caches.open(name);
  const hit = await c.match(req);
  if (hit && Date.now() - (Date.parse(hit.headers.get("date")) || 0) < 7 * DAY) return hit;
  // no-cache: בדיקה מול השרת, כדי שכריכה שהוחלפה באותו שם תתעדכן מיד ולא אחרי שבוע
  const fresh = fetch(req.url, { cache: "no-cache" }).then((res) => {
    if (res.ok) c.put(req, res.clone()).then(() => trim(name, max));
    return res;
  });
  if (hit) {
    fresh.catch(() => undefined);
    return hit;
  }
  return fresh;
}

/** מפתח קבוע לדף: בלי פרמטרים חולפים (room, view) כדי שהעותק השמור יימצא */
function pageKey(url) {
  const u = new URL(url);
  return u.origin + u.pathname;
}

/* דפים שמורים נשמרים דחוסים (gzip): דף לימוד קטן פי 5 עד 8. הכותרת x-sefer-gz מסמנת איך לקרוא */
const CAN_GZ = typeof CompressionStream !== "undefined" && typeof DecompressionStream !== "undefined";
async function packPage(res) {
  if (!CAN_GZ || !res.body) return res;
  const headers = new Headers({ "Content-Type": res.headers.get("content-type") || "text/html; charset=utf-8", "x-sefer-gz": "1" });
  const body = await new Response(res.body.pipeThrough(new CompressionStream("gzip"))).blob();
  return new Response(body, { status: res.status, headers });
}
function openPage(res) {
  if (!res || res.headers.get("x-sefer-gz") !== "1") return res;
  return new Response(res.body.pipeThrough(new DecompressionStream("gzip")), { status: res.status, headers: { "Content-Type": res.headers.get("content-type") } });
}

async function savePage(href) {
  const key = pageKey(href);
  // רק דפים של האתר עצמו, ולעולם לא דפי ניהול
  const u = new URL(key);
  if (u.origin !== self.location.origin || /^\/(admin|api)(\/|$)/.test(u.pathname)) throw new Error("not a page");
  const res = await fetch(key, { credentials: "same-origin" });
  if (!res.ok) throw new Error(String(res.status));
  // גם הסקריפטים והעיצוב של הדף, כדי שדף שנשמר בלי שנפתח יעבוד במלואו
  const assets = new Set([...(await res.clone().text()).matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)].map((m) => m[1]));
  await (await caches.open(PAGES)).put(key, await packPage(res));
  const shell = await caches.open(SHELL);
  await Promise.all([...assets].map(async (a) => (await shell.match(a)) || shell.add(a).catch(() => undefined)));
}

/* הדף היומי מראש, ברקע (בדפדפנים שתומכים, באפליקציה מותקנת) */
self.addEventListener("periodicsync", (event) => {
  if (event.tag !== "sefer-daf") return;
  event.waitUntil(
    fetch("/api/daily")
      .then((r) => r.json())
      .then((d) => d.dafYomi && d.dafYomi.studyRef && savePage(new URL("/study/" + encodeURIComponent(d.dafYomi.studyRef), self.location.origin).href))
      .catch(() => undefined),
  );
});

/** עותק מהיום של דף שכבר ביקרו בו, להצגה כשהשרת מתעורר לאט */
async function todays(req) {
  const hit = (await (await caches.open(RUNTIME)).match(pageKey(req.url)));
  if (!hit || new URL(req.url).search) return null;
  const at = Date.parse(hit.headers.get("date"));
  return at && new Date(at).toDateString() === new Date().toDateString() ? hit : null;
}

async function navigate(event) {
  const req = event.request;
  try {
    const net = Promise.resolve(event.preloadResponse).then((r) => r || fetch(req)).then((res) => {
      if (res.ok && res.headers.get("content-type")?.includes("text/html")) {
        const copy = res.clone();
        caches.open(RUNTIME).then((c) => c.put(pageKey(req.url), copy).then(() => trim(RUNTIME, MAX_RUNTIME)));
      }
      return res;
    });
    // השרת לא ענה בתוך שתי שניות וחצי: מציגים את העותק מהיום, והעותק החדש נשמר ברקע. רענון מפורש תמיד ממתין לשרת
    const slow = req.cache === "reload" || req.cache === "no-cache" ? null : await todays(req);
    if (!slow) return await net;
    event.waitUntil(net.catch(() => undefined));
    return await Promise.race([net, new Promise((r) => setTimeout(() => r(slow), 2500))]);
  } catch (err) {
    const key = pageKey(req.url);
    const saved = (await (await caches.open(PAGES)).match(key)) || (await (await caches.open(RUNTIME)).match(key));
    if (saved) return openPage(saved);
    // דף לימוד של קטע ("Genesis.1.5") — אולי שמור הפרק כולו
    const m = key.match(/^(.*\/study\/[^/]+?)(?:\.|%2E)\d+$/i);
    if (m) {
      const chapter = (await caches.match(m[1], { cacheName: PAGES })) || (await caches.match(m[1], { cacheName: RUNTIME }));
      if (chapter) return openPage(chapter);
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

const READ_API = /^\/api\/(commentary|connections|preview|author|word|quote|daily|text|sifrei|search|ask|versions|comment-versions|comment-links|page|lashon)\b/;

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/fonts/") || url.pathname === "/icon.svg") return event.respondWith(cacheFirst(req));
  if (url.pathname.startsWith("/covers/")) return event.respondWith(picture(req, COVERS, MAX_COVERS));
  if (/^\/(scenes|items|micro)\//.test(url.pathname)) return event.respondWith(picture(req, PICS, MAX_PICS));
  if (url.pathname.startsWith("/admin") || url.pathname.startsWith("/api/admin") || url.pathname.startsWith("/api/chavruta")) return;
  if (req.mode === "navigate") return event.respondWith(navigate(event));
  if (READ_API.test(url.pathname)) return event.respondWith(networkThenCache(req));
});

self.addEventListener("message", (event) => {
  const data = event.data || {};
  const port = event.ports && event.ports[0];
  const reply = (msg) => port && port.postMessage(msg);
  if (data.type === "save-page" && typeof data.url === "string") {
    event.waitUntil(
      savePage(new URL(data.url, self.location.origin).href)
        .then(() => reply({ ok: true }))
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
