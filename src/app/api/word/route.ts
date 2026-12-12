import { NextResponse } from "next/server";
import { lookupWord } from "@/lib/sefaria";
import { apiError, badRequest, LONG_CACHE } from "@/lib/api-utils";

/** פירוש מילה ממילוני Sefaria (ג׳סטרו, קליין...):  /api/word?w=מאימתי&ref=Berakhot 2a:1 */
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const w = sp.get("w")?.trim() ?? "";
  const ref = sp.get("ref")?.trim().slice(0, 120) || undefined;
  if (!w || w.length > 40) return badRequest();
  try {
    return NextResponse.json({ entries: await lookupWord(w, ref) }, { headers: LONG_CACHE });
  } catch (e) {
    return apiError(e);
  }
}
