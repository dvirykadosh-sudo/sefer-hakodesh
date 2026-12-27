import type { NextConfig } from "next";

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

/**
 * Content-Security-Policy. 'unsafe-inline' בסקריפטים נדרש לסקריפט הקטן שמחיל את ערכת הצבעים לפני הציור
 * (בלי הבהוב) ולנתוני ה-JSON-LD; אין eval ואין סקריפטים מאתרים אחרים. תמונות מחברים מגיעות מ-https.
 */
const csp = (frameAncestors: string) =>
  [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'" + (process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'"),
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
    "frame-src 'self'",
    "script-src-attr 'none'",
    // באתר החי בלבד: כל משאב נטען ב-https. במחשב הביתי האתר רץ ב-http
    ...(process.env.RENDER ? ["upgrade-insecure-requests"] : []),
  ].join("; ");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  // פלט עצמאי — שרת נייד לאריזה באפליקציית Electron למחשב
  output: "standalone",
  // ספרי הקודש נקראים מהדיסק בזמן ריצה (content/library) — חייבים להיכנס לפלט העצמאי
  outputFileTracingIncludes: {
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
  serverExternalPackages: ["@prisma/client", "@prisma/adapter-libsql", "@libsql/client", "libsql"],
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // מניעת הטמעה במסגרת — חוץ מ-/embed (כרטיסי מחלוקת להטמעה באתרים אחרים)
      { source: "/:path((?!embed/).*)", headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }, { key: "Content-Security-Policy", value: csp("'self'") }] },
      // דפי הניהול: לא נשמרים בשום מטמון ולא נסרקים
      ...["/admin/:path*", "/api/admin/:path*"].map((source) => ({ source, headers: [{ key: "Cache-Control", value: "no-store, private" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Referrer-Policy", value: "no-referrer" }] })),
      { source: "/embed/:path*", headers: [{ key: "Content-Security-Policy", value: csp("*") }] },
      // קובצי PDF וכריכות ספרייה — מטמון חכם: יום בדפדפן, שבוע ב-CDN, ורענון ברקע
      { source: "/pdf/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000" }] },
      { source: "/covers/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }] },
      { source: "/fonts/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/og/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }] },
      // קבצים סטטיים מתיקיית public (אייקונים) — מטמון ארוך
      { source: "/:file(icon.svg|icon-48.png|icon-192.png|icon-512.png|icon-maskable-512.png|apple-touch-icon.png)", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }] },
    ];
  },
};

export default nextConfig;
