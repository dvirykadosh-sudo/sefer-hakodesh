import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/admin-auth";
import { cleanDisputeInput } from "@/lib/dispute-input";
import { importDispute, validateDispute } from "@/data/import";
import { badRequest, readJson } from "@/lib/api-utils";
import { logAction } from "@/lib/audit";

/** אישור (עם עריכה אופציונלית) או דחייה של הצעת קהילה */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "נדרשת הרשאת עורך" }, { status: 403 });
  const { id } = await ctx.params;
  const body = await readJson<{ action?: unknown; note?: unknown; dispute?: unknown }>(req);
  const s = await prisma.suggestion.findUnique({ where: { id } });
  if (!s) return NextResponse.json({ error: "ההצעה לא נמצאה" }, { status: 404 });
  if (s.status !== "PENDING") return badRequest("ההצעה כבר טופלה");
  const note = typeof body?.note === "string" ? body.note.trim().slice(0, 500) || null : null;

  if (body?.action === "reject") {
    await prisma.suggestion.update({ where: { id }, data: { status: "REJECTED", reviewNote: note, reviewedAt: new Date() } });
    await logAction("reject", `דחיית הצעה: ${s.topic}`, id);
    return NextResponse.json({ ok: true });
  }
  if (body?.action !== "approve") return badRequest();
  const d = cleanDisputeInput(body.dispute ?? JSON.parse(s.payload));
  if (!d) return badRequest();
  const errs = validateDispute(d);
  if (errs.length) return NextResponse.json({ error: errs.join(" · ") }, { status: 422 });
  const r = await importDispute(prisma, d, { replaceId: s.disputeId ?? undefined, origin: "COMMUNITY", credit: s.authorName });
  await prisma.suggestion.update({ where: { id }, data: { status: "APPROVED", reviewNote: note, reviewedAt: new Date(), payload: JSON.stringify(d), disputeId: r.id } });
  await logAction("approve", `אישור הצעה: ${s.topic} (${s.authorName})`, r.id);
  return NextResponse.json({ ok: true, disputeId: r.id });
}
