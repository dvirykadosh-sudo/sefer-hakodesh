import { NextResponse } from "next/server";
import { getHebrewVersions, getVersionSegments } from "@/lib/sefaria";
import { parseUrlRef } from "@/lib/refs";
import { apiError, badRequest, LONG_CACHE } from "@/lib/api-utils";

/** מהדורות עבריות פתוחות:  /api/versions/Genesis.1  ·  טקסט מהדורה:  ?v=<שם המהדורה> */
export async function GET(req: Request, ctx: { params: Promise<{ ref: string }> }) {
  const parsed = parseUrlRef((await ctx.params).ref);
  if (!parsed?.book) return badRequest();
  const v = new URL(req.url).searchParams.get("v");
  try {
    const versions = await getHebrewVersions(parsed.book.en);
    if (!v) return NextResponse.json({ versions }, { headers: LONG_CACHE });
    // רק מהדורה מהרשימה (פתוחה לשימוש)
    if (!versions.some((x) => x.title === v)) return badRequest("המהדורה אינה זמינה");
    return NextResponse.json({ segments: await getVersionSegments(parsed.base, v) }, { headers: LONG_CACHE });
  } catch (e) {
    return apiError(e);
  }
}
