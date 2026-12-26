import { NextResponse } from "next/server";
import { adminMode, checkPassword, setAdminCookie } from "@/lib/admin-auth";
import { checkTotp } from "@/lib/totp";
import { logAction } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { clientIp } from "@/lib/client-ip";
import { createHash } from "node:crypto";
import { badRequest, rateLimited, readJson, tooMany } from "@/lib/api-utils";

const WINDOW = 30 * 60_000;
const MAX_PER_CLIENT = 6;
const MAX_TOTAL = 200;

/** ניסיונות כושלים נרשמים ביומן שבמסד, ולכן הנעילה נשמרת גם כשהשרת עולה מחדש. הכתובת נשמרת מגובבת בלבד */
async function locked(who: string): Promise<boolean> {
  const at = { gte: new Date(Date.now() - WINDOW) };
  const [mine, total] = await Promise.all([
    prisma.auditLog.count({ where: { action: "login-failed", targetId: who, at } }),
    prisma.auditLog.count({ where: { action: "login-failed", at } }),
  ]);
  return mine >= MAX_PER_CLIENT || total >= MAX_TOTAL;
}

export async function POST(req: Request) {
  if (rateLimited(req, "login", 8, 15 * 60_000)) return tooMany(900);
  if (adminMode() !== "password") return NextResponse.json({ error: "העריכה אינה מוגדרת בשרת זה (ADMIN_PASSWORD)" }, { status: 403 });
  const who = createHash("sha256").update(`login|${clientIp(req.headers)}`).digest("hex").slice(0, 10);
  try {
    if (await locked(who)) return tooMany(1800);
  } catch (e) {
    // בלי מסד נתונים נשארת ההגבלה שבזיכרון
    console.error("[login] lock check failed", e);
  }
  const body = await readJson<{ password?: unknown; code?: unknown }>(req, 2000);
  if (typeof body?.password !== "string") return badRequest();
  // אותה תשובה לסיסמה שגויה ולקוד שגוי, כדי שלא ידעו מה מהם היה נכון
  if (!checkPassword(body.password) || !checkTotp(typeof body.code === "string" ? body.code.trim() : "")) {
    await logAction("login-failed", "ניסיון כניסה שנדחה", who);
    return NextResponse.json({ error: "הפרטים אינם נכונים" }, { status: 401 });
  }
  await setAdminCookie();
  return NextResponse.json({ ok: true });
}
