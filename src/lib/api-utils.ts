import { NextResponse } from "next/server";
import { SefariaError } from "./sefaria";

/** תשובת שגיאה אחידה וידידותית לכל נתיבי ה-API */
export function apiError(e: unknown): NextResponse {
  const status = e instanceof SefariaError && e.status ? e.status : 502;
  return NextResponse.json({ error: e instanceof Error ? e.message : "שגיאה לא צפויה" }, { status });
}

export function badRequest(msg = "בקשה לא תקינה"): NextResponse {
  return NextResponse.json({ error: msg }, { status: 400 });
}

/** מטמון דפדפן/CDN לתוכן Sefaria (כמעט לא משתנה) */
export const LONG_CACHE = { "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" };

/** הגבלת קצב פשוטה בזיכרון (לכל מופע שרת) — מספיקה לטפסים ציבוריים קטנים */
const hits = new Map<string, number[]>();
export function rateLimited(req: Request, bucket: string, max: number, windowMs: number): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}

export function tooMany(retryAfterSec = 60): NextResponse {
  const wait = retryAfterSec >= 120 ? `${Math.ceil(retryAfterSec / 60)} דקות` : retryAfterSec > 60 ? "כדקה וחצי" : retryAfterSec >= 50 ? "כדקה" : `${retryAfterSec} שניות`;
  return NextResponse.json({ error: `יותר מדי בקשות. נסו שוב בעוד ${wait}.`, retryAfter: retryAfterSec }, { status: 429, headers: { "Retry-After": String(retryAfterSec) } });
}

export async function readJson<T>(req: Request, maxBytes = 30_000): Promise<T | null> {
  const raw = await req.text();
  if (raw.length > maxBytes) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}
