import { NextResponse } from "next/server";
import { getSegmentCommentary, SefariaError } from "@/lib/sefaria";
import { parseUrlRef } from "@/lib/refs";

/**
 * מפרשים נוספים לקטע אחד, לפי דרישה:  /api/commentary/Genesis.1?segment=3&names=Chizkuni,Malbim
 * רק פירושים שמקושרים לקטע ב-Sefaria נטענים — אין כאן גישה לטקסט שרירותי.
 */
export async function GET(req: Request, ctx: { params: Promise<{ ref: string }> }) {
  const { ref } = await ctx.params;
  const parsed = parseUrlRef(ref);
  const url = new URL(req.url);
  const segment = Number(url.searchParams.get("segment"));
  const names = (url.searchParams.get("names") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 200);
  if (!parsed?.book || !Number.isInteger(segment) || segment < 1) {
    return NextResponse.json({ error: "בקשה לא תקינה" }, { status: 400 });
  }
  try {
    const groups = await getSegmentCommentary(parsed.base, segment, names.length ? names : undefined);
    return NextResponse.json({ groups }, { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } });
  } catch (e) {
    const status = e instanceof SefariaError && e.status ? e.status : 502;
    return NextResponse.json({ error: e instanceof Error ? e.message : "שגיאה" }, { status });
  }
}
