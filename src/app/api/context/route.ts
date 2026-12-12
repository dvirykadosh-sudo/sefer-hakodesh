import { NextResponse } from "next/server";
import { buildSegments, getRawText } from "@/lib/sefaria";
import { heRefFromUrl, parseUrlRef } from "@/lib/refs";
import { apiError, badRequest, LONG_CACHE } from "@/lib/api-utils";

/**
 * הקשר רחב לתוצאת חיפוש: הקטע עם שכניו.  /api/context?ref=Genesis.1.4&n=2
 * (מראה מקום של מסך הלימוד; n = כמה קטעים מכל צד, עד 4)
 */
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const parsed = parseUrlRef(sp.get("ref") ?? "");
  if (!parsed?.book) return badRequest("מראה מקום לא תקין");
  const n = Math.min(4, Math.max(1, Number(sp.get("n")) || 2));
  const focus = parsed.focus[0] ?? 1;
  try {
    const { segments } = buildSegments(await getRawText(parsed.base), parsed.base);
    const from = Math.max(1, focus - n);
    const to = Math.min(segments.length, focus + n);
    return NextResponse.json(
      { heRef: heRefFromUrl(parsed.base), base: parsed.base, focus, total: segments.length, segments: segments.filter((s) => s.n >= from && s.n <= to).map((s) => ({ n: s.n, label: s.label, html: s.html })) },
      { headers: LONG_CACHE },
    );
  } catch (e) {
    return apiError(e);
  }
}
