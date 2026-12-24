/**
 * רץ פעם אחת בעליית השרת: בדיקת משתני סביבה חשובים, עם אזהרה ברורה בלוג (לא עוצר את השרת).
 * ו-onRequestError: שורת שגיאה מסודרת לכל שגיאת שרת.
 */
export function envWarnings(env: Record<string, string | undefined>): string[] {
  const out: string[] = [];
  const prod = env.NODE_ENV === "production";
  if (!env.DATABASE_URL) out.push("DATABASE_URL חסר — ראו ‎.env.example");
  if (prod && !env.ADMIN_PASSWORD) out.push("ADMIN_PASSWORD חסר — ממשק העורך (/admin) חסום בייצור");
  if (prod && env.ADMIN_PASSWORD && env.ADMIN_PASSWORD.length < 12) out.push("ADMIN_PASSWORD קצר מ-12 תווים");
  if (prod && !env.NEXT_PUBLIC_SITE_URL && !env.VERCEL_URL) out.push("NEXT_PUBLIC_SITE_URL חסר — מפת האתר וקישורי שיתוף ישתמשו בכתובת ברירת מחדל");
  if (env.MAINTENANCE_MODE === "1") out.push("MAINTENANCE_MODE=1 — האתר מציג דף תחזוקה");
  return out;
}

export function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  for (const w of envWarnings(process.env)) console.warn(`[ספר הקודש] ⚠️ ${w}`);
}

export function onRequestError(err: unknown, request: { path: string; method: string }) {
  const e = err as { message?: string; digest?: string };
  console.error(`[error] ${request.method} ${request.path} — ${e?.message ?? String(err)}${e?.digest ? ` (digest ${e.digest})` : ""}`);
}
