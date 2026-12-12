import { NextResponse } from "next/server";
import { adminMode, checkPassword, setAdminCookie } from "@/lib/admin-auth";
import { badRequest, rateLimited, readJson, tooMany } from "@/lib/api-utils";

export async function POST(req: Request) {
  if (rateLimited(req, "login", 8, 15 * 60_000)) return tooMany(900);
  if (adminMode() !== "password") return NextResponse.json({ error: "העריכה אינה מוגדרת בשרת זה (ADMIN_PASSWORD)" }, { status: 403 });
  const body = await readJson<{ password?: unknown }>(req, 2000);
  if (typeof body?.password !== "string") return badRequest();
  if (!checkPassword(body.password)) return NextResponse.json({ error: "סיסמה שגויה" }, { status: 401 });
  await setAdminCookie();
  return NextResponse.json({ ok: true });
}
