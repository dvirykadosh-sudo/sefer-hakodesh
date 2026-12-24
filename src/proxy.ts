import { NextResponse, type NextRequest } from "next/server";
import { clientIp } from "@/lib/client-ip";
import { countHit, isCrossSiteWrite, MAX_URL } from "@/lib/request-guard";

/**
 * שכבה דקה לפני כל בקשה:
 *  - MAINTENANCE_MODE=1 — דף "בתחזוקה" (503) לכל הדפים, חוץ מ-/api/health וקבצים סטטיים.
 *  - ACCESS_LOG=1       — שורת יומן לכל בקשה (שיטה, נתיב, זמן) ללוג השרת. בלי IP ובלי עוגיות.
 *  - בקשה שמשנה נתונים מתקבלת רק מהאתר עצמו, וכתובת ארוכה במיוחד נדחית.
 *  - הגבלת קצב גלובלית לכל /api: עד API_RATE_LIMIT בקשות לדקה לכל כתובת (ברירת מחדל 240), מעל לנקודות הקצה
 *    שיש להן מגבלה משלהן. IP נשמר בזיכרון בלבד, לדקה, לצורך הספירה.
 */
const apiHits = new Map<string, number[]>();
export function overGlobalLimit(ip: string, now: number, max: number): boolean {
  return countHit(apiHits, ip, now, 60_000, 10_000) > max;
}
const MAINTENANCE_HTML = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>בתחזוקה — ספר הקודש</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0f1a34;color:#f3eddf;font-family:"Frank Ruhl Libre",serif;text-align:center;padding:2rem}h1{color:#a9cbf7;font-size:2.2rem;margin:.3rem 0}p{opacity:.85;line-height:1.7}</style></head>
<body><main><h1>האתר בתחזוקה קצרה</h1><p>״אין בית המדרש בלא חידוש״ — אנחנו משדרגים ונחזור בעוד כמה דקות.<br>נסו לרענן בעוד רגע.</p></main></body></html>`;

export function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  if (process.env.ACCESS_LOG === "1") {
    console.log(`[access] ${new Date().toISOString()} ${req.method} ${path}${req.nextUrl.search ? "?…" : ""}`);
  }
  if (process.env.MAINTENANCE_MODE === "1" && path !== "/api/health") {
    if (path.startsWith("/api/")) {
      return NextResponse.json({ error: "האתר בתחזוקה קצרה, נסו שוב בעוד כמה דקות" }, { status: 503, headers: { "Retry-After": "300" } });
    }
    return new NextResponse(MAINTENANCE_HTML, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Retry-After": "300", "Cache-Control": "no-store" } });
  }
  if (path.length + req.nextUrl.search.length > MAX_URL) return NextResponse.json({ error: "הכתובת ארוכה מדי" }, { status: 414 });
  if (path.startsWith("/api/") && isCrossSiteWrite(req.method, req.headers)) {
    return NextResponse.json({ error: "הבקשה נשלחה מאתר אחר ולכן לא התקבלה" }, { status: 403 });
  }
  if (path.startsWith("/api/") && path !== "/api/health") {
    const ip = clientIp(req.headers);
    const max = Number(process.env.API_RATE_LIMIT) || 240;
    if (overGlobalLimit(ip, Date.now(), max)) {
      return NextResponse.json({ error: "יותר מדי בקשות. נסו שוב בעוד דקה." }, { status: 429, headers: { "Retry-After": "60" } });
    }
  }
  return NextResponse.next();
}

export const config = {
  // לא על קבצים סטטיים, אייקונים ו-Service Worker
  matcher: ["/((?!_next/static|_next/image|favicon|icon|apple-touch-icon|sw\\.js|manifest\\.webmanifest|robots\\.txt|sitemap\\.xml).*)"],
};
