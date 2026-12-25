import { NextResponse } from "next/server";
import { badRequest, LONG_CACHE, rateLimited, tooMany } from "@/lib/api-utils";
import { byDistance, byGematria, byInitials, byMemory, byName, checkQuote, wordMap } from "@/lib/tanakh-local";

const OPS = {
  memory: byMemory, quote: checkQuote, map: wordMap, name: byName, gematria: byGematria,
  initials: (q: string) => byInitials(q), finals: (q: string) => byInitials(q, true), near: (q: string) => byDistance(q, 5),
};
/** כלי הפסוקים: /api/pesukim?m=initials&q=... */
export function GET(req: Request) {
  if (rateLimited(req, "pesukim", 60, 60_000)) return tooMany();
  const sp = new URL(req.url).searchParams, m = sp.get("m") ?? "", q = (sp.get("q") ?? "").trim().slice(0, 300);
  if (!Object.hasOwn(OPS, m) || !q) return badRequest("צריך לכתוב משהו לחיפוש");
  return NextResponse.json(OPS[m as keyof typeof OPS](q), { headers: LONG_CACHE });
}
