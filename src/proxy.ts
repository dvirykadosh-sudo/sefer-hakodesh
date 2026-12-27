import { NextResponse, type NextRequest } from "next/server";
import { clientIp } from "@/lib/client-ip";
import { cspFor } from "@/lib/csp-hashes";
import { asksSefaria, countHit, isCrossSiteWrite, MAX_URL, singleParams } from "@/lib/request-guard";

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
const sourceHits = new Map<string, number[]>();
const pageHits = new Map<string, number[]>();
/** דפים: רק באתר החי (או כשמוגדר PAGE_RATE_LIMIT), כדי שלא יפריע לבדיקות במחשב. בית ספר שלם מאותה רשת נכנס במגבלה */
const PAGE_LIMIT = Number(process.env.PAGE_RATE_LIMIT) || (process.env.RENDER || process.env.VERCEL ? 900 : 0);
const BUSY_HTML = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>רגע אחד · ספר הקודש</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0f1a34;color:#f3eddf;font-family:serif;text-align:center;padding:2rem}</style></head><body><main><h1>יותר מדי בקשות</h1><p>נסו לרענן את הדף בעוד דקה.</p></main></body></html>`;
const MAINTENANCE_HTML = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="60"><title>חוזרים בעוד רגע, ספר הקודש</title>
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(circle at 50% 38%,#2b3f7c,#0b1230 62%);color:#fff;font-family:"Frank Ruhl Libre","David","Times New Roman",serif;text-align:center;padding:1.5rem}svg{width:min(26rem,86vw);height:auto;overflow:visible}h1{font-size:clamp(2.3rem,8vw,4rem);line-height:1.15;margin:.6rem 0 .4rem}p{font-size:1.3rem;line-height:1.6;margin:0 auto;max-width:30rem;color:#dfe6f7}a{display:inline-block;margin-top:1.4rem;padding:.9rem 2rem;border-radius:.6rem;background:#f3cd6e;color:#1c1503;font-weight:700;font-size:1.15rem;text-decoration:none}.f{transform-origin:200px 92px;animation:f 1.7s ease-in-out infinite alternate}@keyframes f{to{transform:scale(.92,1.08) rotate(1.5deg)}}@media(prefers-reduced-motion:reduce){.f{animation:none}}</style></head>
<body><main><svg viewBox="0 0 400 260" aria-hidden="true"><defs><radialGradient id="g"><stop stop-color="#ffd97a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd97a" stop-opacity="0"/></radialGradient><linearGradient id="w" x2="0" y2="1"><stop stop-color="#fffaf0"/><stop offset="1" stop-color="#d9c593"/></linearGradient></defs><circle cx="200" cy="80" r="120" fill="url(#g)"/><path class="f" d="M200 34c16 22 20 34 20 44a20 20 0 0 1-40 0c0-10 4-22 20-44z" fill="#ffc94a"/><path class="f" d="M200 58c8 11 10 17 10 23a10 10 0 0 1-20 0c0-6 2-12 10-23z" fill="#fff3c9"/><path d="M200 96v10" stroke="#3b2a14" stroke-width="3"/><rect x="186" y="104" width="28" height="66" rx="3" fill="url(#w)"/><path d="M160 170h80l-8 14h-64z" fill="#b9842e"/><path d="M40 240c50-26 110-28 160-6 50-22 110-20 160 6V206c-50-26-110-28-160-6-50-22-110-20-160 6z" fill="#fff7e4" stroke="#b9842e" stroke-width="4" stroke-linejoin="round"/><path d="M200 200v34M64 212c40-14 80-14 118 0M64 224c40-14 80-14 118 0M218 212c38-14 78-14 118 0M218 224c38-14 78-14 118 0" stroke="#b99a63" stroke-width="3" fill="none"/></svg><h1>מסדרים את המדפים</h1><p>האתר מתעדכן עכשיו, וחוזר בעוד כמה דקות. הדף ינסה שוב לבד בכל דקה. מה ששמרתם במכשיר לא נפגע.</p><a href="">לנסות עכשיו</a></main></body></html>`;

export function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  if (process.env.ACCESS_LOG === "1") {
    console.log(`[access] ${new Date().toISOString()} ${req.method} ${path}${req.nextUrl.search ? "?…" : ""}`);
  }
  if (process.env.MAINTENANCE_MODE === "1" && path !== "/api/health" && path !== "/api/live") {
    if (path.startsWith("/api/")) {
      return NextResponse.json({ error: "האתר בתחזוקה קצרה, נסו שוב בעוד כמה דקות" }, { status: 503, headers: { "Retry-After": "300" } });
    }
    return new NextResponse(MAINTENANCE_HTML, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Retry-After": "300", "Cache-Control": "no-store" } });
  }
  if (path.length + req.nextUrl.search.length > MAX_URL) return NextResponse.json({ error: "הכתובת ארוכה מדי" }, { status: 414 });
  const single = path.startsWith("/api/") ? null : singleParams(req.nextUrl.searchParams);
  if (path.startsWith("/api/") && isCrossSiteWrite(req.method, req.headers)) {
    return NextResponse.json({ error: "הבקשה נשלחה מאתר אחר ולכן לא התקבלה" }, { status: 403 });
  }
  if (path.startsWith("/api/") && path !== "/api/health" && path !== "/api/live") {
    const ip = clientIp(req.headers);
    const max = Number(process.env.API_RATE_LIMIT) || 240;
    if (overGlobalLimit(ip, Date.now(), max)) {
      return NextResponse.json({ error: "יותר מדי בקשות. נסו שוב בעוד דקה." }, { status: 429, headers: { "Retry-After": "60" } });
    }
  }
  // מי שמציף אותנו בבקשות שמגיעות עד Sefaria גורם לה לחסום את כל המבקרים, ולכן להן מגבלה נמוכה יותר
  if (asksSefaria(path) && countHit(sourceHits, clientIp(req.headers), Date.now(), 60_000, 10_000) > (Number(process.env.SOURCE_RATE_LIMIT) || 150)) {
    return NextResponse.json({ error: "יותר מדי בקשות. נסו שוב בעוד דקה." }, { status: 429, headers: { "Retry-After": "60" } });
  }
  if (PAGE_LIMIT && !path.startsWith("/api/") && !/\.[a-z0-9]{2,5}$/i.test(path) && countHit(pageHits, clientIp(req.headers), Date.now(), 60_000, 10_000) > PAGE_LIMIT) {
    return new NextResponse(BUSY_HTML, { status: 429, headers: { "Content-Type": "text/html; charset=utf-8", "Retry-After": "60", "Cache-Control": "no-store" } });
  }
  // הכתובת שבדפדפן לא משתנה, רק מה שהדף מקבל
  const { csp, nonce } = cspFor(path), headers = new Headers(req.headers);
  // Next קורא את ה-nonce מהכותרת הזאת. בלי nonce מוחקים אותה, כדי שמבקר לא יוכל לקבוע אותה בעצמו
  if (nonce) headers.set("Content-Security-Policy", csp); else headers.delete("Content-Security-Policy");
  let res = NextResponse.next({ request: { headers } });
  if (single) {
    const url = req.nextUrl.clone();
    url.search = single.toString();
    res = NextResponse.rewrite(url, { request: { headers } });
  }
  res.headers.set("Content-Security-Policy", csp);
  return res;
}

export const config = {
  // לא על קבצים סטטיים, אייקונים ו-Service Worker
  matcher: ["/((?!_next/static|(?:scenes|items|covers|micro|fonts|pdf|word)/|_next/image|favicon|icon|apple-touch-icon|sw\\.js|manifest\\.webmanifest|robots\\.txt|sitemap\\.xml).*)"],
};
