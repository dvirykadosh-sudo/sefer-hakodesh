import { NextResponse } from "next/server";
import { getScans } from "@/lib/sefaria";
import { parseUrlRef } from "@/lib/refs";
import { apiError, badRequest, LONG_CACHE } from "@/lib/api-utils";

/** סריקות של דפוסים וכתבי יד לפרק/עמוד:  /api/scans/Berakhot.13a */
export async function GET(_req: Request, ctx: { params: Promise<{ ref: string }> }) {
  const parsed = parseUrlRef((await ctx.params).ref);
  if (!parsed?.book) return badRequest();
  try {
    return NextResponse.json({ scans: await getScans(parsed.base) }, { headers: LONG_CACHE });
  } catch (e) {
    return apiError(e);
  }
}
