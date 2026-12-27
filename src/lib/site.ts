/** כתובת האתר הציבורית (למפת האתר, robots ו-Open Graph). מוגדרת ב-NEXT_PUBLIC_SITE_URL בפריסה */
export function siteUrl(): string {
  // באתר החי הכתובת הקבועה, ובתצוגה מקדימה הכתובת של אותה בנייה
  const vercel = process.env.VERCEL_ENV === "production" ? process.env.VERCEL_PROJECT_PRODUCTION_URL : process.env.VERCEL_URL;
  const env = process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "");
  return (env || "http://localhost:3000").replace(/\/$/, "");
}
