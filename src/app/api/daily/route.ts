import { NextResponse } from "next/server";
import { getDailyLearning } from "@/lib/sefaria";
import { badRequest } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

/** הלימוד היומי — היום, או ליום מסוים: /api/daily?date=2026-12-25 (עד שנה אחורה/קדימה) */
export async function GET(req: Request) {
  const raw = new URL(req.url).searchParams.get("date");
  let date: Date | undefined;
  if (raw) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
    date = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12) : undefined;
    if (!date || isNaN(date.getTime()) || Math.abs(date.getTime() - Date.now()) > 400 * 86_400_000) return badRequest("תאריך לא תקין (YYYY-MM-DD, עד שנה מהיום)");
  }
  try {
    return NextResponse.json(await getDailyLearning(date), date ? { headers: { "Cache-Control": "public, max-age=3600" } } : undefined);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "שגיאה" }, { status: 502 });
  }
}
