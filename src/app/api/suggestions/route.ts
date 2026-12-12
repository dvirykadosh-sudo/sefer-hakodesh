import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { validateDisputeLive } from "@/lib/dispute-validate";
import { cleanDisputeInput } from "@/lib/dispute-input";
import { validateDispute } from "@/data/import";
import { heRefFromUrl, parseUrlRef, studyHref } from "@/lib/refs";
import { badRequest, rateLimited, readJson, tooMany } from "@/lib/api-utils";

/** הגשת הצעת מחלוקת מהקהילה. נשמרת כממתינה; עורך מאשר או דוחה. */
export async function POST(req: Request) {
  if (rateLimited(req, "suggest", 5, 30 * 60_000)) return tooMany(1800);
  const body = await readJson<{ dispute?: unknown; authorName?: unknown; disputeId?: unknown; website?: unknown }>(req);
  if (!body) return badRequest();
  // מלכודת לבוטים: שדה נסתר שבני אדם לא ממלאים
  if (typeof body.website === "string" && body.website) return NextResponse.json({ ok: true });
  const d = cleanDisputeInput(body.dispute);
  const author = typeof body.authorName === "string" ? body.authorName.replace(/<[^>]*>/g, "").trim().slice(0, 60) : "";
  if (!d || !author) return badRequest("יש למלא את כל השדות, כולל שם המציע");
  const p = parseUrlRef(d.ref);
  if (!p?.book) return badRequest("מראה המקום לא זוהה");
  d.ref = p.base;

  const structural = validateDispute(d);
  if (structural.length) return NextResponse.json({ error: "ההצעה חסרה פרטים", details: structural }, { status: 422 });

  // אימות חי: שגיאות במראי מקום לא חוסמות את ההגשה — העורך רואה אותן ומחליט
  let validation = null;
  try {
    validation = await validateDisputeLive(d);
  } catch {
    // Sefaria לא זמינה — שומרים בכל זאת, העורך יבדוק שוב
  }
  const s = await prisma.suggestion.create({
    data: {
      ref: d.ref,
      segment: validation?.segment ?? d.segment,
      heRef: heRefFromUrl(d.ref),
      topic: d.topic,
      payload: JSON.stringify(d),
      validation: validation ? JSON.stringify(validation) : null,
      authorName: author,
      disputeId: typeof body.disputeId === "string" ? body.disputeId.slice(0, 40) : null,
    },
    select: { id: true },
  });
  return NextResponse.json({ ok: true, id: s.id, validation });
}

/** סטטוס ההצעות ששלחתי: /api/suggestions?ids=a,b — לפי מזהים בלבד (המציע שומר אותם בדפדפן) */
export async function GET(req: Request) {
  if (rateLimited(req, "suggest-status", 30, 60_000)) return tooMany(60);
  const ids = (new URL(req.url).searchParams.get("ids") ?? "")
    .split(",")
    .map((x) => x.trim())
    .filter((x) => /^[a-z0-9]{10,40}$/.test(x))
    .slice(0, 50);
  if (!ids.length) return badRequest("חסרים מזהים");
  const rows = await prisma.suggestion.findMany({ where: { id: { in: ids } }, select: { id: true, status: true, reviewNote: true, reviewedAt: true, disputeId: true, ref: true, segment: true } });
  return NextResponse.json({
    items: rows.map((r) => ({ id: r.id, status: r.status, reviewNote: r.reviewNote, reviewedAt: r.reviewedAt, href: r.status === "APPROVED" ? studyHref(`${r.ref}.${r.segment}`) : null })),
  });
}
