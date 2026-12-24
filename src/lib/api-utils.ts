import { NextResponse } from "next/server";
import { clientIp } from "./client-ip";
import { countHit } from "./request-guard";
import { SefariaError } from "./sefaria";

/** תשובת שגיאה אחידה וידידותית לכל נתיבי ה-API */
export function apiError(e: unknown): NextResponse {
  const status = e instanceof SefariaError && e.status ? e.status : 502;
  // הודעות שכתבנו לקוראים הן בעברית. כל שגיאה אחרת (מסד, קבצים, ספריות) נרשמת ביומן השרת בלבד ולא נחשפת
  const msg = e instanceof Error && /[א-ת]/.test(e.message) ? e.message : null;
  if (!msg) console.error("[api]", e);
  return NextResponse.json({ error: msg ?? "משהו השתבש אצלנו. נסו שוב בעוד רגע." }, { status });
}

export function badRequest(msg = "בקשה לא תקינה"): NextResponse {
  return NextResponse.json({ error: msg }, { status: 400 });
}

/** מטמון דפדפן/CDN לתוכן Sefaria (כמעט לא משתנה) */
export const LONG_CACHE = { "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" };

/** הגבלת קצב פשוטה בזיכרון (לכל מופע שרת) — מספיקה לטפסים ציבוריים קטנים */
const hits = new Map<string, number[]>();
export function rateLimited(req: Request, bucket: string, max: number, windowMs: number): boolean {
  const ip = clientIp(req.headers);
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  return countHit(hits, key, now, windowMs, 5000) > max;
}

export function tooMany(retryAfterSec = 60): NextResponse {
  const wait = retryAfterSec >= 120 ? `${Math.ceil(retryAfterSec / 60)} דקות` : retryAfterSec > 60 ? "כדקה וחצי" : retryAfterSec >= 50 ? "כדקה" : `${retryAfterSec} שניות`;
  return NextResponse.json({ error: `יותר מדי בקשות. נסו שוב בעוד ${wait}.`, retryAfter: retryAfterSec }, { status: 429, headers: { "Retry-After": String(retryAfterSec) } });
}

export async function readJson<T>(req: Request, maxBytes = 30_000): Promise<T | null> {
  // קוראים בחלקים ועוצרים ברגע שעברנו את הגודל, כדי שגוף ענק לא ימלא את הזיכרון
  if (Number(req.headers.get("content-length")) > maxBytes) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = req.body?.getReader();
  if (!reader) return null;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8")) as T;
  } catch {
    return null;
  }
}
