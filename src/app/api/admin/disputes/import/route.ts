import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/admin-auth";
import { cleanDisputeInput } from "@/lib/dispute-input";
import { importDispute, validateDispute } from "@/data/import";
import { badRequest, readJson } from "@/lib/api-utils";

/**
 * ייבוא מחלוקות מקובץ JSON (פורמט SeedDispute): מערך, או { disputes: [...] }.
 * כל מחלוקת נבדקת בנפרד; מחלוקת קיימת (אותו מקום ונושא) מתעדכנת. dryRun=true — רק בדיקה, בלי שמירה.
 */
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "נדרשת הרשאת עורך" }, { status: 403 });
  const body = await readJson<{ disputes?: unknown; dryRun?: unknown } | unknown[]>(req, 2_000_000);
  const list = Array.isArray(body) ? body : Array.isArray((body as { disputes?: unknown })?.disputes) ? ((body as { disputes: unknown[] }).disputes) : null;
  if (!list) return badRequest("הקובץ צריך להכיל מערך מחלוקות, או { \"disputes\": [...] }");
  if (list.length > 300) return badRequest("עד 300 מחלוקות בקובץ אחד");
  const dryRun = !Array.isArray(body) && (body as { dryRun?: unknown }).dryRun === true;
  const results: { i: number; topic: string; ok: boolean; result?: string; error?: string }[] = [];
  for (const [i, raw] of list.entries()) {
    const d = cleanDisputeInput(raw);
    const topic = typeof (raw as { topic?: unknown })?.topic === "string" ? String((raw as { topic: string }).topic).slice(0, 80) : `#${i + 1}`;
    if (!d) {
      results.push({ i, topic, ok: false, error: "מבנה לא תקין" });
      continue;
    }
    const errs = validateDispute(d);
    if (errs.length) {
      results.push({ i, topic, ok: false, error: errs.join(" · ") });
      continue;
    }
    if (dryRun) {
      results.push({ i, topic, ok: true, result: "תקין" });
      continue;
    }
    try {
      const r = await importDispute(prisma, d, { origin: "EDITORIAL" });
      results.push({ i, topic, ok: true, result: r.result === "created" ? "נוספה" : "עודכנה" });
    } catch (e) {
      results.push({ i, topic, ok: false, error: e instanceof Error ? e.message : "השמירה נכשלה" });
    }
  }
  return NextResponse.json({ ok: results.every((r) => r.ok), dryRun, results });
}
