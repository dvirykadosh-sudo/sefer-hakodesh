import { NextResponse } from "next/server";
import { getCommentLinks } from "@/lib/sefaria";
import { apiError, badRequest, LONG_CACHE, rateLimited, tooMany } from "@/lib/api-utils";

/** מי מצטט פירוש, ומי מפרש אותו:  /api/comment-links?ref=Rashi on Genesis 1:1:1 */
export async function GET(req: Request) {
  const ref = new URL(req.url).searchParams.get("ref")?.trim() ?? "";
  // רק מראה מקום של פירוש, עד הדיבור הבודד — לא שער כללי ל-Sefaria
  if (ref.length > 160 || !/^[A-Za-z][A-Za-z0-9 ,.'’()-]+ \d+[ab]?(:\d+){1,3}$/.test(ref)) return badRequest();
  if (rateLimited(req, "comment-links", 40, 60_000)) return tooMany();
  try {
    return NextResponse.json(await getCommentLinks(ref), { headers: LONG_CACHE });
  } catch (e) {
    return apiError(e);
  }
}
