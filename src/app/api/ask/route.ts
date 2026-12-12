import { NextResponse } from "next/server";
import { cachedAnswer } from "@/lib/ask-cache";
import { getAllDisputes } from "@/lib/disputes-server";
import { apiError, badRequest, rateLimited, tooMany } from "@/lib/api-utils";

/** "שאל" — תשובה מובנית ממקורות בלבד (בלי AI). GET /api/ask?q=... */
export async function GET(req: Request) {
  if (rateLimited(req, "ask", 30, 60_000)) return tooMany();
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim();
  if (!q) return badRequest("חסרה שאלה");
  if (q.length > 200) return badRequest("השאלה ארוכה מדי (עד 200 תווים)");
  try {
    const { ans, cached } = await cachedAnswer(q, { getAllDisputes });
    return NextResponse.json(ans, { headers: { "Cache-Control": "public, max-age=300", "X-Cache": cached ? "HIT" : "MISS" } });
  } catch (e) {
    return apiError(e);
  }
}
