import list from "@/data/og.json";
import pages from "@/data/og-pages.json";

/** תמונת שיתוף מוכנה (public/og). אם אין תמונה בשם הזה, התמונה הכללית. נבנה ב-scripts/gen-og.mjs */
export function ogImage(name: string, fallback = "home") {
  const key = name.replace(/[^\w.-]/g, "_");
  const file = (list as string[]).includes(key) ? key : fallback;
  return { url: `/og/${file}.${file.startsWith("cov-") ? "jpg" : "png"}`, width: 1200, height: 630 };
}

/** תמונת השיתוף של דף: הציור והכותרת שלו. לדף עם משתנה בכתובת, התמונה של הדף שמעליו. נבנה ב-scripts/gen-og-pages.mjs */
export function ogPage(path: string) {
  const parts = path.split("/").filter(Boolean);
  for (; parts.length; parts.pop()) if ((pages as string[]).includes(parts.join("-"))) return { url: `/og/pg-${parts.join("-")}.jpg`, width: 1200, height: 630 };
  return ogImage("home");
}

/** מסכי פתיחה לאייפון ולאייפד: רוחב, גובה (בנקודות) וצפיפות */
export const SPLASH_SIZES = [[375, 667, 2], [375, 812, 3], [390, 844, 3], [393, 852, 3], [402, 874, 3], [414, 896, 2], [430, 932, 3], [440, 956, 3], [820, 1180, 2], [1024, 1366, 2]] as const;
export const SPLASH = SPLASH_SIZES.map(([w, h, r]) => ({
  url: `/og/splash-${w}x${h}.png`,
  media: `(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${r}) and (orientation: portrait)`,
}));
