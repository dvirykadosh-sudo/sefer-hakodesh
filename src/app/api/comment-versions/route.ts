import { NextResponse } from "next/server";
import { apiError, badRequest, LONG_CACHE, rateLimited, tooMany } from "@/lib/api-utils";
import { getCommentVersions } from "@/lib/sefaria";

/** נוסח הפירוש בכל המהדורות: /api/comment-versions?ref=Rashi on Genesis 1:1:1 */
export async function GET(req: Request) {
  if (rateLimited(req, "comment-versions", 30, 60_000)) return tooMany();
  const ref = (new URL(req.url).searchParams.get("ref") ?? "").trim();
  if (!/^[\w ,.'’()-]{3,120} \d[\d:ab]*$/.test(ref)) return badRequest();
  try {
    return NextResponse.json({ versions: await getCommentVersions(ref) }, { headers: LONG_CACHE });
  } catch (e) {
    return apiError(e);
  }
}
