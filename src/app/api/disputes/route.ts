import { NextResponse } from "next/server";
import { getAllDisputes } from "@/lib/disputes-server";
import { disputesToCsv } from "@/lib/dispute-extras";
import { rateLimited, tooMany } from "@/lib/api-utils";

/**
 * API ציבורי לקריאה של מפת המחלוקות.
 *   /api/disputes                 — כל המחלוקות (JSON)
 *   /api/disputes?ref=Berakhot.2a — לפי דף/פרק
 *   /api/disputes?commentator=Rashi
 *   /api/disputes?format=csv      — קובץ CSV (שורה לכל שיטה)
 */
export async function GET(req: Request) {
  if (rateLimited(req, "disputes-api", 60, 60_000)) return tooMany();
  const sp = new URL(req.url).searchParams;
  const ref = sp.get("ref")?.slice(0, 120);
  const commentator = sp.get("commentator")?.slice(0, 80);
  let list = await getAllDisputes();
  if (ref) list = list.filter((d) => d.ref === ref || `${d.ref}.${d.segment}` === ref);
  if (commentator) list = list.filter((d) => d.positions.some((p) => p.holders.some((h) => h.slug === commentator)));
  const headers = { "Cache-Control": "public, max-age=300, s-maxage=600", "Access-Control-Allow-Origin": "*" };
  if (sp.get("format") === "csv") {
    return new NextResponse(disputesToCsv(list), {
      headers: { ...headers, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="disputes.csv"' },
    });
  }
  return NextResponse.json({ count: list.length, disputes: list }, { headers });
}
