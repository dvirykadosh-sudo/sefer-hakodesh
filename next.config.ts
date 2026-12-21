import type { NextConfig } from "next";

/** כותרות אבטחה לכל הדפים */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // מיקרופון — רק לאתר עצמו (שאלה בקול בדף "שאל")
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(), payment=(), usb=()" },
  // HSTS רק בייצור (בפיתוח על localhost הוא היה "נתקע" בדפדפן)
  ...(process.env.NODE_ENV === "production" ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }] : []),
];

/**
 * Content-Security-Policy. 'unsafe-inline' בסקריפטים נדרש לסקריפט הקטן שמחיל את ערכת הצבעים לפני הציור
 * (בלי הבהוב) ולנתוני ה-JSON-LD; אין eval ואין סקריפטים מאתרים אחרים. תמונות מחברים מגיעות מ-https.
 */
const csp = (frameAncestors: string) =>
  [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'" + (process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'"),
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob:",
    "connect-src 'self'",
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    `frame-ancestors ${frameAncestors}`,
  ].join("; ");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  // פלט עצמאי — שרת נייד לאריזה באפליקציית Electron למחשב
  output: "standalone",
  // ספרי הקודש נקראים מהדיסק בזמן ריצה (content/library) — חייבים להיכנס לפלט העצמאי
  outputFileTracingIncludes: { "/sifrei/**": ["./content/library/**/*"] },
  serverExternalPackages: ["@prisma/client"],
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // מניעת הטמעה במסגרת — חוץ מ-/embed (כרטיסי מחלוקת להטמעה באתרים אחרים)
      { source: "/:path((?!embed/).*)", headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }, { key: "Content-Security-Policy", value: csp("'self'") }] },
      { source: "/embed/:path*", headers: [{ key: "Content-Security-Policy", value: csp("*") }] },
      // קובצי PDF וכריכות ספרייה — מטמון חכם: יום בדפדפן, שבוע ב-CDN, ורענון ברקע
      { source: "/pdf/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000" }] },
      { source: "/library/covers/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }] },
      // קבצים סטטיים מתיקיית public (אייקונים) — מטמון ארוך
      { source: "/:file(icon.svg|icon-192.png|icon-512.png|apple-touch-icon.png)", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }] },
    ];
  },
};

export default nextConfig;
