import "server-only";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// הרשאת עורך: סיסמה אחת במשתנה הסביבה ADMIN_PASSWORD, ועוגייה חתומה (HMAC) ל-7 ימים.
// בפיתוח בלי סיסמה — העריכה פתוחה (כדי שיהיה נוח לנסות); בייצור בלי סיסמה — העריכה חסומה לגמרי.

// ‎__Host-‎: הדפדפן מקבל את העוגייה רק ב-https ורק מהאתר עצמו, ולא מתת-דומיין
const COOKIE = process.env.NODE_ENV === "production" ? "__Host-sefer_admin" : "sefer_admin";
const MAX_AGE = 7 * 24 * 3600;

export type AdminMode = "password" | "open-dev" | "disabled";

export function adminMode(): AdminMode {
  if (process.env.ADMIN_PASSWORD) return "password";
  return process.env.NODE_ENV === "production" ? "disabled" : "open-dev";
}

/** מפתח החתימה נגזר מהסיסמה בפונקציה איטית: מי שישיג עוגייה לא יוכל לנחש ממנה את הסיסמה במהירות */
let derived: { pw: string; key: Buffer } | null = null;
function signingKey(): Buffer {
  const pw = process.env.ADMIN_PASSWORD ?? "";
  if (derived?.pw !== pw) derived = { pw, key: scryptSync(pw, "sefer-hakodesh/admin-cookie/v2", 32) };
  return derived.key;
}

function sign(payload: string): string {
  return createHmac("sha256", signingKey()).update(payload).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkPassword(pw: string): boolean {
  const real = process.env.ADMIN_PASSWORD;
  return !!real && safeEqual(sign(`pw:${pw}`), sign(`pw:${real}`));
}

export async function isAdmin(): Promise<boolean> {
  const mode = adminMode();
  if (mode === "open-dev") return true;
  if (mode === "disabled") return false;
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return false;
  const [exp, sig] = v.split(".");
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  return safeEqual(sig, sign(`admin:${exp}`));
}

export async function setAdminCookie(): Promise<void> {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  (await cookies()).set(COOKIE, `${exp}.${sign(`admin:${exp}`)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE,
    path: "/",
  });
}

export async function clearAdminCookie(): Promise<void> {
  (await cookies()).set(COOKIE, "", { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", maxAge: 0, path: "/" });
}
