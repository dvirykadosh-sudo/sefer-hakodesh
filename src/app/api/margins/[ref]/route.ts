import { NextResponse } from "next/server";
import { getMargins } from "@/lib/sefaria";
import { parseUrlRef } from "@/lib/refs";
import { apiError, badRequest, LONG_CACHE } from "@/lib/api-utils";

/** עין משפט, מסורת הש״ס ותורה אור של עמוד גמרא:  /api/margins/Berakhot.2a */
export async function GET(_req: Request, ctx: { params: Promise<{ ref: string }> }) {
  const parsed = parseUrlRef((await ctx.params).ref);
  if (parsed?.book?.corpus !== "BAVLI") return badRequest();
  try {
    return NextResponse.json({ notes: await getMargins(parsed.base) }, { headers: LONG_CACHE });
  } catch (e) {
    return apiError(e);
  }
}
