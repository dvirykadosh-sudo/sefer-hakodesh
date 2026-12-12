import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { bulkText, sanitizeHtml, SefariaError } from "@/lib/sefaria";

/**
 * הלשון המלאה של מקור שמצוטט במפת המחלוקות ואינו בדף הנוכחי (משנה תורה, אבות דרבי נתן, סוגיה אחרת).
 * מוגבל למראי מקום שרשומים במסד המחלוקות — לא שער כללי ל-Sefaria.
 */
export async function GET(req: Request) {
  const ref = new URL(req.url).searchParams.get("ref")?.trim();
  if (!ref || ref.length > 200) return NextResponse.json({ error: "בקשה לא תקינה" }, { status: 400 });
  const known = await prisma.positionCommentator.findFirst({ where: { sourceRef: ref }, select: { id: true } });
  if (!known) return NextResponse.json({ error: "מקור לא מוכר" }, { status: 404 });
  try {
    const { texts, failed } = await bulkText([ref]);
    if (failed.length) throw new SefariaError("Sefaria עמוסה כרגע. נסו שוב בעוד רגע.", 503);
    const he = texts[ref];
    if (!he) return NextResponse.json({ error: "אין נוסח עברי למקור זה ב-Sefaria" }, { status: 404 });
    return NextResponse.json({ ref, html: sanitizeHtml(he) }, { headers: { "Cache-Control": "public, s-maxage=604800" } });
  } catch (e) {
    const status = e instanceof SefariaError && e.status ? e.status : 502;
    return NextResponse.json({ error: e instanceof Error ? e.message : "שגיאה" }, { status });
  }
}
