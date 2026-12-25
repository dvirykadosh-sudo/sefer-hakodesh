/** עזרים טהורים להגנה על נקודות הקצה (נבדקים ב-selftest) */

/**
 * רושם פנייה ומחזיר כמה היו בחלון הזמן. כשהמפה מתמלאת נמחקות הכתובות הישנות ביותר,
 * ולא כולן, כדי שהצפה של כתובות חדשות לא תאפס את המגבלה לכולם.
 */
export function countHit(map: Map<string, number[]>, key: string, now: number, windowMs: number, maxKeys: number): number {
  const list = (map.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  map.delete(key);
  map.set(key, list);
  for (const old of map.keys()) {
    if (map.size <= maxKeys) break;
    map.delete(old);
  }
  return list.length;
}

/** בקשה שמשנה נתונים ונשלחה מדפדפן מתוך אתר אחר. תוכנות בלי כותרות דפדפן (curl, סקריפטים) אינן מושפעות */
export function isCrossSiteWrite(method: string, h: Headers): boolean {
  if (/^(GET|HEAD|OPTIONS)$/.test(method)) return false;
  const site = h.get("sec-fetch-site");
  if (site) return site !== "same-origin" && site !== "none";
  const origin = h.get("origin");
  if (!origin) return false;
  try {
    const host = new URL(origin).host;
    return ![h.get("host"), h.get("x-forwarded-host")].includes(host);
  } catch {
    return true;
  }
}

/** נקודות קצה שכל פנייה אליהן עלולה להפוך לבקשה ל-Sefaria */
export const asksSefaria = (path: string): boolean => /^\/api\/(author|comment-links|comment-versions|commentary|connections|context|daily|disputes\/validate|margins|page|preview|quote|resolve|scans|search|text|versions|word)(\/|$)/.test(path);

/**
 * אותו פרמטר פעמיים (?q=a&q=b) מגיע לדפים כמערך במקום כמילה, ומפיל אותם. מחזיר כתובת עם הערך הראשון בלבד,
 * או null כשאין כפילות. אין באתר דף שמשתמש בכמה ערכים לאותו פרמטר.
 */
export function singleParams(params: URLSearchParams): URLSearchParams | null {
  const out = new URLSearchParams();
  let changed = false;
  for (const [k, v] of params) {
    if (out.has(k)) changed = true;
    else out.append(k, v);
  }
  return changed ? out : null;
}

/** כתובת בקשה ארוכה מזה אינה נוצרת בשימוש רגיל באתר */
export const MAX_URL = 8000;
