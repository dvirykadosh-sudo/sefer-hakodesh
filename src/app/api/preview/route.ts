import { NextResponse } from "next/server";
import { getLinkedPreview } from "@/lib/sefaria";
import { parseUrlRef } from "@/lib/refs";
import { apiError, badRequest, LONG_CACHE } from "@/lib/api-utils";

/** תצוגה מקדימה של מקור מקושר:  /api/preview?from=Berakhot.2a&ref=Mishneh Torah, Reading the Shema 1:9 */
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const parsed = parseUrlRef(sp.get("from") ?? "");
  const ref = sp.get("ref")?.trim();
  if (!parsed?.book || !ref || ref.length > 200) return badRequest();
  try {
    const p = await getLinkedPreview(parsed.base, ref);
    if (!p) return NextResponse.json({ error: "המקור אינו מקושר לדף זה או שאין לו נוסח עברי" }, { status: 404 });
    return NextResponse.json(p, { headers: LONG_CACHE });
  } catch (e) {
    return apiError(e);
  }
}
