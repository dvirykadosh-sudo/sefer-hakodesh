import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/admin-auth";
import { logAction } from "@/lib/audit";
import { creditName } from "@/lib/feedback";

/** סגירת דיווח שטופל */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "נדרשת הרשאת עורך" }, { status: 403 });
  const { id } = await ctx.params;
  const r = await prisma.report.findUnique({ where: { id } });
  if (!r) return NextResponse.json({ error: "הדיווח לא נמצא" }, { status: 404 });
  await prisma.report.update({ where: { id }, data: { status: new URL(req.url).searchParams.get("thanks") === "1" && creditName(r.text) ? "THANKED" : "CLOSED" } });
  await logAction("report-close", `סגירת דיווח על: ${r.topic}`, id);
  return NextResponse.json({ ok: true });
}
