import type { NextConfig } from "next";
import { buildCsp } from "./src/lib/csp";

/** כותרות אבטחה לכל הדפים */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Origin-Agent-Cluster", value: "?1" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
  // מיקום וחיישני כיוון — רק למצפן שבאתר, והנתונים לא יוצאים מהמכשיר; מיקרופון — רק לאתר עצמו (שאלה בקול בדף "שאל")
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(self), accelerometer=(self), gyroscope=(self), magnetometer=(self), payment=(), usb=(), serial=(), bluetooth=(), hid=(), midi=(), display-capture=(), browsing-topics=()" },
  // HSTS רק בייצור (בפיתוח על localhost הוא היה "נתקע" בדפדפן)
  ...(process.env.NODE_ENV === "production" ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
];


const nextConfig: NextConfig = {
  reactStrictMode: true,
  // חזרה לדף שהיינו בו בדקות האחרונות מוצגת מיד, בלי לפנות שוב לשרת
  experimental: { staleTimes: { dynamic: 180, static: 600 } },
  poweredByHeader: false,
  compress: true,
  // פלט עצמאי — שרת נייד לאריזה באפליקציית Electron למחשב
  output: process.env.VERCEL ? undefined : "standalone",
  // ספרי הקודש נקראים מהדיסק בזמן ריצה (content/library) — חייבים להיכנס לפלט העצמאי
  outputFileTracingIncludes: {
    "/_middleware": ["./content/csp/*"],
    "/proxy": ["./content/csp/*"],
    "/sifrei/**": ["./content/library/**/*"],
    "/api/sifrei/**": ["./content/library/**/*"],
    "/": ["./content/library/**/*", "./content/siddur/*"],
    "/sitemaps/**": ["./content/library/**/*", "./content/siddur/*"],
    "/api/lashon": ["./content/lashon/*"],
    "/chok": ["./content/chok/*"],
    "/siddur/**": ["./content/siddur/*"],
    "/machzor/**": ["./content/siddur/*"],
    "/texts/**": ["./content/texts/*"],
    "/**": ["./content/comments/*", "./content/tanakh/*", "./content/learn/*", "./content/mishnah/*", "./content/halacha/*", "./content/musar/*", "./content/know/*", "./content/targum/*"],
  },
  serverExternalPackages: ["@prisma/client", "@prisma/adapter-libsql", "@libsql/client", "libsql", "@prisma/adapter-pg", "pg"],
  // חומרי מקור שאינם נקראים בזמן ריצה: בלי זה הפונקציה ב-Vercel עוברת את הגודל המותר
  outputFileTracingExcludes: { "/**": ["./content/{art,docx,transcripts,chapters,gates-src}/**", "./public/**", "./art/**", "./fixtures/**", "./scripts/**"] },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // מניעת הטמעה במסגרת — חוץ מ-/embed (כרטיסי מחלוקת להטמעה באתרים אחרים)
      { source: "/:path((?!embed/).*)", headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }] },
      // ה-CSP של הדפים נקבע ב-src/proxy.ts לכל דף לפי הקוד שבו. כאן: קבצים שאינם עוברים שם, ובהם ה-Service Worker
      { source: "/:file(sw\\.js|manifest\\.webmanifest|robots\\.txt|sitemap\\.xml|favicon.*|icon.*|apple-touch-icon.*)", headers: [{ key: "Content-Security-Policy", value: buildCsp([]) }] },
      // דפי הניהול: לא נשמרים בשום מטמון ולא נסרקים
      ...["/admin/:path*", "/api/admin/:path*"].map((source) => ({ source, headers: [{ key: "Cache-Control", value: "no-store, private" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Referrer-Policy", value: "no-referrer" }] })),
      // קובצי PDF וכריכות ספרייה — מטמון חכם: יום בדפדפן, שבוע ב-CDN, ורענון ברקע
      { source: "/pdf/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000" }] },
      { source: "/(pdf|word)/:file*", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'self'" }] },
      { source: "/word/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000" }] },
      { source: "/covers/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }] },
      // נופים וציורים: בלי הכותרת הזאת הדפדפן בודק כל תמונה מול השרת בכל כניסה
      ...["scenes", "items", "micro", "guide"].map((d) => ({ source: `/${d}/:file*`, headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=31536000" }] })),
      ...["scenes", "items", "covers", "micro", "fonts"].map((d) => ({ source: `/${d}/:file*`, headers: [{ key: "Content-Security-Policy", value: buildCsp([]) }] })),
      { source: "/fonts/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/og/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }] },
      // קבצים סטטיים מתיקיית public (אייקונים) — מטמון ארוך
      { source: "/:file(icon.svg|icon-48.png|icon-192.png|icon-512.png|icon-maskable-512.png|apple-touch-icon.png)", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }] },
    ];
  },
};

export default nextConfig;
