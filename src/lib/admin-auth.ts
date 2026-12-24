import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// הרשאת עורך: סיסמה אחת במשתנה הסביבה ADMIN_PASSWORD, ועוגייה חתומה (HMAC) ל-7 ימים.
// בפיתוח בלי סיסמה — העריכה פתוחה (כדי שיהיה נוח לנסות); בייצור בלי סיסמה — העריכה חסומה לגמרי.

const COOKIE = "sefer_admin";
const MAX_AGE = 7 * 24 * 3600;

export type AdminMode = "password" | "open-dev" | "disabled";

export function adminMode(): AdminMode {
  if (process.env.ADMIN_PASSWORD) return "password";
  return process.env.NODE_ENV === "production" ? "disabled" : "open-dev";
}

function sign(payload: string): string {
  return createHmac("sha256", process.env.ADMIN_PASSWORD ?? "").update(payload).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkPassword(pw: string): boolean {
  const real = process.env.ADMIN_PASSWORD;
  return !!real && safeEqual(sign(pw), sign(real));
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
  (await cookies()).delete(COOKIE);
}
