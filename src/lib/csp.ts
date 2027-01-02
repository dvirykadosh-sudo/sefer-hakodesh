/**
 * מדיניות קוד (CSP) בלי 'unsafe-inline' לסקריפטים. קוד מוטמע רץ רק אם הוא שלנו:
 *  - דף שנבנה מראש: טביעת אצבע (sha256) לכל סקריפט שבקובץ ה-HTML שלו.
 *  - דף שנבנה בזמן הבקשה: nonce אקראי, ש-Next מוסיף לסקריפטים שלו.
 * בפיתוח נשארת המדיניות הרפויה, כי שרת הפיתוח מזריק קוד.
 */
export const PROD = process.env.NODE_ENV === "production";
export function buildCsp(scripts: string[], frameAncestors = "'self'"): string {
  return [
    "default-src 'self'",
    `script-src 'self'${PROD ? scripts.map((s) => ` '${s}'`).join("") : " 'unsafe-inline' 'unsafe-eval'"}`,
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob:",
    "connect-src 'self'",
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    `frame-ancestors ${frameAncestors}`,
    "frame-src 'self' https://www.youtube-nocookie.com",
    // באתר החי בלבד: כל משאב נטען ב-https. במחשב הביתי האתר רץ ב-http
    ...(process.env.RENDER || process.env.VERCEL ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
}
