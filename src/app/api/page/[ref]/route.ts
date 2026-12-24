import { NextResponse } from "next/server";
import { getPageSegments } from "@/lib/sefaria";
import { parseUrlRef } from "@/lib/refs";
import { apiError, badRequest, LONG_CACHE } from "@/lib/api-utils";

/** הטקסט בלבד של פרק/עמוד (לתצוגת "ספר פתוח"):  /api/page/Genesis.2 */
export async function GET(_req: Request, ctx: { params: Promise<{ ref: string }> }) {
  const parsed = parseUrlRef((await ctx.params).ref);
  if (!parsed?.book) return badRequest();
  try {
    return NextResponse.json({ segments: await getPageSegments(parsed.base) }, { headers: LONG_CACHE });
  } catch (e) {
    return apiError(e);
  }
}
