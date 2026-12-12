import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/admin-auth";
import { cleanDisputeInput } from "@/lib/dispute-input";
import { importDispute, validateDispute } from "@/data/import";
import { badRequest, readJson } from "@/lib/api-utils";
import { logAction } from "@/lib/audit";

const forbidden = () => NextResponse.json({ error: "נדרשת הרשאת עורך" }, { status: 403 });

/** שמירת מחלוקת (חדשה או עריכה של קיימת) */
export async function POST(req: Request) {
  if (!(await isAdmin())) return forbidden();
  const body = await readJson<{ dispute?: unknown; replaceId?: unknown }>(req);
  const d = cleanDisputeInput(body?.dispute);
  if (!d) return badRequest();
  const errs = validateDispute(d);
  if (errs.length) return NextResponse.json({ error: errs.join(" · ") }, { status: 422 });
  try {
    const replaceId = typeof body?.replaceId === "string" ? body.replaceId : undefined;
    const prev = replaceId ? await prisma.dispute.findUnique({ where: { id: replaceId }, select: { origin: true, credit: true } }) : null;
    const r = await importDispute(prisma, d, { replaceId, origin: (prev?.origin as "EDITORIAL" | "COMMUNITY") ?? "EDITORIAL", credit: prev?.credit });
    await logAction(replaceId ? "edit" : "create", `${replaceId ? "עריכת" : "הוספת"} מחלוקת: ${d.topic}`, r.id);
    return NextResponse.json({ ok: true, ...r });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "השמירה נכשלה" }, { status: 400 });
  }
}

/** מחיקה: רכה כברירת מחדל (מוסתרת ואפשר לשחזר); `hard=1` — מחיקה סופית */
export async function DELETE(req: Request) {
  if (!(await isAdmin())) return forbidden();
  const u = new URL(req.url);
  const id = u.searchParams.get("id");
  if (!id) return badRequest();
  const d = await prisma.dispute.findUnique({ where: { id }, select: { topic: true } });
  if (!d) return NextResponse.json({ ok: true });
  if (u.searchParams.get("hard") === "1") {
    await prisma.dispute.deleteMany({ where: { id } });
    await logAction("delete-hard", `מחיקה סופית: ${d.topic}`, id);
  } else {
    await prisma.dispute.update({ where: { id }, data: { hidden: true } });
    await logAction("hide", `הסתרה (מחיקה רכה): ${d.topic}`, id);
  }
  return NextResponse.json({ ok: true });
}

/** שחזור מחלוקת מוסתרת, או עדכון מטא-נתונים עריכתיים: הערה פנימית, פרסום מתוזמן, "מחלוקת היום" */
export async function PATCH(req: Request) {
  if (!(await isAdmin())) return forbidden();
  const body = await readJson<{ id?: unknown; action?: unknown; internalNote?: unknown; publishAt?: unknown; featuredOn?: unknown }>(req);
  const id = typeof body?.id === "string" ? body.id : "";
  if (!id) return badRequest();
  const d = await prisma.dispute.findUnique({ where: { id }, select: { topic: true } });
  if (!d) return NextResponse.json({ error: "המחלוקת לא נמצאה" }, { status: 404 });
  if (body?.action === "restore") {
    await prisma.dispute.update({ where: { id }, data: { hidden: false } });
    await logAction("restore", `שחזור: ${d.topic}`, id);
    return NextResponse.json({ ok: true });
  }
  const data: { internalNote?: string | null; publishAt?: Date | null; featuredOn?: string | null } = {};
  if (typeof body?.internalNote === "string") data.internalNote = body.internalNote.replace(/<[^>]*>/g, "").trim().slice(0, 1000) || null;
  if (typeof body?.publishAt === "string") {
    if (!body.publishAt) data.publishAt = null;
    else {
      const t = new Date(body.publishAt);
      if (Number.isNaN(t.getTime())) return badRequest("תאריך פרסום לא תקין");
      data.publishAt = t;
    }
  }
  if (typeof body?.featuredOn === "string") {
    if (body.featuredOn && !/^\d{4}-\d{2}-\d{2}$/.test(body.featuredOn)) return badRequest("תאריך לא תקין");
    data.featuredOn = body.featuredOn || null;
  }
  if (!Object.keys(data).length) return badRequest();
  await prisma.dispute.update({ where: { id }, data });
  await logAction("meta", `עדכון פרטי עריכה: ${d.topic}${data.publishAt !== undefined ? " (תזמון)" : ""}${data.featuredOn !== undefined ? " (מחלוקת היום)" : ""}`, id);
  return NextResponse.json({ ok: true });
}
