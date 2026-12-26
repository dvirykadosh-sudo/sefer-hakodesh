"use client";

// שמירת דפים לקריאה בלי רשת (דרך ה-Service Worker) ורשימת הדפים השמורים.

import { createLocalStore } from "./local-store";
import { normChar, normalizeQuery } from "./browser-tools";
import { stripHtml } from "./text-utils";

export const PAGES_CACHE = "sefer-pages";
export const RUNTIME_CACHE = "sefer-runtime-v1";

export const offlineSupported = () => typeof window !== "undefined" && "serviceWorker" in navigator && "caches" in window;

/** פותח מטמון בבטחה — מחזיר null אם ה-CacheStorage קיים אך לא זמין (גלישה פרטית, אחסון חסום) */
async function openCache(name: string): Promise<Cache | null> {
  try {
    return await caches.open(name);
  } catch {
    return null;
  }
}

/** דף שמור נשמר דחוס; כאן הוא נפתח לקריאה */
async function pageHtml(res: Response): Promise<string> {
  if (res.headers.get("x-sefer-gz") !== "1" || !res.body) return res.clone().text().catch(() => "");
  return new Response(res.clone().body!.pipeThrough(new DecompressionStream("gzip"))).text().catch(() => "");
}

/** רישום הורדה יומית ברקע של הדף היומי. עובד רק בדפדפנים שתומכים, כשהאתר מותקן כאפליקציה */
export async function syncDafInBackground(on: boolean): Promise<void> {
  const reg = (await navigator.serviceWorker.ready) as ServiceWorkerRegistration & { periodicSync?: { register: (t: string, o: { minInterval: number }) => Promise<void>; unregister: (t: string) => Promise<void> } };
  if (!reg.periodicSync) return;
  await (on ? reg.periodicSync.register("sefer-daf", { minInterval: 12 * 3_600_000 }) : reg.periodicSync.unregister("sefer-daf")).catch(() => undefined);
}

export async function savePageOffline(path: string): Promise<void> {
  const reg = await navigator.serviceWorker.ready;
  const sw = reg.active;
  if (!sw) throw new Error("רכיב העבודה בלי רשת עוד לא פעיל — רעננו ונסו שוב");
  await new Promise<void>((resolve, reject) => {
    const ch = new MessageChannel();
    const timer = setTimeout(() => reject(new Error("השמירה לקחה יותר מדי זמן")), 60_000);
    ch.port1.onmessage = (e) => {
      clearTimeout(timer);
      if (e.data?.ok) resolve();
      else reject(new Error(e.data?.error ?? "השמירה נכשלה"));
    };
    sw.postMessage({ type: "save-page", url: path }, [ch.port2]);
  });
}

export async function isPageSaved(path: string): Promise<boolean> {
  if (!offlineSupported()) return false;
  const c = await openCache(PAGES_CACHE);
  if (!c) return false;
  return !!(await c.match(new URL(path, location.origin).href));
}

/** גודל הדף השמור (בבתים), או null */
export async function savedPageSize(path: string): Promise<number | null> {
  if (!offlineSupported()) return null;
  const c = await openCache(PAGES_CACHE);
  if (!c) return null;
  const r = await c.match(new URL(path, location.origin).href);
  return r ? (await r.clone().blob()).size : null;
}

export async function listCachedPages(cacheName: string): Promise<string[]> {
  if (!offlineSupported()) return [];
  const c = await openCache(cacheName);
  if (!c) return [];
  return (await c.keys()).map((r) => new URL(r.url).pathname).filter((p) => !p.startsWith("/api/") && !p.startsWith("/_next/"));
}

export async function removeSavedPage(path: string): Promise<void> {
  const c = await openCache(PAGES_CACHE);
  if (!c) return;
  await c.delete(new URL(path, location.origin).href);
}

// ---------------------------------------------------------------------------
// 12ו: הורדת ספר שלם, בדיקת שלמות, ניקוי אוטומטי, עדכון אוטומטי, חיפוש בתוכן השמור, הדף היומי מראש
// ---------------------------------------------------------------------------


export interface OfflineMeta {
  savedAt: number;
  /** שם לתצוגה, לדפים שאינם דפי לימוד */
  title?: string;
  openedAt?: number;
}
/** מתי נשמר כל דף ומתי נפתח לאחרונה — לניקוי ולעדכון אוטומטיים */
export const offlineMetaStore = createLocalStore<Record<string, OfflineMeta>>("sefer:offline-meta", {});

export interface OfflinePrefs {
  /** לשמור את הדף היומי מראש כשיש רשת */
  autoDaf: boolean;
  /** מחיקת שמורים שלא נפתחו X ימים (0 = לעולם לא) */
  cleanDays: 0 | 30 | 90 | 180;
  /** לרענן שמורים בני יותר משבוע כשיש רשת */
  autoRefresh: boolean;
}
export const offlinePrefsStore = createLocalStore<OfflinePrefs>("sefer:offline-prefs", { autoDaf: false, cleanDays: 0, autoRefresh: true });

export function markSaved(path: string): void {
  offlineMetaStore.set((m) => ({ ...m, [path]: { ...m[path], savedAt: Date.now() } }));
}
export function markOpened(path: string): void {
  offlineMetaStore.set((m) => (m[path] ? { ...m, [path]: { ...m[path], openedAt: Date.now() } } : m));
}
function forget(path: string): void {
  offlineMetaStore.set((m) => {
    const n = { ...m };
    delete n[path];
    return n;
  });
}

/** שמירה + רישום */
export async function savePageTracked(path: string): Promise<void> {
  await savePageOffline(path);
  markSaved(path);
}
export async function removePageTracked(path: string): Promise<void> {
  await removeSavedPage(path);
  forget(path);
}

/** הורדת הרבה דפים ברצף (ספר שלם / מסכת שלמה). דפים שכבר שמורים — מדלגים. ניתן לעצור */
export async function saveManyOffline(
  paths: string[],
  onProgress: (done: number, total: number, failed: number) => void,
  signal?: AbortSignal,
): Promise<{ saved: number; skipped: number; failed: string[] }> {
  let saved = 0;
  let skipped = 0;
  const failed: string[] = [];
  for (let i = 0; i < paths.length; i++) {
    if (signal?.aborted) break;
    const p = paths[i];
    if (await isPageSaved(p)) skipped++;
    else {
      // ניסיון שני לפני שמוותרים — Sefaria לפעמים עמוסה
      try {
        await savePageTracked(p);
        saved++;
      } catch {
        try {
          await new Promise((r) => setTimeout(r, 1200));
          await savePageTracked(p);
          saved++;
        } catch {
          failed.push(p);
        }
      }
    }
    onProgress(i + 1, paths.length, failed.length);
  }
  return { saved, skipped, failed };
}

/** בדיקת שלמות: כל דף שמור נפתח, הוא HTML שלם ולא דף שגיאה */
export function pageLooksIntact(status: number, type: string, html: string): boolean {
  return status === 200 && /text\/html/.test(type) && html.length > 2000 && /<\/html>/i.test(html) && !/מקור לא נמצא|השרת לא זמין/.test(html.slice(0, 4000));
}
export async function checkSavedIntegrity(): Promise<{ ok: string[]; broken: string[] }> {
  const c = await openCache(PAGES_CACHE);
  if (!c) return { ok: [], broken: [] };
  const ok: string[] = [];
  const broken: string[] = [];
  for (const req of await c.keys()) {
    const path = new URL(req.url).pathname;
    const res = await c.match(req);
    const html = res ? await pageHtml(res) : "";
    if (res && pageLooksIntact(res.status, res.headers.get("content-type") ?? "", html)) ok.push(path);
    else broken.push(path);
  }
  return { ok, broken };
}

/** אילו דפים למחוק: לא נפתחו (או נשמרו) לפני יותר מ-days ימים */
export function stalePaths(meta: Record<string, OfflineMeta>, saved: string[], days: number, now = Date.now()): string[] {
  if (!days) return [];
  const limit = now - days * 86_400_000;
  return saved.filter((p) => {
    const m = meta[p];
    return m ? (m.openedAt ?? m.savedAt) < limit : false;
  });
}
/** אילו דפים לרענן: נשמרו לפני יותר משבוע */
export function refreshPaths(meta: Record<string, OfflineMeta>, saved: string[], now = Date.now()): string[] {
  return saved.filter((p) => (meta[p]?.savedAt ?? now) < now - 7 * 86_400_000);
}

/** תחזוקה ברקע (נקראת אחרי רישום ה-SW): ניקוי, רענון, והדף היומי מראש */
export async function offlineMaintenance(): Promise<void> {
  if (!offlineSupported()) return;
  const prefs = offlinePrefsStore.get();
  const meta = offlineMetaStore.get();
  const saved = await listCachedPages(PAGES_CACHE);
  for (const p of stalePaths(meta, saved, prefs.cleanDays)) await removePageTracked(p);
  if (!navigator.onLine) return;
  await syncDafInBackground(prefs.autoDaf);
  await import("./packs-client").then((m) => m.updatePacks()).catch(() => undefined);
  if (prefs.autoRefresh) for (const p of refreshPaths(meta, saved).slice(0, 5)) await savePageTracked(p).catch(() => undefined);
  if (prefs.autoDaf) {
    try {
      const r = await fetch("/api/daily");
      const j = (await r.json()) as { dafYomi?: { studyRef?: string } };
      const ref = j.dafYomi?.studyRef;
      if (ref) {
        const path = `/study/${encodeURIComponent(ref)}`;
        if (!(await isPageSaved(path))) await savePageTracked(path);
      }
    } catch {
      /* ננסה שוב בביקור הבא */
    }
  }
}

/** חיפוש בתוך התוכן השמור (גם בלי רשת): סבלני לניקוד, עם קטע הקשר */
export async function searchSaved(q: string, limit = 30): Promise<{ path: string; snippet: string; count: number }[]> {
  const nq = normalizeQuery(q);
  if (nq.length < 2) return [];
  const out: { path: string; snippet: string; count: number }[] = [];
  for (const cacheName of [PAGES_CACHE, RUNTIME_CACHE]) {
    const c = await openCache(cacheName);
    if (!c) continue;
    for (const req of await c.keys()) {
      const path = new URL(req.url).pathname;
      if (!/^\/(study|siddur|machzor|sifrei)\//.test(path) || out.some((o) => o.path === path)) continue;
      const res = await c.match(req);
      if (!res) continue;
      const html = await pageHtml(res);
      const main = html.match(/<main[\s\S]*<\/main>/i)?.[0] ?? html;
      const plain = stripHtml(main.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " "));
      const r = snippetFor(plain, nq);
      if (r) out.push({ path, ...r });
      if (out.length >= limit) return out;
    }
  }
  return out.sort((a, b) => b.count - a.count);
}

/** מוצא את ההופעה הראשונה (אחרי נרמול) ומחזיר קטע הקשר מהטקסט המקורי */
export function snippetFor(plain: string, nq: string): { snippet: string; count: number } | null {
  let norm = "";
  const map: number[] = [];
  for (let i = 0; i < plain.length; i++) {
    const n = /\s/.test(plain[i]) ? " " : normChar(plain[i]);
    for (const ch of n) {
      if (ch === " " && norm.endsWith(" ")) continue;
      norm += ch;
      map.push(i);
    }
  }
  const at = norm.indexOf(nq);
  if (at < 0) return null;
  let count = 0;
  for (let k = at; k >= 0; k = norm.indexOf(nq, k + nq.length)) count++;
  const s = map[at];
  const e = map[Math.min(map.length - 1, at + nq.length - 1)] + 1;
  const from = Math.max(0, s - 60);
  const to = Math.min(plain.length, e + 60);
  return { snippet: `${from > 0 ? "…" : ""}${plain.slice(from, to).trim()}${to < plain.length ? "…" : ""}`, count };
}
