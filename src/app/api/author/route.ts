import { NextResponse } from "next/server";
import { getAuthor, getIndexAuthors } from "@/lib/sefaria";
import { apiError, badRequest, LONG_CACHE } from "@/lib/api-utils";

/** פרופיל מחבר:  /api/author?slug=rashi  או  /api/author?index=Ramban on Genesis */
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  let slug = sp.get("slug")?.trim();
  const index = sp.get("index")?.trim();
  if (!slug && !index) return badRequest();
  try {
    if (!slug && index) slug = (await getIndexAuthors(index.slice(0, 150)))[0]?.slug;
    const profile = slug ? await getAuthor(slug) : null;
    if (!profile) return NextResponse.json({ error: "לא נמצא מידע על המחבר ב-Sefaria" }, { status: 404 });
    return NextResponse.json(profile, { headers: LONG_CACHE });
  } catch (e) {
    return apiError(e);
  }
}
