import { NextResponse } from "next/server";
import { getSegmentConnections } from "@/lib/sefaria";
import { parseUrlRef } from "@/lib/refs";
import { apiError, badRequest, LONG_CACHE } from "@/lib/api-utils";

/** הלכה, מקבילות בתלמוד, פסוקים ומדרש שמקושרים לקטע:  /api/connections/Berakhot.2a?segment=3 */
export async function GET(req: Request, ctx: { params: Promise<{ ref: string }> }) {
  const parsed = parseUrlRef((await ctx.params).ref);
  const segment = Number(new URL(req.url).searchParams.get("segment"));
  if (!parsed?.book || !Number.isInteger(segment) || segment < 1) return badRequest();
  try {
    return NextResponse.json({ groups: await getSegmentConnections(parsed.base, segment) }, { headers: LONG_CACHE });
  } catch (e) {
    return apiError(e);
  }
}
