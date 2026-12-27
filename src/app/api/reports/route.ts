import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { badRequest, rateLimited, readJson, tooMany } from "@/lib/api-utils";

/** דיווח קוראים על טעות במחלוקת — נשמר לעורכים (ללא פרטים אישיים חובה) */
export async function POST(req: Request) {
  if (rateLimited(req, "report", 4, 30 * 60_000)) return tooMany(1800);
  const body = await readJson<{ disputeId?: unknown; text?: unknown; contact?: unknown; website?: unknown }>(req);
  if (!body) return badRequest();
  if (typeof body.website === "string" && body.website) return NextResponse.json({ ok: true }); // מלכודת בוטים
  const clean = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/<[^>]*>/g, "").trim().slice(0, n) : "");
  const text = clean(body.text, 1000);
  const disputeId = clean(body.disputeId, 40);
  if (text.length < 5) return badRequest("נא לתאר את הטעות במשפט או שניים");
  const d = disputeId === "a11y" ? { topic: "נגישות" } : disputeId === "bug" ? { topic: "תקלה באתר" } : disputeId === "page" ? { topic: "הצעה לדף" } : disputeId ? await prisma.dispute.findUnique({ where: { id: disputeId }, select: { topic: true } }) : null;
  if (!d) return badRequest(disputeId ? "המחלוקת לא נמצאה" : "חסר יעד לדיווח");
  const r = await prisma.report.create({ data: { disputeId, topic: d.topic, text, contact: clean(body.contact, 120) || null }, select: { id: true } });
  return NextResponse.json({ ok: true, id: r.id });
}
